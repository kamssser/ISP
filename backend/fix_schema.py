import sqlalchemy
from sqlalchemy import create_engine, text

DATABASE_URL = "mysql+pymysql://root:@localhost/isp_db"
engine = create_engine(DATABASE_URL)

def add_column(connection, table, column, definition):
    try:
        connection.execute(text(f"ALTER TABLE {table} ADD COLUMN {column} {definition}"))
        print(f"Added column {column}")
    except Exception as e:
        if "Duplicate column name" in str(e):
            print(f"Column {column} already exists.")
        else:
            print(f"Error adding {column}: {e}")

columns = [
    ("identity_number", "VARCHAR(50)"),
    ("phone_number", "VARCHAR(20)"),
    ("email", "VARCHAR(255)"),
    ("address", "TEXT"),
    ("city", "VARCHAR(100)"),
    ("postal_code", "VARCHAR(20)"),
    ("coordinates", "VARCHAR(100)"),
    ("package_plan_id", "INT"),
    ("marketing_sales_id", "INT"),
    ("ktp_photo_path", "VARCHAR(500)"),
    ("house_photo_path", "VARCHAR(500)")
]

try:
    with engine.connect() as connection:
        for col, definition in columns:
            add_column(connection, "installations", col, definition)
except Exception as e:
    print(f"Connection error: {e}")
