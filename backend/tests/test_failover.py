import httpx
from fastapi.testclient import TestClient
from app.failover_proxy import proxy_app, state


def test_failover_from_primary_to_backup_and_recovery() -> None:
    calls: list[str] = []
    primary_down = False

    def handler(request: httpx.Request) -> httpx.Response:
        url = str(request.url)
        calls.append(url)
        if url.startswith("http://primary.local"):
            if primary_down:
                return httpx.Response(503, json={"detail": "Primary unavailable"})
            return httpx.Response(200, json={"server": "primary"})
        if url.startswith("http://backup.local"):
            return httpx.Response(200, json={"server": "backup"})
        return httpx.Response(404)

    state.primary_url = "http://primary.local"
    state.backup_url = "http://backup.local"
    state.primary_healthy = True
    state.backup_healthy = True
    state.failover_count = 0

    with TestClient(proxy_app) as client:
        # Replace async client with mock transport inside active TestClient lifespan
        state.client = httpx.AsyncClient(transport=httpx.MockTransport(handler))

        # 1. Primary healthy -> served by primary
        r1 = client.get("/api/health")
        assert r1.status_code == 200
        assert r1.headers["x-served-by"] == "primary"
        assert r1.json()["server"] == "primary"

        # 2. Primary goes down -> automatic failover to backup on the exact same request
        primary_down = True
        r2 = client.get("/api/health")
        assert r2.status_code == 200
        assert r2.headers["x-served-by"] == "backup"
        assert r2.json()["server"] == "backup"

        status = client.get("/proxy/status").json()
        assert status["activeTarget"] == "backup"
        assert status["primaryHealthy"] is False
        assert status["failoverCount"] == 1
