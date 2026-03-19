from sqlalchemy import create_engine, text

# XAMPP MySQL Settings
SQLALCHEMY_DATABASE_URL = "mysql+pymysql://root:@localhost/isp_db"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

def run_migration():
    with engine.connect() as connection:
        try:
            print("Attempting to add 'is_taxable' column to 'package_plans'...")
            connection.execute(text("ALTER TABLE package_plans ADD COLUMN is_taxable BOOLEAN DEFAULT 0"))
            print("Column added successfully.")
        except Exception as e:
            if "Duplicate column name" in str(e):
                print("Column 'is_taxable' already exists.")
            else:
                print(f"Error: {e}")

if __name__ == "__main__":
    run_migration()
