import sys
import os

backend_dir = r"d:\IndiaNext\backend"
sys.path.append(backend_dir)

# Mock some env vars to prevent crash
os.environ['JWT_SECRET_KEY'] = 'test-secret'
os.environ['MONGO_URI'] = 'mongodb://localhost:27017'

try:
    from app import app
    target = '/api/adversarial-analyze'
    found = False
    for rule in app.url_map.iter_rules():
        if target in rule.rule:
            print(f"FOUND: {rule.endpoint} {rule.methods} {rule.rule}")
            found = True
    if not found:
        print(f"NOT FOUND: {target}")
except Exception as e:
    print(f"Failed to load app: {e}")
