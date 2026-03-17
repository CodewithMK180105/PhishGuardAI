import sys
import os

backend_dir = r"d:\IndiaNext\backend"
sys.path.append(backend_dir)

# Mock some env vars to prevent crash
os.environ['JWT_SECRET_KEY'] = 'test-secret'
os.environ['MONGO_URI'] = 'mongodb://localhost:27017'

try:
    from app import app
    print("Listing Registered Routes:")
    for rule in app.url_map.iter_rules():
        print(f"{rule.endpoint:25} {rule.methods} {rule.rule}")
except Exception as e:
    print(f"Failed to load app: {e}")
    import traceback
    traceback.print_exc()
