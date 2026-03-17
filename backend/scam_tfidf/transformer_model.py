# transformer_model.py
# Load / infer with a fine-tuned DistilBERT. Uses CPU inference.
from typing import Optional
import torch
import torch.nn.functional as F
from transformers import AutoTokenizer, AutoModelForSequenceClassification

# default path where fine-tuned HF model will be saved
DEFAULT_MODEL_DIR = "/Users/samina/Desktop/scam_tfidf/model/transformer_distilbert"
_tokenizer: Optional[AutoTokenizer] = None
_model: Optional[AutoModelForSequenceClassification] = None
_device = torch.device("cpu")


def load_transformer(model_dir: str = DEFAULT_MODEL_DIR):
    """Load tokenizer and model from disk. Call once at startup."""
    global _tokenizer, _model
    if _tokenizer is None or _model is None:
        _tokenizer = AutoTokenizer.from_pretrained(model_dir)
        _model = AutoModelForSequenceClassification.from_pretrained(model_dir)
        _model.to(_device)
        _model.eval()
        # Set a small number of intra-op threads for consistent latency (optional)
        try:
            torch.set_num_threads(1)
        except Exception:
            pass
    return _tokenizer, _model


def transformer_score(message: str, model_dir: str = DEFAULT_MODEL_DIR) -> float:
    """
    Return probability (0.0 - 1.0) of the message being scam according to the transformer.
    If model files are missing, raises an exception.
    """
    tokenizer, model = load_transformer(model_dir)
    # Tokenize with padding & truncation (max_length chosen reasonably)
    inputs = tokenizer(
        message,
        truncation=True,
        padding=True,
        max_length=256,
        return_tensors="pt",
    )
    inputs.pop("token_type_ids", None)
    # Move tensors to CPU
    inputs = {k: v.to(_device) for k, v in inputs.items()}

    with torch.no_grad():
        outputs = model(**inputs)
        logits = outputs.logits[0]
        probs = F.softmax(logits, dim=-1)
        # assume label 1 == scam (consistent with your TF-IDF mapping)
        scam_prob = float(probs[1].cpu().item())
    return scam_prob