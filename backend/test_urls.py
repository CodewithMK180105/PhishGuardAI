import requests
import pandas as pd
import time

# Define Flask API URL
API_URL = "http://127.0.0.1:5000/predict"  # Change if running on a different host/port

# Read first 1000 URLs from CSV
def read_urls_from_csv(file_path, limit=1000):
    df = pd.read_csv(file_path)
    if "url" not in df.columns:
        raise ValueError("CSV file must have a column named 'url'")
    return df["url"].head(limit).tolist()

# Function to test multiple URLs
def test_urls(csv_file):
    urls = read_urls_from_csv(csv_file, limit=1000) # Testing all 1000 URLs

    # Authentication step
    print("Authenticating...")
    login_url = "http://127.0.0.1:5000/login"
    signup_url = "http://127.0.0.1:5000/signup"
    auth_data = {"email": "testuser@example.com", "password": "testpassword123"}
    
    # Try login
    auth_resp = requests.post(login_url, json=auth_data)
    if auth_resp.status_code != 200:
        # Try signup then login
        print("Login failed, attempting signup...")
        requests.post(signup_url, json=auth_data)
        auth_resp = requests.post(login_url, json=auth_data)
        
    if auth_resp.status_code != 200:
        raise Exception("Failed to authenticate test script.")
        
    token = auth_resp.json().get('token')
    headers = {"Authorization": f"Bearer {token}"}
    print("Authentication successful.")

    results = []

    print(f"Testing {len(urls)} URLs...")
    for url in urls:
        try:
            # Send request to Flask API
            response = requests.post(API_URL, json={"url": url}, headers=headers)
            data = response.json()

            if "error" in data:
                print(f"Error processing {url}: {data['error']}")
                results.append({"URL": url, "Prediction": "Error", "Reason": data["error"]})
            else:
                label = "Phishing" if data["is_phishing"] else "Safe"
                print(f"URL: {url} → {label}")

                results.append({"URL": url, "Prediction": label, "Detection Time": data["detection_time"]})

            time.sleep(1)  # Small delay to avoid overwhelming the server
        except Exception as e:
            print(f"Error with URL {url}: {e}")
            results.append({"URL": url, "Prediction": "Error", "Reason": str(e)})

    # Save results to CSV
    result_df = pd.DataFrame(results)
    output_file = "results1.csv"
    result_df.to_csv(output_file, index=False)
    print(f"Results saved to {output_file}")

if __name__ == "__main__":
    input_csv = "test_dataset.csv"  # Change if needed
    test_urls(input_csv)
