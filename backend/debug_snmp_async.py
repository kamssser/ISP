
try:
    from pysnmp.hlapi.v3arch.asyncio import getCmd
    print("Success: from pysnmp.hlapi.v3arch.asyncio import getCmd")
except ImportError as e:
    print(f"Failed async import: {e}")
