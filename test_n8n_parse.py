import json
import re as regex

def test_parsing(data):
    # Handle nested output structure from n8n agent node
    if isinstance(data, list) and len(data) > 0:
        data = data[0]
    
    print(f"DEBUG: n8n raw response data type: {type(data)}")
    
    # Support for multi-level nesting of "output" key which sometimes happens in n8n
    temp_output = data
    if isinstance(temp_output, dict) and 'output' in temp_output:
        temp_output = temp_output['output']
        # Sometimes it's nested twice: {"output": {"output": {...}}}
        if isinstance(temp_output, dict) and 'output' in temp_output:
            temp_output = temp_output['output']
    
    raw_output = temp_output
    print(f"DEBUG: raw_output after nesting check: {type(raw_output)}")

    if isinstance(raw_output, str):
        try:
            raw_output = json.loads(raw_output)
            print("DEBUG: Successfully parsed raw_output string as JSON")
        except (json.JSONDecodeError, TypeError):
            pass

    xai_text = ''
    rec_text = ''
    if isinstance(raw_output, dict):
        # Check for various possible keys including case variations
        xai_text = (raw_output.get('explanationxai') or 
                    raw_output.get('explanationsummary') or 
                    raw_output.get('explanationSummary') or 
                    raw_output.get('explanation') or '')
        rec_text = (raw_output.get('recommendation') or 
                    raw_output.get('recommendations') or '')
        print(f"DEBUG: Found xai_text (len={len(xai_text)}) and rec_text (len={len(rec_text)})")
    elif isinstance(raw_output, str):
        xai_text = raw_output
        print("DEBUG: raw_output is a string, treated as xai_text")

    print(f"RESULT XAI: {xai_text[:50]}...")
    print(f"RESULT REC: {rec_text[:50]}...")

# Test Case 1: User's provided JSON
test_json_1 = {
  "output": {
    "link": "https://chat.google.com/app/home",
    "explanationsummary": "This link has been analyzed and is **likely safe** based on the following evidence...",
    "recommendation": "1. **You may proceed**: This link is assessed as safe..."
  }
}
print("\n--- TEST 1 ---")
test_parsing(test_json_1)

# Test Case 2: List with stringified inner output
test_json_2 = [
  {
    "output": "{\"link\": \"...\", \"explanationsummary\": \"Test stringified\"}"
  }
]
print("\n--- TEST 2 ---")
test_parsing(test_json_2)
