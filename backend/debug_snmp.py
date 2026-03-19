
try:
    import pysnmp
    print(f"pysnmp file: {pysnmp.__file__}")
    
    import pysnmp.hlapi
    print(f"pysnmp.hlapi file: {pysnmp.hlapi.__file__}")
    print(f"pysnmp.hlapi contents: {dir(pysnmp.hlapi)}")
    
    from pysnmp.hlapi import getCmd
    print("getCmd imported successfully")
except Exception as e:
    print(f"Error: {e}")
