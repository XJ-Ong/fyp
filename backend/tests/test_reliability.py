import time

import pytest
from fastapi.testclient import TestClient

from app.core import config as config_module
from app.api import routes
from app.core import llm_service
from app.main import app


def test_http_options_configure_timeout_and_retries():
    options = llm_service.build_http_options()

    assert options.timeout == config_module.settings.GEMINI_TIMEOUT_MS
    assert options.retry_options.attempts == config_module.settings.GEMINI_MAX_ATTEMPTS
    assert 429 in options.retry_options.http_status_codes
    assert 503 in options.retry_options.http_status_codes


def test_generate_explanation_omits_deprecated_temperature(monkeypatch):
    captured = {}

    class FakeResponse:
        text = "This review looks AI-generated because it uses generic phrasing and repeated praise."

    def fake_generate_content(**kwargs):
        captured.update(kwargs)
        return FakeResponse()

    monkeypatch.setattr(llm_service.client.models, "generate_content", fake_generate_content)

    explanation, fallback = llm_service.generate_explanation(1, 0.9, [], [], "en")

    assert fallback is False
    assert explanation == FakeResponse.text
    cfg = captured["config"]
    assert cfg.temperature is None
    assert cfg.thinking_config.thinking_level.value.lower() == "minimal"
    assert cfg.max_output_tokens == config_module.settings.GEMINI_MAX_TOKENS


def test_generate_explanation_falls_back_when_gemini_unavailable(monkeypatch):
    def fake_generate_content(**kwargs):
        raise RuntimeError("429 RESOURCE_EXHAUSTED: quota exceeded")

    class FakeClient:
        class models:
            generate_content = staticmethod(fake_generate_content)

    monkeypatch.setattr(llm_service, "client", FakeClient())

    explanation, fallback = llm_service.generate_explanation(1, 0.9, [], [], "en")

    assert fallback is True
    assert explanation == llm_service.FALLBACK_TEMPLATES["en"]["CG"]


def test_generate_explanation_falls_back_on_truncated_response(monkeypatch):
    class FakeResponse:
        text = "00 -"

    class FakeClient:
        class models:
            generate_content = staticmethod(lambda **kwargs: FakeResponse())

    monkeypatch.setattr(llm_service, "client", FakeClient())

    explanation, fallback = llm_service.generate_explanation(1, 0.9, [], [], "en")

    assert fallback is True
    assert explanation == llm_service.FALLBACK_TEMPLATES["en"]["CG"]


def test_gemini_health_probe_is_cached(monkeypatch):
    calls = []

    class FakeModels:
        def list(self, **kwargs):
            calls.append(kwargs)
            return []

    monkeypatch.setattr(llm_service, "client", type("FakeClient", (), {"models": FakeModels()})())
    monkeypatch.setattr(llm_service, "_gemini_health_cache", None)
    monkeypatch.setattr(llm_service, "_gemini_health_checked_at", 0.0)

    assert llm_service.check_gemini_health() == "ok"
    assert llm_service.check_gemini_health() == "ok"
    assert len(calls) == 1


def test_gemini_health_reports_quota_as_degraded(monkeypatch):
    class FakeModels:
        def list(self, **kwargs):
            raise RuntimeError("429 RESOURCE_EXHAUSTED")

    monkeypatch.setattr(llm_service, "client", type("FakeClient", (), {"models": FakeModels()})())
    monkeypatch.setattr(llm_service, "_gemini_health_cache", None)
    monkeypatch.setattr(llm_service, "_gemini_health_checked_at", 0.0)

    assert llm_service.check_gemini_health() == "degraded"


def test_gemini_health_reports_invalid_key_as_unavailable(monkeypatch):
    class FakeModels:
        def list(self, **kwargs):
            raise RuntimeError("401 API_KEY_INVALID")

    monkeypatch.setattr(llm_service, "client", type("FakeClient", (), {"models": FakeModels()})())
    monkeypatch.setattr(llm_service, "_gemini_health_cache", None)
    monkeypatch.setattr(llm_service, "_gemini_health_checked_at", 0.0)

    assert llm_service.check_gemini_health() == "unavailable"


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_analyze_response_exposes_fallback_status(client, monkeypatch):
    monkeypatch.setattr(
        routes,
        "generate_explanation",
        lambda *args, **kwargs: ("Template explanation.", True),
    )

    response = client.post("/api/analyze", json={"text": "Great product, highly recommend.", "language": "en"})

    assert response.status_code == 200
    assert response.json()["explanation_fallback"] is True


def test_analyze_error_does_not_leak_internal_details(client, monkeypatch):
    def boom(*args, **kwargs):
        raise RuntimeError("secret internal detail")

    monkeypatch.setattr(routes, "analyze_review", boom)

    response = client.post("/api/analyze", json={"text": "Great product, highly recommend.", "language": "en"})

    assert response.status_code == 500
    assert "secret internal detail" not in response.json()["detail"]


def test_health_reports_real_gemini_status(client, monkeypatch):
    monkeypatch.setattr(llm_service, "check_gemini_health", lambda: "degraded")

    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["gemini_status"] == "degraded"
    assert response.json()["gemini_available"] is False
