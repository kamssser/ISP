import urllib.request
import json

try:
    with urllib.request.urlopen("http://localhost:8000/installations") as response:
        data = json.load(response)
        target = next((item for item in data if item["id"] == 4), None)
        if target:
            print(f"ID: {target.get('id')}")
            print(f"Name: '{target.get('full_name')}'")
            print(f"Identity: '{target.get('identity_number')}'")
            print(f"Phone: '{target.get('phone_number')}'")
            print(f"Email: '{target.get('email')}'")
            print(f"Date: '{target.get('installation_date')}'")
            print(f"Package ID: {target.get('package_plan_id')}")
            print(f"KTP Path: '{target.get('ktp_photo_path')}'")
        else:
            print("Record #4 not found.")
except Exception as e:
    print(f"Error: {e}")
