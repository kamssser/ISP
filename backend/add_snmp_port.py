from sqlalchemy import create_engine, text
from backend.database import SQLALCHEMY_DATABASE_URL

def add_column():
    engine = create_engine(SQLALCHEMY_DATABASE_URL)
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE olts ADD COLUMN snmp_port INTEGER DEFAULT 161"))
            print("Successfully added snmp_port column")
        except Exception as e:
            print(f"Error (column might already exist): {e}")

if __name__ == "__main__":
    add_column()
