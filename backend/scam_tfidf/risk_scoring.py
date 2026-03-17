# risk_scoring.py

def combine_scores(tfidf_prob: float, transformer_prob: float, detected_signals: list) -> tuple:
    """
    Dynamically weight outcomes to determine risk.
    """
    base_prob = transformer_prob
    risk_score = int(base_prob * 100)
    
    # Rule engine impact
    if len(detected_signals) > 0:
        risk_score += len(detected_signals) * 15
        
    risk_score = min(100, max(0, risk_score))
    
    # Determine risk level based on the thresholds mentioned
    # "If risk score is > 60: critical red... if < 35: glows green"
    if risk_score > 60:
        risk_level = "High"
    elif risk_score >= 35:
        risk_level = "Medium"
    else:
        risk_level = "Low"
        
    return risk_score, risk_level, base_prob
