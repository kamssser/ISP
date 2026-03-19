import urllib.request
import json
import datetime

# Custom JSON encoder for datetime objects
class DateTimeEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, datetime.datetime):
            return obj.isoformat()
        return super(DateTimeEncoder, self).default(obj)

try:
    with urllib.request.urlopen("http://localhost:8000/installations") as response:
        data = json.load(response)
        if len(data) > 0:
            # Print keys of the first item to check field names
            first_item = data[0]
            print("Keys found:", list(first_item.keys()))
            print(json.dumps(first_item, indent=2))
        else:
            print("No data found.")
except Exception as e:
    print(f"Error: {e}")
