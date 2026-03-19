from sqlalchemy import create_engine, text
from backend.database import SQLALCHEMY_DATABASE_URL

def fix_db():
    engine = create_engine(SQLALCHEMY_DATABASE_URL)
    with engine.connect() as conn:
        print("Checking for missing columns in 'olts' table...")
        
        # Add provisioning_syntax
        try:
            conn.execute(text("ALTER TABLE olts ADD COLUMN provisioning_syntax TEXT NULL"))
            print("Successfully added 'provisioning_syntax' to 'olts' table.")
        except Exception as e:
            if "Duplicate column name" in str(e):
                print("'provisioning_syntax' already exists.")
            else:
                print(f"Error adding 'provisioning_syntax': {e}")

        # Add default_tcont_profile (just in case)
        try:
            conn.execute(text("ALTER TABLE olts ADD COLUMN default_tcont_profile VARCHAR(255) NULL"))
            print("Successfully added 'default_tcont_profile' to 'olts' table.")
        except Exception as e:
            if "Duplicate column name" in str(e):
                print("'default_tcont_profile' already exists.")
            else:
                print(f"Error adding 'default_tcont_profile': {e}")

        # Add default_traffic_profile
        try:
            conn.execute(text("ALTER TABLE olts ADD COLUMN default_traffic_profile VARCHAR(255) NULL"))
            print("Successfully added 'default_traffic_profile' to 'olts' table.")
        except Exception as e:
            if "Duplicate column name" in str(e):
                print("'default_traffic_profile' already exists.")
            else:
                print(f"Error adding 'default_traffic_profile': {e}")

        # Add default_vlan_id
        try:
            conn.execute(text("ALTER TABLE olts ADD COLUMN default_vlan_id INT NULL"))
            print("Successfully added 'default_vlan_id' to 'olts' table.")
        except Exception as e:
            if "Duplicate column name" in str(e):
                print("'default_vlan_id' already exists.")
            else:
                print(f"Error adding 'default_vlan_id': {e}")

        # Add default_vlan_profile
        try:
            conn.execute(text("ALTER TABLE olts ADD COLUMN default_vlan_profile VARCHAR(255) NULL"))
            print("Successfully added 'default_vlan_profile' to 'olts' table.")
        except Exception as e:
            if "Duplicate column name" in str(e):
                print("'default_vlan_profile' already exists.")
            else:
                print(f"Error adding 'default_vlan_profile': {e}")
        
        conn.commit()
    print("Database fix completed.")

if __name__ == "__main__":
    fix_db()
