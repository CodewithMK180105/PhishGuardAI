import requests

url = "http://localhost:5000/api/adversarial-analyze"
headers = {
    "Origin": "http://localhost:3000",
    "Access-Control-Request-Method": "POST",
    "Access-Control-Request-Headers": "Content-Type",
}

print(f"Sending OPTIONS request to {url}...")
try:
    resp = requests.options(url, headers=headers)
    print(f"Status Code: {resp.status_code}")
    print(f"Headers: {dict(resp.headers)}")
except Exception as e:
    print(f"Request failed: {e}")
