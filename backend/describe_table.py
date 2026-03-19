import sqlalchemy
from sqlalchemy import create_engine, text

# Connection string from database.py (assuming root:@localhost/isp_db based on typical xampp)
# I need to check database.py to be sure of credentials
# But I can try the default `mysql+pymysql://root:@localhost/isp_db`

DATABASE_URL = "mysql+pymysql://root:@localhost/isp_db"
engine = create_engine(DATABASE_URL)

try:
    with engine.connect() as connection:
        result = connection.execute(text("DESCRIBE installations"))
        print(f"{'Field':<20} {'Type':<20} {'Null':<10} {'Key':<10}")
        print("-" * 60)
        for row in result:
            print(f"{row[0]:<20} {row[1]:<20} {row[2]:<10} {row[3]:<10}")
except Exception as e:
    print(f"Error: {e}")
