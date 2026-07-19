from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

# We will use SQLite for now as a fallback if DATABASE_URL is not provided, 
# but the plan is to use PostgreSQL as requested by the user.
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./caterpillar.db")

# For SQLite we need connect_args={"check_same_thread": False}, for PostgreSQL we don't.
if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
    )
else:
    engine = create_engine(SQLALCHEMY_DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
