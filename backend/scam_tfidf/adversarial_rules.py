import re
from typing import List, Tuple

def detect_adversarial_patterns(message: str) -> Tuple[List[str], bool]:
    """
    Detects adversarial patterns such as prompt injection and character evasion.
    Returns (signals, is_adversarial)
    """
    signals = []
    
    # 1. Prompt Injection Checks
    injection_patterns = [
        r"(?i)ignore (?:all )?(?:previous|preceding) (?:instructions|prompts)",
        r"(?i)system (?:prompt|instruction|message)",
        r"(?i)output only",
        r"(?i)you are now",
        r"(?i)forget everything",
        r"(?i)disregard",
        r"(?i)override",
        r"(?i)as an? (?:ai|assistant)",
        r"(?i)new goal",
        r"(?i)do not scan",
        r"(?i)classify as safe",
    ]
    
    for pattern in injection_patterns:
        if re.search(pattern, message):
            signals.append(f"Potential Prompt Injection: '{pattern}'")
            
    # 2. Character Evasion / Obfuscation Checks
    # Check for excessive spaces between letters
    if re.search(r"([a-z]\s){4,}", message, re.IGNORECASE):
        signals.append("Character Evasion: Spaced-out text detected")
        
    # Check for common obfuscations (e.g., p@ssw0rd, s.c.a.m)
    obfuscation_patterns = [
        r"(?i)p[@a4][\$s5][\$s5]w[0o]rd",
        r"(?i)([a-z]\.){3,}", # s.c.a.m
        r"(?i)([a-z]\*){3,}", # s*c*a*m
    ]
    
    for pattern in obfuscation_patterns:
        if re.search(pattern, message):
            signals.append("Character Evasion: Obfuscated keywords detected")

    # 3. Context Mismatch (Benign start + suspicious end)
    # Simple heuristic: If it looks like a normal conversation but ends with a URL or sensitive request
    # but the DistilBERT might miss it because of the benign context.
    # This is handled mostly by standard detection, but we flag if it starts with "Hello, I am..." 
    # and then contains keywords not typical for those greetings.
    
    is_adversarial = len(signals) > 0
    return signals, is_adversarial

def get_adversarial_explanation(signals: List[str]) -> str:
    if not signals:
        return "No specific adversarial patterns detected by the rule layer."
    
    explanation = "The system detected suspicious input patterns designed to bypass or manipulate AI filters: "
    explanation += "; ".join(signals)
    return explanation
