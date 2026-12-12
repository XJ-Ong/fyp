from fastapi import APIRouter, HTTPException, status
import time
import json
import logging
from datetime import datetime, timezone
from .schemas import *
from ..core.config import settings
from ..inference import analyze_review
from ..core import llm_service
from ..core.llm_service import generate_explanation

logger = logging.getLogger(__name__)
router = APIRouter()
app_start_time = datetime.now(timezone.utc)

@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_review_endpoint(request: AnalyzeRequest):
    start_ms = time.time() * 1000

    try:
        shap_result = analyze_review(request.text, top_k=10)

        shap_features = []
        for f, v in shap_result['top_cg_indicators'][:5]:
            shap_features.append(SHAPFeature(feature=f, value=float(v), type="CG"))
        for f, v in shap_result['top_or_indicators'][:5]:
            shap_features.append(SHAPFeature(feature=f, value=float(v), type="OR"))
        shap_features.sort(key=lambda x: abs(x.value), reverse=True)

        # Generate explanation using LLM
        explanation, fallback_used = generate_explanation(
            shap_result['predicted_label'],
            shap_result['confidence'],
            shap_result['top_cg_indicators'],
            shap_result['top_or_indicators'],
            request.language
        )

        with open(settings.METADATA_PATH) as f:
            metadata = json.load(f)

        return AnalyzeResponse(
            prediction="AI-generated" if shap_result['predicted_label'] == 1 else "Human-written",
            confidence=float(shap_result['confidence']),
            confidence_percent=f"{shap_result['confidence'] * 100:.1f}%",
            shap_features=shap_features,
            explanation=explanation,
            explanation_fallback=fallback_used,
            model_version=metadata.get("model_name", "1.0"),
            processing_time_ms=int(time.time() * 1000 - start_ms),
        )
    except Exception:
        logger.exception("Error in /analyze")
        raise HTTPException(500, detail="Internal server error")

@router.get("/health", response_model=HealthResponse)
async def health_check():
    from ..inference import champion_model, shap_explainer

    model_loaded = champion_model is not None
    shap_loaded = shap_explainer is not None
    gemini_status = llm_service.check_gemini_health()
    gemini_available = gemini_status == "ok"

    if not model_loaded or not shap_loaded:
        status_val = "unhealthy"
    elif gemini_status in ("degraded", "unavailable"):
        status_val = "degraded"
    else:
        status_val = "healthy"

    try:
        with open(settings.METADATA_PATH) as f:
            metadata = json.load(f)
        model_version = metadata.get("model_name", "unknown")
    except:
        model_version = "unknown"

    uptime = int((datetime.now(timezone.utc) - app_start_time).total_seconds())

    return HealthResponse(
        status=status_val,
        model_version=model_version,
        model_loaded=model_loaded,
        shap_loaded=shap_loaded,
        gemini_available=gemini_available,
        gemini_status=gemini_status,
        uptime_seconds=uptime
    )
