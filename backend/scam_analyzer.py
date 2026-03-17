# scam_analyzer.py
import os
import sys
import threading

# Add the AI directory to system path
SCAM_TFIDF_DIR = os.path.join(os.path.dirname(__file__), "scam_tfidf")
sys.path.insert(0, SCAM_TFIDF_DIR)

# Now we can cleanly import from the standalone AI modules
from predict import predict_message, load_tfidf_models
from transformer_model import load_transformer

_init_lock = threading.Lock()
_models_loaded = False

def init_scam_models():
    """Load TF-IDF and Transformer into memory."""
    global _models_loaded
    with _init_lock:
        if _models_loaded:
            return
            
        # Ensure paths are absolute based on our directory
        vec_path = os.path.join(SCAM_TFIDF_DIR, "vectorizer.pkl")
        clf_path = os.path.join(SCAM_TFIDF_DIR, "classifier.pkl")
        
        transformer_dir = os.path.join(SCAM_TFIDF_DIR, "model", "transformer_distilbert")
        if not os.path.exists(transformer_dir):
            print("Warning: Local transformer model missing. Will attempt to use a tiny fallback model (prajjwal1/bert-tiny).")
            transformer_dir = "prajjwal1/bert-tiny" 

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

    transformer_dir = os.path.join(SCAM_TFIDF_DIR, "model", "transformer_distilbert")
    if not os.path.exists(transformer_dir):
        transformer_dir = "prajjwal1/bert-tiny"
        
    return predict_message(message, transformer_model_dir=transformer_dir)
