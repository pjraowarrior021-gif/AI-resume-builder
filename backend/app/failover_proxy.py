import asyncio
import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
import httpx
from fastapi import FastAPI, Request, Response

PRIMARY_URL = os.getenv("PRIMARY_URL", "http://127.0.0.1:8001").rstrip("/")
BACKUP_URL = os.getenv("BACKUP_URL", "http://127.0.0.1:8002").rstrip("/")
HEALTH_INTERVAL_SEC = float(os.getenv("HEALTH_INTERVAL_SEC", "5.0"))

HOP_BY_HOP_HEADERS = {
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailers",
    "transfer-encoding",
    "upgrade",
    "content-length",
    "content-encoding",
    "accept-encoding",
    "host",
}


class FailoverState:
    """Tracks live health and failover state for primary and backup servers."""

    def __init__(self, primary_url: str, backup_url: str) -> None:
        self.primary_url = primary_url
        self.backup_url = backup_url
        self.primary_healthy = True
        self.backup_healthy = True
        self.failover_count = 0
        self.last_failover_at: str | None = None
        self.client: httpx.AsyncClient | None = None
        self._monitor_task: asyncio.Task | None = None

    @property
    def active_target(self) -> str:
        return "primary" if self.primary_healthy else "backup"

    def mark_primary_down(self) -> None:
        if self.primary_healthy:
            self.failover_count += 1
            self.last_failover_at = datetime.now(timezone.utc).isoformat()
        self.primary_healthy = False


state = FailoverState(PRIMARY_URL, BACKUP_URL)


async def _check_node(client: httpx.AsyncClient, base_url: str) -> bool:
    try:
        resp = await client.get(f"{base_url}/api/health", timeout=1.5)
        return resp.status_code == 200
    except Exception:
        return False


async def _health_loop() -> None:
    while True:
        if state.client is not None:
            p_ok, b_ok = await asyncio.gather(
                _check_node(state.client, state.primary_url),
                _check_node(state.client, state.backup_url),
            )
            if state.primary_healthy and not p_ok:
                state.mark_primary_down()
            elif p_ok:
                state.primary_healthy = True
            state.backup_healthy = b_ok
        await asyncio.sleep(HEALTH_INTERVAL_SEC)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    state.client = httpx.AsyncClient(
        timeout=httpx.Timeout(65.0, connect=2.0),
        limits=httpx.Limits(max_connections=100, max_keepalive_connections=20),
    )
    state._monitor_task = asyncio.create_task(_health_loop())
    try:
        yield
    finally:
        if state._monitor_task:
            state._monitor_task.cancel()
        if state.client:
            await state.client.aclose()


proxy_app = FastAPI(title="FolioPress HA Failover Proxy", version="1.0.0", lifespan=lifespan)


@proxy_app.get("/proxy/status")
def proxy_status() -> dict:
    return {
        "activeTarget": state.active_target,
        "primaryUrl": state.primary_url,
        "backupUrl": state.backup_url,
        "primaryHealthy": state.primary_healthy,
        "backupHealthy": state.backup_healthy,
        "failoverCount": state.failover_count,
        "lastFailoverAt": state.last_failover_at,
    }


async def _forward(
    client: httpx.AsyncClient,
    base_url: str,
    method: str,
    path_and_query: str,
    headers: dict[str, str],
    body: bytes,
) -> httpx.Response:
    target = f"{base_url}{path_and_query}"
    return await client.request(
        method=method,
        url=target,
        headers=headers,
        content=body,
    )


@proxy_app.api_route(
    "/{full_path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
)
async def route_request(request: Request, full_path: str) -> Response:
    if state.client is None:
        return Response(content="Proxy initializing", status_code=503)

    query = f"?{request.url.query}" if request.url.query else ""
    path_and_query = f"/{full_path}{query}"
    body = await request.body()
    fwd_headers = {
        k: v for k, v in request.headers.items() if k.lower() not in HOP_BY_HOP_HEADERS
    }

    order: list[tuple[str, str]] = (
        [("primary", state.primary_url), ("backup", state.backup_url)]
        if state.primary_healthy
        else [("backup", state.backup_url), ("primary", state.primary_url)]
    )

    last_error = "Both primary and backup servers are unavailable."
    for label, base_url in order:
        try:
            upstream = await _forward(
                state.client, base_url, request.method, path_and_query, fwd_headers, body
            )
            if upstream.status_code in {502, 503, 504} and label == "primary":
                state.mark_primary_down()
                continue

            if label == "primary":
                state.primary_healthy = True
            else:
                state.backup_healthy = True

            resp_headers = {
                k: v
                for k, v in upstream.headers.items()
                if k.lower() not in HOP_BY_HOP_HEADERS
            }
            resp_headers["X-Served-By"] = label
            return Response(
                content=upstream.content,
                status_code=upstream.status_code,
                headers=resp_headers,
            )
        except httpx.RequestError as exc:
            last_error = f"{label} unreachable: {exc}"
            if label == "primary":
                state.mark_primary_down()
            else:
                state.backup_healthy = False

    return Response(content=last_error, status_code=503)
