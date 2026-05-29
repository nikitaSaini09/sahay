from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# NOTE:
# - Replace the placeholder values below with real credentials or, preferably,
#   load them from environment variables or a configuration module.
# - This module is only responsible for setting up the SQLAlchemy engine,
#   session factory, and declarative base. Actual models live in `backend.models`.

POSTGRES_USER = "sahay_user"  # TODO: move to env
POSTGRES_PASSWORD = "sahay_password"  # TODO: move to env
POSTGRES_DB = "sahay_db"  # TODO: move to env
POSTGRES_HOST = "localhost"
POSTGRES_PORT = 5432

DATABASE_URL = (
  f"postgresql+psycopg2://{POSTGRES_USER}:{POSTGRES_PASSWORD}"
  f"@{POSTGRES_HOST}:{POSTGRES_PORT}/{POSTGRES_DB}"
)

engine = create_engine(DATABASE_URL, future=True, echo=False)

SessionLocal = sessionmaker(
  autocommit=False,
  autoflush=False,
  bind=engine,
)

Base = declarative_base()


def get_db():
  """
  FastAPI dependency that yields a database session.

  Routes can depend on this to get a session that is committed/closed
  after the request is processed.
  """
  db = SessionLocal()
  try:
    yield db
  finally:
    db.close()

