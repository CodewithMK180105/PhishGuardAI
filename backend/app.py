import os
import json
import numpy as np
import torch
import requests as req
from datetime import datetime, timezone, timedelta
from flask import Flask, request, jsonify
from flask_cors import CORS
from feature_extraction import extract_features
import pickle
from model import DQNAgent
import jwt
from functools import wraps
import bcrypt
from pymongo import MongoClient
from dotenv import load_dotenv
from urllib.parse import quote_plus
import warnings

# Suppress sklearn version warnings
warnings.filterwarnings("ignore", category=UserWarning, module="sklearn")

load_dotenv()

app = Flask(__name__)
CORS(app)

# Environment configuration
N8N_EXPLAIN_WEBHOOK = os.environ.get('N8N_EXPLAIN_WEBHOOK', 'http://localhost:5678/webhook/explain-threat')
N8N_RECOMMEND_WEBHOOK = os.environ.get('N8N_RECOMMEND_WEBHOOK', 'http://localhost:5678/webhook/recommend-action')
MODEL_PATH = os.environ.get('MODEL_PATH', './prediction_agent.pth')
SCALER_PATH = os.environ.get('SCALER_PATH', './scaler.pkl')
FEATURES_PATH = os.environ.get('FEATURES_PATH', './selected_features.json')
MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/phishguard')
JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'y0ur_super_secret_jwt_key_here')

# MongoDB state
mongo_client = None
db = None
users_collection = None

def init_mongodb():
    global mongo_client, db, users_collection
    try:
        if not MONGO_URI:
            print("Error: MONGO_URI not found in environment.")
            return

        mongo_client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        # Force connection check
        mongo_client.admin.command('ping')
        
        # Explicitly get database. If URI has it, get_database() works, 
        # but specifying "PhishGuard" ensures we are in the right place.
        db = mongo_client.get_database("PhishGuard")
        users_collection = db.users
        
        # Ensure collection exists/is accessible
        users_collection.count_documents({})
        print("Connected to MongoDB successfully.")
    except Exception as e:
        print(f"Error connecting to MongoDB: {e}")
        # Leave users_collection as None to be handled by routes

# Model and scaler state
model = None
scaler = None
selected_features = []

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.environ.get('MODEL_PATH', os.path.join(BASE_DIR, 'prediction_agent.pth'))
SCALER_PATH = os.environ.get('SCALER_PATH', os.path.join(BASE_DIR, 'scaler.pkl'))
FEATURES_PATH = os.environ.get('FEATURES_PATH', os.path.join(BASE_DIR, 'selected_features.json'))

def load_artifacts():
    global model, scaler, selected_features
    try:
        # Load features
        if os.path.exists(FEATURES_PATH):
            with open(FEATURES_PATH, 'r') as f:
                data = json.load(f)
                # Handle both {"selected_features": [...]} and plain [...] formats
                if isinstance(data, dict) and 'selected_features' in data:
                    selected_features = data['selected_features']
                elif isinstance(data, list):
                    selected_features = data
                else:
                    selected_features = list(data)
        else:
            print(f"Warning: {FEATURES_PATH} not found.")

        # Load scaler
        if os.path.exists(SCALER_PATH):
            import joblib
            scaler = joblib.load(SCALER_PATH)
        else:
            print(f"Warning: {SCALER_PATH} not found.")
            
        # Load model
        if os.path.exists(MODEL_PATH):
            model = DQNAgent(input_dim=16, output_dim=2)
            model.load_state_dict(torch.load(MODEL_PATH, map_location=torch.device('cpu')))
            model.eval()
        else:
            print(f"Warning: {MODEL_PATH} not found.")
            
    except Exception as e:
        print(f"Error loading artifacts: {e}")

# Helper: Token required decorator
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        try:
            # Handle Bearer token format
            if token.startswith('Bearer '):
                token = token.split(" ")[1]
            data = jwt.decode(token, JWT_SECRET_KEY, algorithms=["HS256"])
            
            if users_collection is None:
                return jsonify({'message': 'Database connection error!'}), 503
                
            current_user = users_collection.find_one({'email': data['email']})
            if not current_user:
                return jsonify({'message': 'User not found!'}), 401
        except Exception:
            return jsonify({'message': 'Token is invalid!'}), 401
        return f(current_user, *args, **kwargs)
    return decorated

# Try to load on startup
init_mongodb()
load_artifacts()


def get_explanation(url, is_phishing, confidence, features):
    try:
        # payload = {'url': url, 'is_phishing': is_phishing, 'confidence': confidence, 'features': features}
        # resp = req.post(N8N_EXPLAIN_WEBHOOK, json=payload, timeout=5)
        # data = resp.json()
        # return data.get('explanations', []), data.get('summary', ''), data.get('explanation_count', 0)
        return [], 'Explanation service temporarily disabled.', 0
    except Exception as e:
        print(f"Explanation webhook error: {e}")
        return [], 'Explanation service unavailable.', 0


def get_recommendations(url, is_phishing, confidence, threat_level, risk_score):
    try:
        # payload = {'url': url, 'is_phishing': is_phishing, 'confidence': confidence, 'threat_level': threat_level, 'risk_score': risk_score}
        # resp = req.post(N8N_RECOMMEND_WEBHOOK, json=payload, timeout=5)
        # data = resp.json()
        # return (
        #     data.get('primary_actions', []), 
        #     data.get('secondary_actions', []), 
        #     data.get('badge_text', ''), 
        #     data.get('severity_color', 'green'),
        #     data.get('escalate', False)
        # )
        return ['Service temporarily disabled.'], [], '', 'gray', False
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


@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    if not data or 'email' not in data or 'password' not in data:
        return jsonify({"message": "Missing email or password"}), 400
    
    if users_collection is None:
        return jsonify({"message": "Database connection error"}), 503
    
    # Check for existing block on the email before trying to signup
    user = users_collection.find_one({'email': data['email']})
    now = datetime.now(timezone.utc)
    
    if user:
        is_blocked = False
        attempts = user.get('attempts', 0)
        blocked_until = user.get('blocked_until')
        
        if attempts >= 10 and blocked_until:
            if isinstance(blocked_until, str):
                blocked_until = datetime.fromisoformat(blocked_until)
            if blocked_until.tzinfo is None:
                blocked_until = blocked_until.replace(tzinfo=timezone.utc)
            
            if now < blocked_until:
                is_blocked = True
        
        if is_blocked:
            return jsonify({
                "message": "You are Blocked right now!",
                "error": "too_many_attempts"
            }), 429
        
        return jsonify({"message": "User already exists"}), 409
    
    hashed_password = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    user_data = {
        'email': data['email'],
        'password': hashed_password,
        'created_at': datetime.now(timezone.utc),
        'attempts': 0
    }
    users_collection.insert_one(user_data)
    return jsonify({"message": "User created successfully"}), 201


@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or 'email' not in data or 'password' not in data:
        return jsonify({"message": "Missing email or password"}), 400
    
    if users_collection is None:
        return jsonify({"message": "Database connection error"}), 503

    # 1. Verify user exists locally
    user = users_collection.find_one({'email': data['email']})
    
    # 1. Check blocked status first but keep the result to use after cred check
    now = datetime.now(timezone.utc)
    is_blocked = False
    if user:
        attempts = user.get('attempts', 0)
        blocked_until = user.get('blocked_until')
        if attempts >= 10 and blocked_until:
            if isinstance(blocked_until, str):
                blocked_until = datetime.fromisoformat(blocked_until)
            if blocked_until.tzinfo is None:
                blocked_until = blocked_until.replace(tzinfo=timezone.utc)
            
            if now < blocked_until:
                is_blocked = True
            else:
                # Block expired
                users_collection.update_one({'email': data['email']}, {'$set': {'attempts': 0, 'blocked_until': None}})
                is_blocked = False

    # 2. Check credentials
    credentials_valid = user and bcrypt.checkpw(data['password'].encode('utf-8'), user['password'].encode('utf-8'))

    if is_blocked:
        return jsonify({
            "message": "You are Blocked right now!",
            "error": "too_many_attempts"
        }), 429

    if not credentials_valid:
        if user:
            new_attempts = user.get('attempts', 0) + 1
            update_fields = {
                'attempts': new_attempts,
                'blocked_until': (now + timedelta(hours=1)) if new_attempts >= 10 else None
            }
            users_collection.update_one({'email': data['email']}, {'$set': update_fields})
        return jsonify({"message": "Invalid credentials"}), 401

    # 2. Auth0 Integration (as requested)
    # We attempt to hit Auth0's token endpoint to detect anomalous behavior
    try:
        auth0_payload = {
            "grant_type": "password",
            "username": data['email'],
            "password": data['password'],
            "client_id": os.environ.get('AUTH0_CLIENT_ID'),
            "client_secret": os.environ.get('AUTH0_CLIENT_SECRET'),
            "scope": "openid"
        }
        auth0_url = f"https://{os.environ.get('AUTH0_DOMAIN')}/oauth/token"
        
        auth0_resp = req.post(auth0_url, json=auth0_payload, timeout=10)
        auth0_data = auth0_resp.json()

        if auth0_resp.status_code == 403 and auth0_data.get('error') == 'too_many_attempts':
            # Lock locally as well
            users_collection.update_one({'email': data['email']}, {'$set': {'attempts': 10}})
            print(f"ANOMALY DETECTED: Too many failed attempts for {data['email']}")
            return jsonify({
                "message": "You are Blocked right now!",
                "error": "too_many_attempts"
            }), 429

    except Exception as e:
        print(f"Auth0 Integration Warning: {e}")

    # 3. Success: Reset attempts and issue JWT
    users_collection.update_one({'email': data['email']}, {'$set': {'attempts': 0}})
    
    token = jwt.encode({
        'email': user['email'],
        'exp': datetime.now(timezone.utc).timestamp() + 86400  # 24 hours
    }, JWT_SECRET_KEY, algorithm="HS256")
    
    return jsonify({
        "token": token,
        "email": user['email'],
        "message": "Login successful"
    }), 200


@app.route('/predict', methods=['POST'])
@token_required
def predict(current_user):
    data = request.get_json()
    if not data or 'url' not in data:
        return jsonify({"error": "Missing 'url' in request body"}), 400
        
    url = data['url']
    
    # 1. Feature Extraction
    features_dict = extract_features(url)
    
    # Capture local references to global artifacts for static analysis safety
    local_model = model
    local_scaler = scaler

    # Check if model is loaded before proceeding
    if local_model is None or local_scaler is None:
        return jsonify({"error": "Model or scaler artifacts not loaded properly"}), 500

    try:
        # Preprocessing using the exact ordered features list if available
        # Otherwise fall back to the order defined in the extraction dictionary (which should match)
        # Assuming the dict order is the required feature order as defined in selected_features
        ordered_keys = selected_features if selected_features else features_dict.keys()
        feature_values = [features_dict[k] for k in ordered_keys]
        
        feature_array = np.array(feature_values).reshape(1, -1)
        
        # 2. Scale features
        scaled_features = local_scaler.transform(feature_array)
        
        # 3. Model Inference
        tensor_features = torch.FloatTensor(scaled_features)
        with torch.no_grad():
            output = local_model(tensor_features)
            probabilities = torch.softmax(output, dim=1)
            predicted_class = torch.argmax(output, dim=1).item()
            # Fix indexing for 2D batch [1, num_classes]
            confidence = probabilities[0, predicted_class].item()
            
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
@token_required
def batch_predict(current_user):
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
