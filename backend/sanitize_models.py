import pickle
import os
import sys

# Paths to the models
SCAM_TFIDF_DIR = "scam_tfidf"
vectorizer_path = os.path.join(SCAM_TFIDF_DIR, "vectorizer.pkl")
classifier_path = os.path.join(SCAM_TFIDF_DIR, "classifier.pkl")

def sanitize_model(path):
    if not os.path.exists(path):
        print(f"Error: {path} not found")
        return False
    
    print(f"Loading {path}...")
    try:
        with open(path, "rb") as f:
            obj = pickle.load(f)
        
        print(f"Re-saving {path} to fix version mismatch...")
        with open(path, "wb") as f:
            pickle.dump(obj, f)
        
        print(f"Successfully sanitized {path}")
        return True
    except Exception as e:
        print(f"Failed to sanitize {path}: {e}")
        return False

if __name__ == "__main__":
    v_ok = sanitize_model(vectorizer_path)
    c_ok = sanitize_model(classifier_path)
    
    if v_ok and c_ok:
        print("\nAll scam models sanitized successfully!")
    else:
        print("\nSome models failed to sanitize.")
        sys.exit(1)
