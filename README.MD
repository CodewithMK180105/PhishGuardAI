# 🛡️ PhishGuard AI

### *Cyber-Sentinel for the Next Generation of Browsing Security*

PhishGuard AI is an advanced, multi-layered security ecosystem designed to combat the rising tide of phishing attacks and social engineering scams. By combining **Deep Reinforcement Learning (DQN)**, **Explainable AI (XAI)**, and a real-time **Safe-Browsing Chrome Extension**, PhishGuard provides a proactive shield that blocks malicious URLs before they can compromise your data.

---

## 🔥 Key Features

- **🧠 Neural URL Analysis**: Employs a Deep Q-Network (DQN) agent trained on 24+ lexical and structural features to detect sophisticated phishing patterns.
- **🛡️ Real-Time Guardian**: A browser extension that performs "pre-flight" checks on all navigation attempts, blocking high-risk redirects instantly.
- **💬 Explainable AI (XAI)**: Integrated with n8n workflows to provide human-readable explanations for every threat detected.
- **🔍 Multi-Modal Scam Detection**: Advanced TF-IDF and Transformer-based analysis for detecting phishing content within messages and pages.
- **🔐 Enterprise-Grade Security**:
    - **JWT Authentication** for secure user sessions.
    - **Adaptive Rate Limiting** and **IP Throttling** to prevent brute-force attacks.
    - **reCAPTCHA v2 Integration** for bot prevention.
    - **Secure Password Hashing** using `bcrypt`.
- **📊 Dynamic Dashboard**: Real-time visualization of scanning history, threat levels, and security metrics stored in MongoDB.

---

## 🛠️ Tech Stack

### Backend
- **Core**: Python (Flask)
- **Deep Learning**: PyTorch (DQN Agent)
- **Database**: MongoDB (Link history & user data)
- **Security**: JWT, bcrypt, Flask-Limiter
- **Automation**: n8n (Reasoning & XAI)

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS / Vanilla CSS (Modern Glassmorphism)
- **Icons**: Lucide React
- **Auth**: Custom JWT-based Auth Provider

### Browser Extension
- **Manifest**: V3
- **Features**: Background URL scanning, instant "Blocked" page overlay, notification alerts.

---

## 📂 Project Structure

```text
IndiaNext/
├── backend/            # Flask API & ML Models
│   ├── app.py          # Primary entry point
│   ├── model.py        # DQN architecture
│   ├── feature_extraction.py # URL parser
│   ├── scam_analyzer.py # TF-IDF & Transformer logic
│   └── prediction_agent.pth # Trained model weights
├── frontend/           # Next.js Dashboard
│   ├── src/app         # User interface
│   └── src/chrome-extension # SafeRedirect Guard source
├── scam_tfidf/         # Pre-trained TF-IDF vectorizers
└── README.MD           # You are here
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+
- MongoDB instance (running locally or URI)
- n8n instance (for XAI features)

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # venv\Scripts\activate on Windows
pip install -r requirements.txt
# Create a .env file with JWT_SECRET_KEY and MONGO_URI
python app.py
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. Extension Installation
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `frontend/src/chrome-extension` directory.

---

## 🛡️ Security Best Practices
PhishGuard AI implements **Zero-Trust** principles:
- Every API request is checked for a valid JWT.
- Potential bots are intercepted via reCAPTCHA after multiple failed attempts.
- IPs are temporarily blocked if suspicious activity is detected within a 15-minute window.

---

## 🤝 Contributing
PhishGuard AI is part of the IndiaNext initiative. We welcome contributions that improve model accuracy or frontend performance.

---

## 📜 License
Distributed under the MIT License. See `LICENSE` for more information.
