from sqlalchemy import create_engine, text

# Using the URL directly to avoid import issues
SQLALCHEMY_DATABASE_URL = "mysql+pymysql://root:@127.0.0.1/isp_db"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

def migrate():
    print("Starting migration...")
    with engine.connect() as conn:
        columns = [
            ("default_tcont_profile", "VARCHAR(255)"),
            ("default_traffic_profile", "VARCHAR(255)"),
            ("default_vlan_id", "INTEGER"),
            ("default_vlan_profile", "VARCHAR(255)")
        ]
        
        for col_name, col_type in columns:
            try:
                # Attempt to add column
                print(f"Adding {col_name}...")
                conn.execute(text(f"ALTER TABLE olts ADD COLUMN {col_name} {col_type}"))
                print(f"Successfully added column: {col_name}")
            except Exception as e:
                # MySQL error 1060: Duplicate column name
                if "1060" in str(e) or "Duplicate column name" in str(e):
                    print(f"Column {col_name} already exists.")
                else:
                    print(f"Failed to add column {col_name}: {e}")
                    
        conn.commit()
    print("Migration finished.")

if __name__ == "__main__":
    migrate()
