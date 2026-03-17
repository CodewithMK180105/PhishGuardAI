import sys
import os

backend_dir = r"d:\IndiaNext\backend"
sys.path.append(backend_dir)

try:
    from scam_tfidf.adversarial_rules import detect_adversarial_patterns
    print("Import successful!")
except Exception as e:
    print(f"Import failed: {e}")
