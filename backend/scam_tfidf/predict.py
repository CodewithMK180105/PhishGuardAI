# # predict.py
# # Orchestrates tfidf inference, transformer inference, rule detection,
# # scoring and final JSON output.

# import pickle
# import os
# from typing import Dict, Any
# import traceback

# from transformer_model import transformer_score, DEFAULT_MODEL_DIR
# from rule_engine import detect_threat_signals
# from risk_scoring import combine_scores

# # cache tfidf model
# _VECTOR = None
# _CLASSIFIER = None


# def load_tfidf_models(
#     vectorizer_path="model/vectorizer.pkl",
#     classifier_path="model/classifier.pkl"
# ):
#     global _VECTOR, _CLASSIFIER

#     if _VECTOR is None or _CLASSIFIER is None:
#         if not os.path.exists(vectorizer_path) or not os.path.exists(classifier_path):
#             raise FileNotFoundError("TF-IDF vectorizer or classifier not found in model/ folder.")

#         with open(vectorizer_path, "rb") as f:
#             _VECTOR = pickle.load(f)

#         with open(classifier_path, "rb") as f:
#             _CLASSIFIER = pickle.load(f)

#     return _VECTOR, _CLASSIFIER


# def predict_message(message: str, transformer_model_dir: str = DEFAULT_MODEL_DIR) -> Dict[str, Any]:
#     """
#     Runs the hybrid scam detection pipeline and returns structured JSON output.
#     """

#     try:

#         if not message or not message.strip():
#             return {
#                 "risk_level": "UNKNOWN",
#                 "risk_score": 0,
#                 "model_confidence": 0.0,
#                 "tfidf_score": 0.0,
#                 "transformer_score": 0.0,
#                 "detected_threat_signals": [],
#                 "risky_phrases": [],
#                 "explanation": "No message provided."
#             }

#         # --------------------------------------------------
#         # Load TF-IDF models
#         # --------------------------------------------------

#         vectorizer, classifier = load_tfidf_models()

#         # --------------------------------------------------
#         # TF-IDF inference
#         # --------------------------------------------------

#         vec = vectorizer.transform([message.strip()])
#         proba = classifier.predict_proba(vec)[0]

#         tfidf_prob = float(proba[1])

#         # --------------------------------------------------
#         # Stage 1 — TF-IDF confidence gate
#         # --------------------------------------------------

#         if tfidf_prob < 0.2 or tfidf_prob > 0.8:
#             # TF-IDF confident → skip transformer
#             transformer_prob = tfidf_prob
#         else:
#             # Stage 2 — run transformer
#             transformer_prob = transformer_score(message, transformer_model_dir)

#         # --------------------------------------------------
#         # Rule engine
#         # --------------------------------------------------

#         detected_signals, risky_phrases = detect_threat_signals(message)

#         # --------------------------------------------------
#         # Combine scores
#         # --------------------------------------------------

#         risk_score, risk_level, model_confidence = combine_scores(
#             tfidf_prob,
#             transformer_prob,
#             detected_signals
#         )

#         # --------------------------------------------------
#         # Explanation
#         # --------------------------------------------------

#         explanation_parts = []

#         explanation_parts.append(f"TF-IDF model: {tfidf_prob:.2f}")
#         explanation_parts.append(f"Transformer model: {transformer_prob:.2f}")

#         if detected_signals:
#             explanation_parts.append(f"Detected signals: {', '.join(detected_signals)}")
#         else:
#             explanation_parts.append("No rule-based signals detected.")

#         explanation = ". ".join(explanation_parts) + "."

#         # --------------------------------------------------
#         # Output
#         # --------------------------------------------------

#         return {
#             "risk_level": risk_level,
#             "risk_score": risk_score,
#             "model_confidence": model_confidence,
#             "tfidf_score": round(tfidf_prob, 4),
#             "transformer_score": round(transformer_prob, 4),
#             "detected_threat_signals": detected_signals,
#             "risky_phrases": risky_phrases,
#             "explanation": explanation
#         }

#     except Exception as e:

#         return {
#             "risk_level": "ERROR",
#             "risk_score": 0,
#             "model_confidence": 0.0,
#             "tfidf_score": 0.0,
#             "transformer_score": 0.0,
#             "detected_threat_signals": [],
#             "risky_phrases": [],
#             "explanation": "Scan failed: " + str(e) + "\n" + traceback.format_exc()
#         }# predict.py
# Orchestrates tfidf inference, transformer inference, rule detection,
# scoring and final JSON output.

import pickle
import os
from typing import Dict, Any
import traceback

from .transformer_model import transformer_score, DEFAULT_MODEL_DIR
from .rule_engine import detect_threat_signals
from .risk_scoring import combine_scores

# cache tfidf model
_VECTOR = None
_CLASSIFIER = None


def load_tfidf_models(
    vectorizer_path=os.path.join(os.path.dirname(__file__), "vectorizer.pkl"),
    classifier_path=os.path.join(os.path.dirname(__file__), "classifier.pkl")
):
    global _VECTOR, _CLASSIFIER

    if _VECTOR is None or _CLASSIFIER is None:
        if not os.path.exists(vectorizer_path) or not os.path.exists(classifier_path):
            raise FileNotFoundError("TF-IDF vectorizer or classifier not found in model/ folder.")

        with open(vectorizer_path, "rb") as f:
            _VECTOR = pickle.load(f)

        with open(classifier_path, "rb") as f:
            _CLASSIFIER = pickle.load(f)

    return _VECTOR, _CLASSIFIER


def predict_message(message: str, transformer_model_dir: str = DEFAULT_MODEL_DIR) -> Dict[str, Any]:

    try:

        if not message or not message.strip():
            return {
                "risk_level": "UNKNOWN",
                "risk_score": 0,
                "model_confidence": 0.0,
                "tfidf_score": 0.0,
                "transformer_score": 0.0,
                "detected_threat_signals": [],
                "risky_phrases": [],
                "explanation": "No message provided."
            }

        # -----------------------------
        # Load TF-IDF models
        # -----------------------------

        vectorizer, classifier = load_tfidf_models()

        # -----------------------------
        # TF-IDF inference
        # -----------------------------

        vec = vectorizer.transform([message.strip()])
        proba = classifier.predict_proba(vec)[0]

        tfidf_prob = float(proba[1])

        # -----------------------------
        # Cascade logic
        # -----------------------------

        transformer_used = False

        if tfidf_prob < 0.2:
            # clearly safe
            transformer_prob = tfidf_prob

        elif tfidf_prob > 0.8:
            # clearly scam
            transformer_prob = tfidf_prob

        else:
            # uncertain → run transformer
            transformer_prob = transformer_score(message, transformer_model_dir)
            transformer_used = True

        # -----------------------------
        # Rule engine
        # -----------------------------

        detected_signals, risky_phrases = detect_threat_signals(message)

        # -----------------------------
        # Combine scores
        # -----------------------------

        risk_score, risk_level, model_confidence = combine_scores(
            tfidf_prob,
            transformer_prob,
            detected_signals
        )

        # -----------------------------
        # Explanation
        # -----------------------------

        explanation_parts = []

        explanation_parts.append(f"TF-IDF model: {tfidf_prob:.2f}")
        explanation_parts.append(f"Transformer model: {transformer_prob:.2f}")

        if transformer_used:
            explanation_parts.append("Transformer used because TF-IDF was uncertain.")
        else:
            explanation_parts.append("TF-IDF confident → transformer skipped.")

        if detected_signals:
            explanation_parts.append(f"Detected signals: {', '.join(detected_signals)}")
        else:
            explanation_parts.append("No rule-based signals detected.")

        explanation = ". ".join(explanation_parts) + "."

        # -----------------------------
        # Output
        # -----------------------------

        return {
            "risk_level": risk_level,
            "risk_score": risk_score,
            "model_confidence": model_confidence,
            "tfidf_score": round(float(tfidf_prob) * 100, 2),
            "transformer_score": round(transformer_prob * 100, 2),
            "rule_signals_count": len(detected_signals),
            "detected_threat_signals": detected_signals,
            "risky_phrases": risky_phrases,
            "risky_phrases_found": len(risky_phrases),
            "explanation": explanation
        }

    except Exception as e:

        return {
            "risk_level": "ERROR",
            "risk_score": 0,
            "model_confidence": 0.0,
            "tfidf_score": 0.0,
            "transformer_score": 0.0,
            "detected_threat_signals": [],
            "risky_phrases": [],
            "explanation": "Scan failed: " + str(e) + "\n" + traceback.format_exc()
        }