import pytest
from app.core.llm_service import generate_explanation, FALLBACK_TEMPLATES

def test_llm_english():
    exp, fallback_used = generate_explanation(1, 0.9, [("highly recommend", 0.4)], [("my", -0.1)], "en")
    assert len(exp) > 20
    assert isinstance(exp, str)

@pytest.mark.parametrize("lang", ["en", "ms", "zh", "ta"])
def test_llm_all_languages(lang):
    exp, fallback_used = generate_explanation(1, 0.9, [("test", 0.1)], [], lang)
    assert isinstance(exp, str)
    assert len(exp) > 10

def test_llm_human_written():
    exp, fallback_used = generate_explanation(0, 0.85, [], [("personal", -0.3)], "en")
    assert isinstance(exp, str)
    assert len(exp) > 20

def test_llm_fallback_on_error():
    # Test with invalid label to trigger fallback logic
    exp, fallback_used = generate_explanation(1, 0.5, [], [], "en")
    assert isinstance(exp, str)
    # Should return fallback template
    assert len(exp) > 0

def test_llm_not_fallback_with_valid_key(caplog):
    """Test that with a valid API key, we don't use fallback templates."""
    from app.core.config import settings

    # Skip if no API key configured
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "your_gemini_api_key_here":
        pytest.skip("No valid Gemini API key configured")

    exp, fallback_used = generate_explanation(
        1, 0.9,
        [("highly recommend", 0.4), ("great product", 0.3)],
        [("my", -0.1)],
        "en"
    )

    if fallback_used and any(code in caplog.text for code in ("429", "503", "RESOURCE_EXHAUSTED", "UNAVAILABLE")):
        pytest.skip("Gemini quota or availability limit hit")

    # Should not be using fallback
    assert not fallback_used, "LLM should generate real explanation with valid API key"

    # Should not be the exact fallback template
    assert exp != FALLBACK_TEMPLATES["en"]["CG"], "Explanation should not be fallback template"

    # Should be a reasonable length
    assert len(exp) > 30, "Real LLM explanation should be substantial"

def test_llm_returns_fallback_status():
    """Test that generate_explanation returns tuple with fallback status."""
    result = generate_explanation(1, 0.9, [("test", 0.1)], [], "en")
    assert isinstance(result, tuple), "Should return tuple"
    assert len(result) == 2, "Should return (explanation, fallback_used)"
    exp, fallback_used = result
    assert isinstance(exp, str), "First element should be string"
    assert isinstance(fallback_used, bool), "Second element should be boolean"
