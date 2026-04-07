from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

from .sqlite_database import engine, SessionLocal, Base


def get_db():
    """Dependency for FastAPI routes — yields a DB session and ensures close."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

