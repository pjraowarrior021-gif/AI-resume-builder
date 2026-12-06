import json
import re
from typing import TypeVar
import httpx
from pydantic import BaseModel
from app.config import Settings, get_settings

T = TypeVar("T", bound=BaseModel)

_SHARED_CLIENT = httpx.AsyncClient(
    timeout=60.0,
    limits=httpx.Limits(max_connections=32, max_keepalive_connections=16),
)


class LLMConfigurationError(RuntimeError):
    """Raised when required LLM credentials or settings are missing."""


class LLMInvocationError(RuntimeError):
    """Raised when the upstream LLM provider fails or returns invalid JSON."""


def _strip_code_fences(raw: str) -> str:
    cleaned = raw.strip()
    match = re.match(r"^```(?:json)?\s*\n?(.*?)\n?```$", cleaned, re.DOTALL | re.IGNORECASE)
    return match.group(1).strip() if match else cleaned


class LLMClient:
    """Provider-agnostic async client with pooled HTTP connections."""

    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()

    async def generate_structured(
        self,
        system_prompt: str,
        user_prompt: str,
        response_model: type[T],
        provider: str | None = None,
        model: str | None = None,
    ) -> T:
        active_provider = (provider or self.settings.llm_provider).strip().lower()
        active_model = (model or self.settings.llm_model).strip()
        schema_json = json.dumps(response_model.model_json_schema(), separators=(",", ":"))

        full_system = (
            f"{system_prompt}\n\n"
            "Return ONLY valid JSON matching this JSON Schema (no markdown fences, no commentary):\n"
            f"{schema_json}"
        )

        if active_provider == "gemini":
            raw_text = await self._call_gemini(full_system, user_prompt, active_model)
        elif active_provider in {"openai", "openai_compatible"}:
            raw_text = await self._call_openai_compatible(
                full_system, user_prompt, active_model, active_provider
            )
        else:
            raise LLMConfigurationError(
                f"Unsupported LLM provider '{active_provider}'. Use 'gemini', 'openai', or 'openai_compatible'."
            )

        cleaned = _strip_code_fences(raw_text)
        try:
            return response_model.model_validate_json(cleaned)
        except Exception as exc:
            raise LLMInvocationError(
                f"LLM response failed schema validation for {response_model.__name__}: {exc}"
            ) from exc

    async def _call_gemini(self, system_prompt: str, user_prompt: str, model: str) -> str:
        api_key = self.settings.gemini_api_key
        if not api_key:
            raise LLMConfigurationError("GEMINI_API_KEY is not configured in .env.")

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        payload = {
            "systemInstruction": {"parts": [{"text": system_prompt}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            "generationConfig": {
                "temperature": 0.2,
                "responseMimeType": "application/json",
            },
        }
        resp = await _SHARED_CLIENT.post(url, params={"key": api_key}, json=payload)

        if resp.status_code >= 400:
            raise LLMInvocationError(f"Gemini API error ({resp.status_code}): {resp.text[:400]}")

        data = resp.json()
        try:
            return data["candidates"][0]["content"]["parts"][0]["text"]
        except (KeyError, IndexError) as exc:
            raise LLMInvocationError(f"Unexpected Gemini response shape: {data}") from exc

    async def _call_openai_compatible(
        self, system_prompt: str, user_prompt: str, model: str, provider: str
    ) -> str:
        base_url = self.settings.llm_base_url.rstrip("/") or "https://api.openai.com/v1"
        api_key = self.settings.openai_api_key
        if provider == "openai" and not api_key:
            raise LLMConfigurationError("OPENAI_API_KEY is not configured in .env.")

        headers = {"Content-Type": "application/json"}
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"

        payload = {
            "model": model,
            "temperature": 0.2,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }
        resp = await _SHARED_CLIENT.post(
            f"{base_url}/chat/completions", headers=headers, json=payload
        )

        if resp.status_code >= 400:
            raise LLMInvocationError(f"LLM API error ({resp.status_code}): {resp.text[:400]}")

        data = resp.json()
        try:
            return data["choices"][0]["message"]["content"]
        except (KeyError, IndexError) as exc:
            raise LLMInvocationError(f"Unexpected OpenAI-compatible response shape: {data}") from exc
