import random
import string
from sqlalchemy import create_engine, text

DATABASE_URL = "mysql+pymysql://root:@127.0.0.1/isp_db"

def generate_id():
    chars = string.ascii_uppercase + string.digits
    return ''.join(random.choice(chars) for _ in range(6))

def add_custom_id_column():
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        # 1. Add Column
        try:
            conn.execute(text("SELECT custom_id FROM installations LIMIT 1"))
            print("Column 'custom_id' already exists.")
        except Exception as e:
            try:
                conn.execute(text("ALTER TABLE installations ADD COLUMN custom_id VARCHAR(20) NULL UNIQUE"))
                conn.commit()
                print("Successfully added custom_id column.")
            except Exception as e_add:
                print(f"Error adding column: {e_add}")
                return

        # 2. Backfill Data
        try:
            # Fetch rows without custom_id
            result = conn.execute(text("SELECT id FROM installations WHERE custom_id IS NULL"))
            rows = result.fetchall()
            
            updated_count = 0
            for row in rows:
                row_id = row[0]
                while True:
                    new_id = generate_id()
                    # Check uniqueness (simple check against DB for safety)
                    check = conn.execute(text("SELECT id FROM installations WHERE custom_id = :cid"), {"cid": new_id}).fetchone()
                    if not check:
                        conn.execute(text("UPDATE installations SET custom_id = :cid WHERE id = :rid"), {"cid": new_id, "rid": row_id})
                        conn.commit()
                        print(f"Assigned ID {new_id} to Row {row_id}")
                        updated_count += 1
                        break
            
            print(f"Backfilled {updated_count} rows.")
                        
        except Exception as e:
            print(f"Error backfilling data: {e}")

if __name__ == "__main__":
    add_custom_id_column()
