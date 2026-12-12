import joblib
from pathlib import Path
from typing import Dict
from scipy.special import expit

champion_model = None
shap_explainer = None
tfidf_vectorizer = None

def analyze_review(review_text: str, top_k: int = 10) -> Dict:
    if champion_model is None:
        raise RuntimeError("Models not loaded")

    X_tfidf = tfidf_vectorizer.transform([review_text])

    clf = champion_model.named_steps['clf']
    if hasattr(clf, 'predict_proba'):
        p_cg = float(clf.predict_proba(X_tfidf)[0, 1])
    else:
        p_cg = float(expit(clf.decision_function(X_tfidf)[0]))

    pred_label = int(p_cg >= 0.5)
    confidence = p_cg if pred_label == 1 else (1.0 - p_cg)

    shap_vals = shap_explainer(X_tfidf)
    nonzero_indices = X_tfidf.nonzero()[1]
    feature_names = tfidf_vectorizer.get_feature_names_out()

    contributions = [(feature_names[i], float(shap_vals.values[0, i])) for i in nonzero_indices]
    contributions.sort(key=lambda x: abs(x[1]), reverse=True)

    cg_indicators = [(f, v) for f, v in contributions if v > 0][:top_k]
    or_indicators = [(f, v) for f, v in contributions if v < 0][:top_k]

    return {
        'predicted_label': pred_label,
        'confidence': confidence,
        'top_cg_indicators': cg_indicators,
        'top_or_indicators': or_indicators,
    }

def load_models(model_path: Path, shap_path: Path):
    global champion_model, shap_explainer, tfidf_vectorizer
    champion_model = joblib.load(model_path)
    tfidf_vectorizer = champion_model.named_steps['tfidf']
    shap_explainer = joblib.load(shap_path)
    print(f"✓ Models loaded. Vocab: {len(tfidf_vectorizer.vocabulary_)}")
