
try:
    import pysnmp.hlapi
    print(f"pysnmp.hlapi dir: {dir(pysnmp.hlapi)}")
except Exception as e:
    print(f"Error importing pysnmp.hlapi: {e}")

try:
    from pysnmp.hlapi import getCmd
    print("Success: from pysnmp.hlapi import getCmd")
except ImportError as e:
    print(f"Failed: {e}")

try:
    from pysnmp.hlapi.v3arch import getCmd
    print("Success: from pysnmp.hlapi.v3arch import getCmd")
except ImportError as e:
    print(f"Failed v3arch: {e}")

try:
    from pysnmp.hlapi.asyncore.sync import getCmd
    print("Success: from pysnmp.hlapi.asyncore.sync import getCmd")
except ImportError as e:
    print(f"Failed asyncore.sync: {e}")
