import pickle
import os
import sys

# Add the scam_tfidf directory to sys.path to allow imports if needed
sys.path.append(os.path.join(os.getcwd(), 'scam_tfidf'))

vectorizer_path = "scam_tfidf/vectorizer.pkl"
classifier_path = "scam_tfidf/classifier.pkl"

if not os.path.exists(classifier_path):
    print(f"Error: {classifier_path} not found")
    sys.exit(1)

print(f"Loading {classifier_path}...")
with open(classifier_path, "rb") as f:
    classifier = pickle.load(f)

print(f"Loaded {type(classifier)}")
print(f"Attributes: {dir(classifier)}")

if hasattr(classifier, 'multi_class'):
    print(f"multi_class: {classifier.multi_class}")
else:
    print("Attribute 'multi_class' NOT found")

# Try to run a prediction
print("Attempting test prediction...")
try:
    import numpy as np
    # Just a dummy vector of the right size (this might fail if we don't know the size)
    # But we just want to see if it hits the AttributeError
    # Actually, let's just use the vectorizer if we can
    if os.path.exists(vectorizer_path):
        with open(vectorizer_path, "rb") as f:
            vectorizer = pickle.load(f)
        vec = vectorizer.transform(["test message"])
        print("Running predict_proba...")
        proba = classifier.predict_proba(vec)
        print(f"Success! Proba: {proba}")
    else:
        print("Vectorizer not found, skipping prediction test.")
except Exception as e:
    print(f"Caught expected error: {e}")
    import traceback
    traceback.print_exc()
