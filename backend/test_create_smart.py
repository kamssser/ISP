import urllib.request
import urllib.parse
import json

base_url = "http://localhost:8000"

def get_first_id(endpoint):
    try:
        with urllib.request.urlopen(f"{base_url}/{endpoint}") as response:
            data = json.load(response)
            if data and len(data) > 0:
                print(f"Found {endpoint}: {data[0]['id']} - {data[0]['name']}")
                return data[0]['id']
    except Exception as e:
        print(f"Error fetching {endpoint}: {e}")
    return None

pkg_id = get_first_id("packages")
mkt_id = get_first_id("marketing")

if pkg_id and mkt_id:
    print(f"Using Package ID: {pkg_id}, Marketing ID: {mkt_id}")
    
    # Now create installation using curl via subprocess (reliable)
    import subprocess
    command = [
        "curl", "-s", "-X", "POST",
        "-F", "full_name=Test User Auto",
        "-F", "identity_number=9999999999999999",
        "-F", "phone_number=08999999999",
        "-F", "email=auto@test.com",
        "-F", "address=Auto Address",
        "-F", "city=Auto City",
        "-F", "postal_code=54321",
        "-F", "coordinates=-6.1, 106.7",
        "-F", f"package_plan_id={pkg_id}",
        "-F", f"marketing_sales_id={mkt_id}",
        "-F", "installation_date=2023-11-01",
        f"{base_url}/installations"
    ]
    
    try:
        result = subprocess.run(command, capture_output=True, text=True)
        print("Response:", result.stdout)
    except Exception as e:
        print(f"Error executing curl: {e}")
else:
    print("Could not find valid Package or Marketing IDs.")
