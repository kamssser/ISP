import random
import string
from sqlalchemy import create_engine, text

# Database Connection
DATABASE_URL = "mysql+pymysql://root:@localhost/isp_db"

def generate_id():
    chars = string.ascii_uppercase + string.digits
    return ''.join(random.choice(chars) for _ in range(6))

def backfill_custom_ids():
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        try:
            # 1. Get count of rows needing update
            count = conn.execute(text("SELECT COUNT(*) FROM installations WHERE custom_id IS NULL")).scalar()
            print(f"Found {count} rows with null custom_id.")

            if count == 0:
                print("No rows to update.")
                return

            # 2. Fetch IDs of rows to update
            result = conn.execute(text("SELECT id FROM installations WHERE custom_id IS NULL"))
            rows = result.fetchall()
            
            updated_count = 0
            for row in rows:
                row_id = row[0]
                while True:
                    new_id = generate_id()
                    # Check uniqueness
                    exists = conn.execute(text("SELECT 1 FROM installations WHERE custom_id = :cid"), {"cid": new_id}).fetchone()
                    if not exists:
                        conn.execute(text("UPDATE installations SET custom_id = :cid WHERE id = :rid"), {"cid": new_id, "rid": row_id})
                        conn.commit()
                        print(f"Updated Row ID {row_id} with Custom ID {new_id}")
                        updated_count += 1
                        break
            
            print(f"Successfully updated {updated_count} rows.")

        except Exception as e:
            print(f"Error during backfill: {e}")

if __name__ == "__main__":
    backfill_custom_ids()
