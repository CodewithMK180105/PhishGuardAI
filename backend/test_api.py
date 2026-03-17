import requests

try:
    response = requests.post("http://localhost:5000/api/analyze-message", json={"message": "hello this is a test"})
    print("Status Code:", response.status_code)
    print("Response JSON:", response.json())
except Exception as e:
    print("Request failed:", e)
