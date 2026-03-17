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

def init_scam_models():
    """Load TF-IDF and Transformer into memory."""
    # Ensure paths are absolute based on our directory
    vec_path = os.path.join(SCAM_TFIDF_DIR, "vectorizer.pkl")
    clf_path = os.path.join(SCAM_TFIDF_DIR, "classifier.pkl")
    
    # We will assume DistilBERT model is named transformer_distilbert internally
    # If downloading remotely from HF, we specify a public model:
    # E.g., 'distilbert-base-uncased' as a fallback if local model doesn't exist.
    transformer_dir = os.path.join(SCAM_TFIDF_DIR, "model", "transformer_distilbert")
    if not os.path.exists(transformer_dir):
        # Fallback to standard base model if local fine-tuned model is not present, to prevent crash.
        print("Warning: Local transformer model missing. Will attempt to use a tiny fallback model (prajjwal1/bert-tiny).")
        transformer_dir = "prajjwal1/bert-tiny" # Just to avoid breaking

    print(f"Loading Scam detection models from {SCAM_TFIDF_DIR}...")
    try:
        load_tfidf_models(vectorizer_path=vec_path, classifier_path=clf_path)
        load_transformer(model_dir=transformer_dir)
        print("Scam models initialized successfully.")
    except Exception as e:
        print(f"Failed to load some models: {e}")

def analyze_scam_message(message: str) -> dict:
    """Analyze the message string for scam patterns."""
    transformer_dir = os.path.join(SCAM_TFIDF_DIR, "model", "transformer_distilbert")
    if not os.path.exists(transformer_dir):
        transformer_dir = "prajjwal1/bert-tiny"
        
    return predict_message(message, transformer_model_dir=transformer_dir)
