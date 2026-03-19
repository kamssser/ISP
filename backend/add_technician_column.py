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

try:
    with engine.connect() as connection:
        add_column(connection, "installations", "technician_id", "INT")
        # Add Foreign Key constraint (optional but good practice, might fail if data inconsistency, so sticking to simple column add first)
        # We can try to add the FK constraint if the column add succeeds or already exists
        try:
           connection.execute(text("ALTER TABLE installations ADD CONSTRAINT fk_installation_technician FOREIGN KEY (technician_id) REFERENCES technicians(id)"))
           print("Foreign key constraint added.")
        except Exception as e:
           print(f"FK Constraint update (might already exist): {e}")

except Exception as e:
    print(f"Connection error: {e}")
