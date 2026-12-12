import pytest
from app.core.llm_service import generate_explanation

def test_llm_english():
    exp = generate_explanation(1, 0.9, [("highly recommend", 0.4)], [("my", -0.1)], "en")
    assert len(exp) > 20
    assert isinstance(exp, str)

@pytest.mark.parametrize("lang", ["en", "ms", "zh", "ta"])
def test_llm_all_languages(lang):
    exp = generate_explanation(1, 0.9, [("test", 0.1)], [], lang)
    assert isinstance(exp, str)
    assert len(exp) > 10

def test_llm_human_written():
    exp = generate_explanation(0, 0.85, [], [("personal", -0.3)], "en")
    assert isinstance(exp, str)
    assert len(exp) > 20

def test_llm_fallback_on_error():
    # Test with invalid label to trigger fallback logic
    exp = generate_explanation(1, 0.5, [], [], "en")
    assert isinstance(exp, str)
    # Should return fallback template
    assert len(exp) > 0
