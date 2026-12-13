import pytest
from fastapi.testclient import TestClient
from app.main import app

@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c

def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["model_loaded"] == True

def test_health_root_alias(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["model_loaded"] == True

def test_analyze_valid(client):
    r = client.post("/api/analyze", json={"text": "Great product! Highly recommend.", "language": "en"})
    assert r.status_code == 200
    data = r.json()
    assert "prediction" in data
    assert 0.0 <= data["confidence"] <= 1.0

def test_analyze_too_short(client):
    r = client.post("/api/analyze", json={"text": "Short", "language": "en"})
    assert r.status_code == 422
