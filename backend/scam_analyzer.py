import os
import sys
import threading
import torch
from transformers import logging

# Standardize verbosity to suppress initialization warnings earlier
logging.set_verbosity_error()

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

# We'll use a better-fitting name for the BERT-Tiny model we are using
DEFAULT_TRANSFORMER_DIR = os.path.join(SCAM_TFIDF_DIR, "model", "transformer_bert_tiny")
TRANSFORMER_HUB_ID = "mrm8488/bert-tiny-finetuned-sms-spam-detection"

def init_scam_models():
    """Load TF-IDF and Transformer into memory. Downloads transformer once if missing."""
    global _models_loaded
    with _init_lock:
        if _models_loaded:
            return
            
        # Ensure paths are absolute based on our directory
        vec_path = os.path.join(SCAM_TFIDF_DIR, "vectorizer.pkl")
        clf_path = os.path.join(SCAM_TFIDF_DIR, "classifier.pkl")
        
        transformer_dir = DEFAULT_TRANSFORMER_DIR
        
        # Root cause fix: If local model is missing, download and save it once.
        if not os.path.exists(transformer_dir):
            print(f"Local transformer model not found at {transformer_dir}.")
            print(f"Downloading '{TRANSFORMER_HUB_ID}' for local caching...")
            try:
                from transformers import AutoTokenizer, AutoModelForSequenceClassification
                # We download from hub, then save to the local directory
                tokenizer = AutoTokenizer.from_pretrained(TRANSFORMER_HUB_ID)
                model = AutoModelForSequenceClassification.from_pretrained(TRANSFORMER_HUB_ID)
                
                os.makedirs(transformer_dir, exist_ok=True)
                tokenizer.save_pretrained(transformer_dir)
                model.save_pretrained(transformer_dir)
                print(f"Model saved locally to {transformer_dir}. Subsequent runs will be faster.")
            except Exception as e:
                print(f"Failed to cache model locally: {e}. Falling back to Hub-based loading.")
                transformer_dir = TRANSFORMER_HUB_ID

        print(f"Loading Scam detection models from {SCAM_TFIDF_DIR}...")
        try:
            load_tfidf_models(vectorizer_path=vec_path, classifier_path=clf_path)
            # This will now load from the local directory we just populated
            load_transformer(model_dir=transformer_dir)
            _models_loaded = True
            print("Scam models initialized successfully.")
        except Exception as e:
            print(f"Failed to load some models: {e}")

def analyze_scam_message(message: str) -> dict:
    """Analyze the message string for scam patterns."""
    if not _models_loaded:
        init_scam_models() # Ensure they are loaded if analyze is called before background init finishes
        
    transformer_dir = DEFAULT_TRANSFORMER_DIR
    if not os.path.exists(transformer_dir):
        transformer_dir = TRANSFORMER_HUB_ID
        
    return predict_message(message, transformer_model_dir=transformer_dir)
