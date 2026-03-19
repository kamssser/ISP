import sqlalchemy
from sqlalchemy import create_engine, text

DATABASE_URL = "mysql+pymysql://root:@localhost/isp_db"
engine = create_engine(DATABASE_URL)

try:
    with engine.connect() as connection:
        result = connection.execute(text("DESCRIBE installations"))
        columns = [row[0] for row in result]
        print("Columns found:")
        for col in columns:
            print(f"- {col}")
except Exception as e:
    print(f"Error: {e}")
