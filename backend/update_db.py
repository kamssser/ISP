from backend.database import engine, Base
from backend import models

# Create all tables defined in models.py that don't exist yet
Base.metadata.create_all(bind=engine)
print("Database tables updated successfully.")
