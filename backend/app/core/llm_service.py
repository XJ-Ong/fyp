from google import genai
from google.genai import types
import logging
import time
from .config import settings

logger = logging.getLogger(__name__)


def build_http_options() -> types.HttpOptions:
    """SDK-level retries and timeout for every Gemini request."""
    return types.HttpOptions(
        timeout=settings.GEMINI_TIMEOUT_MS,
        retry_options=types.HttpRetryOptions(
            attempts=settings.GEMINI_MAX_ATTEMPTS,
            initial_delay=0.5,
            max_delay=8.0,
            exp_base=2.0,
            http_status_codes=[408, 429, 500, 502, 503, 504],
        ),
    )


# Configure Gemini only if API key is available
if settings.GEMINI_API_KEY:
    client = genai.Client(api_key=settings.GEMINI_API_KEY, http_options=build_http_options())
else:
    client = None

_gemini_health_cache = None
_gemini_health_checked_at = 0.0


def check_gemini_health() -> str:
    """Probe the API with a cheap models.list call, caching the result briefly."""
    global _gemini_health_cache, _gemini_health_checked_at

    if not settings.GEMINI_API_KEY or client is None:
        return "not_configured"

    now = time.monotonic()
    if _gemini_health_cache is not None and now - _gemini_health_checked_at < settings.GEMINI_HEALTH_TTL_SECONDS:
        return _gemini_health_cache

    try:
        client.models.list(config=types.ListModelsConfig(page_size=1, query_base=True))
        status = "ok"
    except Exception as exc:
        message = str(exc).lower()
        if any(code in message for code in ("429", "resource_exhausted", "503", "unavailable", "timeout")):
            status = "degraded"
        else:
            status = "unavailable"
        logger.warning("Gemini health probe failed: %s", exc)

    _gemini_health_cache = status
    _gemini_health_checked_at = now
    return status

LANGUAGE_NAMES = {
    "en": "English",
    "ms": "Malay (Bahasa Malaysia)",
    "zh": "Chinese (Simplified)",
    "ta": "Tamil",
}

FALLBACK_TEMPLATES = {
    "en": {
        "CG": "This review appears AI-generated based on formulaic phrases and generic patterns.",
        "OR": "This review appears human-written based on personal language and specific details.",
    },
    "ms": {
        "CG": "Ulasan ini kelihatan dijana AI berdasarkan frasa rutin dan corak generik.",
        "OR": "Ulasan ini kelihatan ditulis manusia berdasarkan bahasa peribadi.",
    },
    "zh": {
        "CG": "此评论似乎是AI生成的，基于公式化短语。",
        "OR": "此评论似乎是人类撰写的，基于个人语言。",
    },
    "ta": {
        "CG": "இந்த மதிப்புரை AI மூலம் உருவாக்கப்பட்டதாகத் தோன்றுகிறது.",
        "OR": "இந்த மதிப்புரை மனிதரால் எழுதப்பட்டதாகத் தோன்றுகிறது.",
    },
}

def generate_explanation(predicted_label, confidence, top_cg_features, top_or_features, language="en"):
    """
    Generate a natural language explanation for the prediction using Gemini LLM.
    Falls back to template if LLM fails.

    Returns tuple: (explanation, fallback_used)
    """
    label_text = "AI-generated" if predicted_label == 1 else "human-written"
    cg_str = ", ".join([f'"{f}" ({v:+.3f})' for f, v in top_cg_features[:5]])
    or_str = ", ".join([f'"{f}" ({v:+.3f})' for f, v in top_or_features[:5]])

    prompt = f"""Explain to a non-technical user why a review was classified as {label_text}.

Features suggesting AI: {cg_str}
Features suggesting Human: {or_str}

Write 2-3 sentences in {LANGUAGE_NAMES[language]}. Use simple language, no jargon."""

    # Return fallback if no API key or no client
    if not settings.GEMINI_API_KEY or client is None:
        logger.warning("No Gemini API key configured, using fallback template")
        fallback_key = "CG" if predicted_label == 1 else "OR"
        return FALLBACK_TEMPLATES[language][fallback_key], True

    try:
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                max_output_tokens=settings.GEMINI_MAX_TOKENS,
                # Gemini 3.x thinks by default; keep it minimal so thinking
                # tokens don't eat the small output budget. thinking_budget=0
                # is rejected by gemini-3.5-flash-lite, hence thinking_level.
                thinking_config=types.ThinkingConfig(thinking_level="minimal"),
            ),
        )
        explanation = (response.text or "").strip()
        if len(explanation) < 20:
            raise ValueError(f"Gemini returned an empty or truncated explanation: {explanation!r}")
        logger.info(f"Generated explanation in {language}")
        return explanation, False
    except Exception as e:
        logger.error(f"Gemini failed: {e}")
        fallback_key = "CG" if predicted_label == 1 else "OR"
        return FALLBACK_TEMPLATES[language][fallback_key], True
