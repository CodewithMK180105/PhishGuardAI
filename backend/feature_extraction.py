import os
from urllib.parse import urlparse
import tldextract
import re

# Brand tokens to check in subdomains
BRAND_TOKENS = ['paypal', 'apple', 'google', 'microsoft', 'facebook', 'amazon']

def extract_features(url):
    """
    Extracts 16 selected features from the URL.
    """
    # Normalize URL length to string len
    url_str = str(url)
    
    parsed = urlparse(url_str if '://' in url_str else '//' + url_str)
    
    # Extract TLD info
    ext = tldextract.extract(url_str)
    
    domain = parsed.netloc or ext.registered_domain or f"{ext.domain}.{ext.suffix}"
    path = parsed.path or ''
    
    # qty_equal_url
    qty_equal_url = url_str.count('=')
    
    # length_url (Feature #3)
    # Using length of string. Normalizing to ASCII/Punycode if needed, 
    # but built-in len() is usually sufficient for string lengths.
    length_url = len(url_str.encode('idna').decode('utf-8')) if hasattr(url_str, 'encode') else len(url_str)
    
    # qty_underline_domain
    qty_underline_domain = domain.count('_')
    
    # qty_equal_domain
    qty_equal_domain = domain.count('=')
    
    # qty_dollar_domain
    qty_dollar_domain = domain.count('$')
    
    # qty_hyphen_directory
    qty_hyphen_directory = path.count('-')
    
    # qty_slash_directory
    qty_slash_directory = path.count('/')
    
    # qty_at_directory
    qty_at_directory = path.count('@')
    
    # qty_percent_directory
    qty_percent_directory = path.count('%')
    
    # file_length
    file_length = len(os.path.basename(path)) if os.path.basename(path) else 0

    # --- New Features ---
    
    # 1. num_subdomains: Count of subdomain labels excluding 'www'
    subdomain = ext.subdomain.lower()
    if subdomain.startswith('www.'):
        subdomain = subdomain[4:]
    elif subdomain == 'www':
        subdomain = ''
        
    num_subdomains = len(subdomain.strip('.').split('.')) if subdomain else 0
    
    # 2. num_dots: Total count of dots in the hostname, exclude ports
    hostname = domain.split(']')[0] + ']' if ']' in domain else domain.split(':')[0]
    num_dots = hostname.count('.')

    # 4. has_ip_address: Binary flag
    ipv4_pattern = re.compile(r'^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$')
    ipv6_pattern = re.compile(r'^\[?[0-9a-fA-F:]+\]?$')
    
    has_ip_address = 0
    if ipv4_pattern.match(hostname) or (ipv6_pattern.match(hostname) and ':' in hostname):
        has_ip_address = 1

    # 5. tld_risk_score: Binary flag for high-risk Top Level Domains
    high_risk_tlds = ['tk', 'ml', 'cf', 'ga', 'gq', 'pw', 'cc']
    suffix_parts = ext.suffix.lower().split('.')
    tld_risk_score = 1 if any(part in high_risk_tlds for part in suffix_parts) else 0

    # 6. brand_in_subdomain: Binary flag if a brand token appears in the subdomain
    # Using word boundaries to avoid 'pineapple' matching 'apple'
    brand_in_subdomain = 0
    if subdomain:
        for brand in BRAND_TOKENS:
            if re.search(r'\b' + re.escape(brand) + r'\b', subdomain):
                brand_in_subdomain = 1
                break

    return {
        "qty_equal_url": qty_equal_url,
        "length_url": length_url,
        "qty_underline_domain": qty_underline_domain,
        "qty_equal_domain": qty_equal_domain,
        "qty_dollar_domain": qty_dollar_domain,
        "qty_hyphen_directory": qty_hyphen_directory,
        "qty_slash_directory": qty_slash_directory,
        "qty_at_directory": qty_at_directory,
        "qty_percent_directory": qty_percent_directory,
        "file_length": file_length,
        "num_subdomains": num_subdomains,
        "num_dots": num_dots,
        "url_length": length_url,  # length_url and url_length are same based on baseline features vs prompt, keep both for compatibility output
        "has_ip_address": has_ip_address,
        "tld_risk_score": tld_risk_score,
        "brand_in_subdomain": brand_in_subdomain
    }
