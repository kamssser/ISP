import urllib.request
import json

try:
    with urllib.request.urlopen("http://localhost:8000/installations") as response:
        data = json.load(response)
        target = next((item for item in data if item["id"] == 11), None)
        if target:
            print(f"ID: {target.get('id')}")
            print(f"Name: '{target.get('full_name')}'")
            print(f"Identity: '{target.get('identity_number')}'")
            print(f"Phone: '{target.get('phone_number')}'")
            print(f"Email: '{target.get('email')}'")
            print(f"Package ID: {target.get('package_plan_id')}")
            print(f"Status: '{target.get('status')}'")
        else:
            print("Record #11 not found.")
except Exception as e:
    print(f"Error: {e}")
