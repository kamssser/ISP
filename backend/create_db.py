import pymysql

print("Connecting to MySQL...")
connection = pymysql.connect(host='localhost', user='root', password='')
try:
    with connection.cursor() as cursor:
        print("Creating database 'isp_db' if it doesn't exist...")
        cursor.execute("CREATE DATABASE IF NOT EXISTS isp_db")
        print("Database 'isp_db' created or already exists.")
    connection.commit()
finally:
    connection.close()
    print("Connection closed.")
