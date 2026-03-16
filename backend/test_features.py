import unittest
from feature_extraction import extract_features

class TestFeatureExtraction(unittest.TestCase):
    def test_zero_subdomains(self):
        url = "www.google.com"
        features = extract_features(url)
        self.assertEqual(features["num_subdomains"], 0, f"Expected 0 subdomains for {url}")

    def test_has_ip_address(self):
        url = "http://192.168.1.1/login"
        features = extract_features(url)
        self.assertEqual(features["has_ip_address"], 1, f"Expected has_ip_address=1 for {url}")

        url2 = "https://[2001:db8::1]:8080/path"
        features2 = extract_features(url2)
        self.assertEqual(features2["has_ip_address"], 1, f"Expected has_ip_address=1 for {url2}")

        url3 = "https://example.com"
        features3 = extract_features(url3)
        self.assertEqual(features3["has_ip_address"], 0, f"Expected has_ip_address=0 for {url3}")

    def test_brand_in_subdomain(self):
        url = "paypal.security-update.com"
        features = extract_features(url)
        self.assertEqual(features["brand_in_subdomain"], 1, f"Expected brand_in_subdomain=1 for {url}")

        url2 = "pineapple.com"
        features2 = extract_features(url2)
        # Assuming pineapple is not in our TARGET brands and we used word boundaries
        self.assertEqual(features2["brand_in_subdomain"], 0, f"Expected brand_in_subdomain=0 for {url2}")

    def test_tld_risk_score(self):
        url = "http://free-movies.tk"
        features = extract_features(url)
        self.assertEqual(features["tld_risk_score"], 1, f"Expected tld_risk_score=1 for {url}")

        url2 = "http://google.com"
        features2 = extract_features(url2)
        self.assertEqual(features2["tld_risk_score"], 0, f"Expected tld_risk_score=0 for {url2}")

if __name__ == "__main__":
    unittest.main()
