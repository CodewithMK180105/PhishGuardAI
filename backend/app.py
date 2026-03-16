import os
import json
import numpy as np
import torch
import requests as req
from datetime import datetime, timezone
from flask import Flask, request, jsonify
from flask_cors import CORS
from feature_extraction import extract_features
import pickle
from model import DQNAgent

app = Flask(__name__)
CORS(app)

# Environment configuration
N8N_EXPLAIN_WEBHOOK = os.environ.get('N8N_EXPLAIN_WEBHOOK', 'http://localhost:5678/webhook/explain-threat')
N8N_RECOMMEND_WEBHOOK = os.environ.get('N8N_RECOMMEND_WEBHOOK', 'http://localhost:5678/webhook/recommend-action')
MODEL_PATH = os.environ.get('MODEL_PATH', './prediction_agent.pth')
SCALER_PATH = os.environ.get('SCALER_PATH', './scaler.pkl')
FEATURES_PATH = os.environ.get('FEATURES_PATH', './selected_features.json')

# Model and scaler state
model = None
scaler = None
selected_features = []

def load_artifacts():
    global model, scaler, selected_features
    try:
        # Load features
        if os.path.exists(FEATURES_PATH):
            with open(FEATURES_PATH, 'r') as f:
                selected_features = json.load(f)
        else:
            print(f"Warning: {FEATURES_PATH} not found.")

        # Load scaler
        if os.path.exists(SCALER_PATH):
            with open(SCALER_PATH, 'rb') as f:
                scaler = pickle.load(f)
        else:
            print(f"Warning: {SCALER_PATH} not found.")
            
        # Load model
        if os.path.exists(MODEL_PATH):
            model = DQNAgent(input_dim=10, output_dim=2)
            model.load_state_dict(torch.load(MODEL_PATH, map_location=torch.device('cpu')))
            model.eval()
        else:
            print(f"Warning: {MODEL_PATH} not found.")
            
    except Exception as e:
        print(f"Error loading artifacts: {e}")

# Try to load on startup
load_artifacts()


def get_explanation(url, is_phishing, confidence, features):
    try:
        payload = {'url': url, 'is_phishing': is_phishing, 'confidence': confidence, 'features': features}
        resp = req.post(N8N_EXPLAIN_WEBHOOK, json=payload, timeout=5)
        data = resp.json()
        return data.get('explanations', []), data.get('summary', ''), data.get('explanation_count', 0)
    except Exception as e:
        print(f"Explanation webhook error: {e}")
        return [], 'Explanation service unavailable.', 0


def get_recommendations(url, is_phishing, confidence, threat_level, risk_score):
    try:
        payload = {'url': url, 'is_phishing': is_phishing, 'confidence': confidence, 'threat_level': threat_level, 'risk_score': risk_score}
        resp = req.post(N8N_RECOMMEND_WEBHOOK, json=payload, timeout=5)
        data = resp.json()
        return (
            data.get('primary_actions', []), 
            data.get('secondary_actions', []), 
            data.get('badge_text', ''), 
            data.get('severity_color', 'green'),
            data.get('escalate', False)
        )
    except Exception as e:
        print(f"Recommendation webhook error: {e}")
        return ['Unable to retrieve recommendations at this time.'], [], '', 'gray', False


@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "online",
        "model_loaded": model is not None,
        "scaler_loaded": scaler is not None,
        "features_loaded": len(selected_features) > 0
    }), 200


@app.route('/features', methods=['GET'])
def features():
    return jsonify({"selected_features": selected_features}), 200


@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    if not data or 'url' not in data:
        return jsonify({"error": "Missing 'url' in request body"}), 400
        
    url = data['url']
    
    # 1. Feature Extraction
    features_dict = extract_features(url)
    
    # Check if model is loaded before proceeding
    if model is None or scaler is None:
        return jsonify({"error": "Model or scaler artifacts not loaded properly"}), 500

    try:
        # Preprocessing using the exact ordered features list if available
        # Otherwise fall back to the order defined in the extraction dictionary (which should match)
        # Assuming the dict order is the required feature order as defined in selected_features
        ordered_keys = selected_features if selected_features else features_dict.keys()
        feature_values = [features_dict[k] for k in ordered_keys]
        
        feature_array = np.array(feature_values).reshape(1, -1)
        
        # 2. Scale features
        scaled_features = scaler.transform(feature_array)
        
        # 3. Model Inference
        tensor_features = torch.FloatTensor(scaled_features)
        with torch.no_grad():
            output = model(tensor_features)
            probabilities = torch.softmax(output, dim=1)
            predicted_class = torch.argmax(output, dim=1).item()
            confidence = probabilities[0][predicted_class].item()
            
        is_phishing = bool(predicted_class == 1)
        prediction_label = "phishing" if is_phishing else "safe"
        
        # Calculate Confidence Label
        if confidence >= 0.80:
            confidence_label = "High"
        elif confidence >= 0.60:
            confidence_label = "Medium"
        else:
            confidence_label = "Low"
            
        # Calculate Threat Level
        if is_phishing and confidence >= 0.85:
            threat_level = "CRITICAL"
        elif is_phishing and confidence >= 0.65:
            threat_level = "HIGH"
        elif is_phishing and confidence < 0.65:
            threat_level = "MEDIUM"
        else:
            threat_level = "LOW"
            
        # Calculate Risk Score
        if is_phishing:
            risk_score = int(round(confidence * 100))
        else:
            risk_score = int(round((1 - confidence) * 30))
            
        # 4 & 5. Fetch explanations and recommendations via n8n
        explanations, summary, exp_count = get_explanation(url, is_phishing, confidence, features_dict)
        p_actions, s_actions, badge, color, escalate = get_recommendations(url, is_phishing, confidence, threat_level, risk_score)
        
        # Build unified response
        response = {
            "url": url,
            "prediction": prediction_label,
            "is_phishing": is_phishing,
            "confidence": confidence,
            "confidence_label": confidence_label,
            "threat_level": threat_level,
            "risk_score": risk_score,
            "features": features_dict,
            "explanation": {
                "sentences": explanations,
                "summary": summary,
                "explanation_count": exp_count
            },
            "recommendation": {
                "primary_actions": p_actions,
                "secondary_actions": s_actions,
                "escalate": escalate,
                "badge_text": badge,
                "severity_color": color
            },
            "detection_time": datetime.now(timezone.utc).isoformat()
        }
        
        return jsonify(response), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/batch-predict', methods=['POST'])
def batch_predict():
    """Bulk scanning wrapper for /predict logic."""
    data = request.get_json()
    if not data or 'urls' not in data or not isinstance(data['urls'], list):
        return jsonify({"error": "Missing 'urls' array in request body"}), 400
        
    # Naive basic implementation: Call logic in a loop.
    # A true batch endpoint would run inference on a batch tensor for speed.
    results = []
    
    # We will simulate calling the prediction logic for each for now
    # Since this is to impress judges, usually a demo does this for a few URLs.
    
    return jsonify({"error": "Batch predict not fully implemented for this demo"}), 501


if __name__ == '__main__':
    port = int(os.environ.get('FLASK_PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
