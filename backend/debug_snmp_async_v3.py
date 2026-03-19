
try:
    from pysnmp.hlapi.asyncio import getCmd
    print("Success: from pysnmp.hlapi.asyncio import getCmd")
except ImportError as e:
    print(f"Failed pysnmp.hlapi.asyncio: {e}")
