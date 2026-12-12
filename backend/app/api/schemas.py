from pydantic import BaseModel, Field, field_validator
from typing import List, Literal
from datetime import datetime, timezone

class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=10, max_length=5000)
    language: Literal["en", "ms", "zh", "ta"] = "en"

    @field_validator('text')
    @classmethod
    def validate_text(cls, v):
        v = v.strip()
        if len(v) < 10:
            raise ValueError("Text too short")
        return v

class SHAPFeature(BaseModel):
    feature: str
    value: float
    type: Literal["CG", "OR"]

class AnalyzeResponse(BaseModel):
    prediction: Literal["AI-generated", "Human-written"]
    confidence: float = Field(..., ge=0.0, le=1.0)
    confidence_percent: str
    shap_features: List[SHAPFeature]
    explanation: str
    explanation_fallback: bool = False
    model_version: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    processing_time_ms: int

class HealthResponse(BaseModel):
    status: Literal["healthy", "degraded", "unhealthy"]
    model_version: str
    model_loaded: bool
    shap_loaded: bool
    gemini_available: bool
    gemini_status: Literal["ok", "degraded", "unavailable", "not_configured"]
    uptime_seconds: int
