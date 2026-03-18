import os
import sys
import threading
from transformers import logging

# Ensure the backend directory is in sys.path for submodule imports (e.g. scam_tfidf)
current_dir = os.path.dirname(os.path.abspath(__file__))
if current_dir not in sys.path:
    sys.path.insert(0, current_dir)

SCAM_TFIDF_DIR = os.path.join(current_dir, "scam_tfidf")

# Now we can cleanly import from the standalone AI modules
from scam_tfidf.predict import predict_message, load_tfidf_models
from scam_tfidf.transformer_model import load_transformer

_init_lock = threading.Lock()
_models_loaded = False

DEFAULT_TRANSFORMER_DIR = os.path.join(SCAM_TFIDF_DIR, "model", "transformer_distilbert")
FALLBACK_MODEL = "mrm8488/bert-tiny-finetuned-sms-spam-detection"

def init_scam_models():
    """Load TF-IDF and Transformer into memory."""
    global _models_loaded
    with _init_lock:
        if _models_loaded:
            return
            
        # Ensure paths are absolute based on our directory
        vec_path = os.path.join(SCAM_TFIDF_DIR, "vectorizer.pkl")
        clf_path = os.path.join(SCAM_TFIDF_DIR, "classifier.pkl")
        
        transformer_dir = DEFAULT_TRANSFORMER_DIR
        if not os.path.exists(transformer_dir):
            print(f"Warning: Local transformer model missing. Falling back to '{FALLBACK_MODEL}' (pre-trained tiny spam detector).")
            transformer_dir = FALLBACK_MODEL

        # Suppress the "Some weights... were newly initialized" warning from transformers if it still occurs
        from transformers import logging
        logging.set_verbosity_error()

        print(f"Loading Scam detection models from {SCAM_TFIDF_DIR}...")
        try:
            load_tfidf_models(vectorizer_path=vec_path, classifier_path=clf_path)
            load_transformer(model_dir=transformer_dir)
            _models_loaded = True
            print("Scam models initialized successfully.")
        except Exception as e:
            print(f"Failed to load some models: {e}")

def analyze_scam_message(message: str) -> dict:
    """Analyze the message string for scam patterns."""
    if not _models_loaded:
        return {
            "risk_level": "PENDING",
            "risk_score": 0,
            "explanation": "Models are still initializing. Please try again in 30 seconds."
        }

    transformer_dir = DEFAULT_TRANSFORMER_DIR
    if not os.path.exists(transformer_dir):
        transformer_dir = FALLBACK_MODEL
        
    return predict_message(message, transformer_model_dir=transformer_dir)
