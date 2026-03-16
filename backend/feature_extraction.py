import os
from urllib.parse import urlparse

def extract_features(url):
    """
    Extracts 10 selected features from the URL exactly as original implementation.
    """
    parsed = urlparse(url)
    domain = parsed.netloc
    path = parsed.path
    
    # qty_equal_url
    qty_equal_url = url.count('=')
    
    # length_url
    length_url = len(url)
    
    # qty_underline_domain
    qty_underline_domain = domain.count('_')
    
    # qty_equal_domain
    qty_equal_domain = domain.count('=')
    
    # qty_dollar_domain
    qty_dollar_domain = domain.count('$')
    
    # qty_hyphen_directory
    qty_hyphen_directory = os.path.dirname(path).count('-')
    
    # qty_slash_directory
    qty_slash_directory = os.path.dirname(path).count('/')
    
    # qty_at_directory
    qty_at_directory = os.path.dirname(path).count('@')
    
    # qty_percent_directory
    qty_percent_directory = os.path.dirname(path).count('%')
    
    # file_length
    file_length = len(os.path.basename(path))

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
        "file_length": file_length
    }
