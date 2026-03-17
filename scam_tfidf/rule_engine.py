# rule_engine.py
# Detect the 6 threat signals and return normalized names + exact matched phrases.

from typing import Tuple, List
import re

# using lowercase keys to match your requested output format
THREAT_SIGNALS = {
    "urgency": [
        r"\burgent\b", r"\bimmediately\b", r"act now", r"\bexpires\b", r"24 hours",
        r"limited time", r"\bhurry\b", r"last chance", r"\basap\b", r"right now",
        r"don't delay", r"today only",
    ],
    "impersonation": [
        r"\bbank\b", r"\bpaypal\b", r"\bamazon\b", r"\bgoogle\b", r"\bmicrosoft\b",
        r"\bapple\b", r"\birs\b", r"\bgovernment\b", r"\bpolice\b", r"\bfedex\b", r"\bdhl\b",
        r"\bincome tax\b", r"\bhdfc\b", r"\bsbi\b", r"\bicici\b", r"your account", r"\bofficial\b",
    ],
    "credential_request": [
        r"\botp\b", r"\bpassword\b", r"\bpin\b", r"card number", r"\bcvv\b", r"\bssn\b",
        r"social security", r"verify your", r"confirm your", r"enter your",
        r"account number", r"credit card", r"debit card", r"\blogin\b",
    ],
    "link_bait": [
        r"click here", r"click the link", r"\bvisit\b", r"open the link",
        r"tap here", r"follow this", r"\bgo to\b", r"http://", r"https://",
        r"bit\.ly", r"tinyurl", r"\.xyz\b", r"\.tk\b", r"\.ml\b",
    ],
    "reward_lure": [
        r"\bwon\b", r"\bwinner\b", r"\bprize\b", r"\blottery\b", r"\breward\b", r"gift card",
        r"cash prize", r"\bcongratulations\b", r"\bselected\b", r"\bfree\b",
        r"claim your", r"you have been chosen",
    ],
    "threat_language": [
        r"\bsuspended\b", r"\bblocked\b", r"\bterminated\b", r"\barrested\b", r"legal action",
        r"\blawsuit\b", r"\bcourt\b", r"\bpenalty\b", r"\bfine\b", r"\blocked\b", r"\bdisabled\b",
        r"\breported\b", r"\bfrozen\b",
    ],
}


def detect_threat_signals(message: str) -> Tuple[List[str], List[str]]:
    """
    Returns (detected_signal_names, matched_phrases)
    - detected_signal_names: list of keys like ["urgency", "credential_request"]
    - matched_phrases: list of exact substrings found in the message (lowercase)
    """
    msg = message.lower()
    found_signals = []
    found_phrases = []

    for signal_name, patterns in THREAT_SIGNALS.items():
        for pat in patterns:
            # use regex search for word boundaries; pattern already contains \b when needed
            if re.search(pat, msg, flags=re.IGNORECASE):
                # find the actual matched substring(s)
                # Use the raw pattern to extract a readable phrase
                # We'll capture the literal text of the match from message
                m = re.search(pat, msg, flags=re.IGNORECASE)
                if m:
                    phrase = m.group(0).strip()
                    if phrase not in found_phrases:
                        found_phrases.append(phrase)
                    if signal_name not in found_signals:
                        found_signals.append(signal_name)
    return found_signals, found_phrases