import urllib.request
import urllib.parse
import json

url = "http://localhost:8000/installations"

# Construct multipart form data manually is hard without requests
# SInce I know curl works to hit the endpoint, I will use subprocess to call curl and capture stdout/stderr
import subprocess

command = [
    "curl", "-X", "POST",
    "-F", "full_name=Test User",
    "-F", "identity_number=1234567890123456",
    "-F", "phone_number=08123456789",
    "-F", "email=test@example.com",
    "-F", "address=Jl. Test No. 123",
    "-F", "city=Jakarta",
    "-F", "postal_code=12345",
    "-F", "coordinates=-6.2, 106.8",
    "-F", "package_plan_id=1",
    "-F", "marketing_sales_id=1",
    "-F", "installation_date=2023-10-27",
    "http://localhost:8000/installations"
]

try:
    result = subprocess.run(command, capture_output=True, text=True)
    print("STDOUT:", result.stdout)
    print("STDERR:", result.stderr)
except Exception as e:
    print(f"Error: {e}")
