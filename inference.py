
# Inference script for AI-generated review detection.
# Usage: python inference.py "Your review text here"

import sys
import joblib
from pathlib import Path
from scipy.special import expit

MODEL_DIR = Path(__file__).parent / "models" / "champion"

# Load artifacts
champion_model = joblib.load(MODEL_DIR / "champion_model.joblib")
shap_explainer = joblib.load(MODEL_DIR / "shap_explainer.joblib")

tfidf_vectorizer = champion_model.named_steps['tfidf']
clf = champion_model.named_steps['clf']

def class1_proba(X):
    if hasattr(clf, 'predict_proba'):
        return clf.predict_proba(X)[:, 1]
    return expit(clf.decision_function(X))

def analyze_review(review_text, top_k=10):
    # Analyze a review and return prediction + explanation.
    # Transform
    X_tfidf = tfidf_vectorizer.transform([review_text])

    # Predict (works for LR and LinearSVC alike)
    p_cg = float(class1_proba(X_tfidf)[0])
    pred_label = int(p_cg >= 0.5)
    confidence = p_cg if pred_label == 1 else (1.0 - p_cg)

    # SHAP
    shap_vals = shap_explainer(X_tfidf)
    nonzero_indices = X_tfidf.nonzero()[1]
    feature_names = tfidf_vectorizer.get_feature_names_out()

    contributions = [
        (feature_names[i], float(shap_vals.values[0, i]))
        for i in nonzero_indices
    ]
    contributions.sort(key=lambda x: abs(x[1]), reverse=True)

    cg_indicators = [(f, v) for f, v in contributions if v > 0][:top_k]
    or_indicators = [(f, v) for f, v in contributions if v < 0][:top_k]

    return {
        'predicted_label': 'CG (AI-generated)' if pred_label == 1 else 'OR (Human-written)',
        'confidence': f"{confidence:.1%}",
        'top_cg_indicators': cg_indicators,
        'top_or_indicators': or_indicators,
    }

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print('Usage: python inference.py "Your review text"')
        sys.exit(1)

    review_text = " ".join(sys.argv[1:])
    result = analyze_review(review_text)

    print(f"\nPrediction: {result['predicted_label']}")
    print(f"Confidence: {result['confidence']}")

    print(f"\nTop features suggesting AI-generated:")
    for feature, shap_val in result['top_cg_indicators'][:5]:
        print(f"  {feature:30s} (+{shap_val:.4f})")

    print(f"\nTop features suggesting human-written:")
    for feature, shap_val in result['top_or_indicators'][:5]:
        print(f"  {feature:30s} ({shap_val:.4f})")
