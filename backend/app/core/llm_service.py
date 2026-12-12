import google.generativeai as genai
import logging
from .config import settings

logger = logging.getLogger(__name__)

# Configure Gemini only if API key is available
if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)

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
    """
    label_text = "AI-generated" if predicted_label == 1 else "human-written"
    cg_str = ", ".join([f'"{f}" ({v:+.3f})' for f, v in top_cg_features[:5]])
    or_str = ", ".join([f'"{f}" ({v:+.3f})' for f, v in top_or_features[:5]])

    prompt = f"""Explain to a non-technical user why a review was classified as {label_text}.

Features suggesting AI: {cg_str}
Features suggesting Human: {or_str}

Write 2-3 sentences in {LANGUAGE_NAMES[language]}. Use simple language, no jargon."""

    # Return fallback if no API key
    if not settings.GEMINI_API_KEY:
        logger.warning("No Gemini API key configured, using fallback template")
        fallback_key = "CG" if predicted_label == 1 else "OR"
        return FALLBACK_TEMPLATES[language][fallback_key]

    try:
        model = genai.GenerativeModel(settings.GEMINI_MODEL)
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                max_output_tokens=settings.GEMINI_MAX_TOKENS,
                temperature=settings.GEMINI_TEMPERATURE,
            ),
        )
        explanation = response.text.strip()
        logger.info(f"Generated explanation in {language}")
        return explanation
    except Exception as e:
        logger.error(f"Gemini failed: {e}")
        fallback_key = "CG" if predicted_label == 1 else "OR"
        return FALLBACK_TEMPLATES[language][fallback_key]
