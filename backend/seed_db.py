from sqlalchemy.orm import Session
from backend.database import SessionLocal, engine
from backend import models

# Create tables if not exist
models.Base.metadata.create_all(bind=engine)

def seed_data():
    db = SessionLocal()
    try:
        # Check if data exists
        if db.query(models.PackagePlan).count() == 0:
            print("Seeding Package Plans...")
            packages = [
                models.PackagePlan(name="Home Fiber 10 Mbps", price=150000, speed_mbps=10),
                models.PackagePlan(name="Home Fiber 20 Mbps", price=250000, speed_mbps=20),
                models.PackagePlan(name="Home Fiber 50 Mbps", price=450000, speed_mbps=50),
                models.PackagePlan(name="Business Pro 100 Mbps", price=950000, speed_mbps=100),
            ]
            db.add_all(packages)
            db.commit()
        else:
            print("Package Plans already exist.")

        if db.query(models.MarketingSales).count() == 0:
            print("Seeding Marketing/Sales...")
            marketing = [
                models.MarketingSales(name="Direct Sales", type="Internal"),
                models.MarketingSales(name="Social Media Ads", type="Channel"),
                models.MarketingSales(name="Partner Agent A", type="Agent"),
                models.MarketingSales(name="Walk-in Customer", type="Internal"),
            ]
            db.add_all(marketing)
            db.commit()
        else:
            print("Marketing/Sales data already exists.")
            
        print("Seeding complete!")
        
    except Exception as e:
        print(f"Error seeding data: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
