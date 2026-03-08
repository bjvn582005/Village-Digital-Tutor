from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, scoped_session
from config import Config
import logging

logger = logging.getLogger(__name__)

# ✅ FIXED: Proper connection string format
DATABASE_URL = (
    f"mysql+pymysql://{Config.DB_USER}:{Config.DB_PASS}"
    f"@{Config.DB_HOST}:{Config.DB_PORT}/{Config.DB_NAME}"
)

logger.info(f"Database URL: mysql+pymysql://***:***@{Config.DB_HOST}:{Config.DB_PORT}/{Config.DB_NAME}")

# Create engine with connection pooling
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,           # ✅ Test connection before using
    pool_recycle=280,              # ✅ Recycle connections every 280 seconds
    pool_size=10,                  # ✅ Max 10 connections
    max_overflow=20,               # ✅ Allow 20 overflow connections
    echo=False                      # Set to True for SQL debugging
)

# Create session factory
SessionLocal = scoped_session(
    sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine
    )
)

# Test database connection on startup
@event.listens_for(engine, "connect")
def receive_connect(dbapi_conn, connection_record):
    """Called when a new database connection is established"""
    try:
        cursor = dbapi_conn.cursor()
        cursor.execute("SELECT 1")
        cursor.close()
        logger.info("✅ Database connection successful")
    except Exception as e:
        logger.error(f"❌ Database connection failed: {e}")


def get_db():
    """FastAPI-style dependency injection"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_session():
    """Simple wrapper - returns new session"""
    return SessionLocal()


def close_db_session():
    """Close and remove scoped session"""
    SessionLocal.remove()