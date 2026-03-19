# 🛡️ PhishGuard AI

### *Next-Generation Cyber-Sentinel for Proactive Browsing Security*

PhishGuard AI is an advanced, multi-layered security ecosystem designed to combat the rising tide of phishing attacks and social engineering scams. By combining **Deep Reinforcement Learning (DQN)**, **Explainable AI (XAI)**, and a real-time **Safe-Browsing Chrome Extension**, PhishGuard provides a proactive shield that blocks malicious URLs before they can compromise your data.

---

## 🔥 Key Features

- **🧠 Neural URL Analysis**: Employs a Deep Q-Network (DQN) agent trained on 24+ lexical and structural features to detect sophisticated phishing patterns.
- **🛡️ Real-Time Guardian**: A browser extension that performs "pre-flight" checks on all navigation attempts, blocking high-risk redirects instantly.
- **💬 Explainable AI (XAI)**: Integrated with n8n workflows to provide human-readable explanations and actionable security recommendations for every threat detected.
- **🔍 Multi-Modal Scam Detection**: Advanced TF-IDF and Transformer-based analysis for detecting phishing content within messages and pages.
- **🔐 Enterprise-Grade Security**:
    - **JWT Authentication** for secure user sessions.
    - **Adaptive Rate Limiting** and **IP Throttling** to prevent brute-force attacks.
    - **reCAPTCHA v2 Integration** for bot prevention during authentication.
    - **Auth0 Integration** for robust anomaly detection during login.
    - **Secure Password Hashing** using `bcrypt`.
- **📊 Dynamic Dashboard**: Real-time visualization of scanning history, threat levels, and security metrics stored in MongoDB.

---

## 🛠️ Tech Stack

### Backend
- **Core**: Python (Flask)
- **Deep Learning**: PyTorch (DQN Agent) & Transformers (Scam Detection)
- **Database**: MongoDB (Link history & user data)
- **Security**: JWT, bcrypt, Flask-Limiter, reCAPTCHA v2, Auth0
- **Automation**: n8n (Reasoning & XAI webhook)

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS & Vanilla CSS (Modern Glassmorphism)
- **Icons**: Lucide React
- **Auth**: Custom JWT-based Auth Provider with real-time token validation.

### Browser Extension
- **Manifest**: V3 (Chrome Extension)
- **Features**: Background URL scanning, instant "Blocked" page overlay, notification alerts, and popup status.

---

## 📂 Project Structure

```text
IndiaNext/
├── backend/            # Flask API & ML Models
│   ├── app.py          # Primary entry point (API & Auth)
│   ├── model.py        # DQN architecture
│   ├── feature_extraction.py # URL lexical/structural parser
│   ├── scam_analyzer.py # TF-IDF & Transformer logic
│   └── prediction_agent.pth # Trained DQN model weights
├── frontend/           # Next.js Dashboard
│   ├── src/app         # User interface & Dashboard logic
│   └── src/chrome-extension # SafeRedirect Guard source
├── scam_tfidf/         # Pre-trained TF-IDF vectorizers & standalone AI modules
└── render.yaml         # Blueprint for production deployment on Render
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+
- MongoDB instance (running locally or a cloud URI)
- n8n instance (for XAI features)

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # venv\Scripts\activate on Windows
pip install -r requirements.txt
# Create a .env file (see Environment Variables section)
python app.py
```

### 2. Frontend Setup
```bash
cd frontend
npm install
# Create a .env.local file (see Environment Variables section)
npm run dev
```

### 3. Extension Installation
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `frontend/src/chrome-extension` directory.

---

## 🔐 Environment Variables

### Backend (`backend/.env`)
| Variable | Description |
| :--- | :--- |
| `MONGO_URI` | Connection string for MongoDB |
| `JWT_SECRET_KEY` | Secret key for JWT token generation |
| `AUTH0_DOMAIN` | Auth0 domain for anomaly detection |
| `AUTH0_CLIENT_ID` | Auth0 client ID |
| `AUTH0_CLIENT_SECRET` | Auth0 client secret |
| `RECAPTCHA_SECRET_KEY` | Secret key for Google reCAPTCHA v2 |
| `ALLOWED_ORIGINS` | Comma-separated list of allowed origins for CORS |

### Frontend (`frontend/.env.local`)
| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_BACKEND_URL` | URL of the deployed Flask Backend |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | Site key for Google reCAPTCHA v2 |

---

## 🛡️ Security Principles
PhishGuard AI implements **Zero-Trust** principles:
- **JWT Integrity**: Every API request is verified for a valid session token.
- **Bot Mitigation**: reCAPTCHA v2 intercepts automated login/signup attempts.
- **IP Protection**: IPs are temporarily blocked if suspicious activity (e.g., brute force) is detected.
- **Encrypted Data**: Passwords are never stored in plain text, utilizing industry-standard `bcrypt` hashing.