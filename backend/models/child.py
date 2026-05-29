from sqlalchemy import Column, Date, Integer, String
from sqlalchemy.orm import relationship

from ..database.db import Base


class Child(Base):
  """
  SQLAlchemy model representing a monitored child in the SAHAY system.

  This will later be extended with richer demographic and risk-related fields.
  """

  __tablename__ = "children"

  id = Column(Integer, primary_key=True, index=True)
  first_name = Column(String(100), nullable=False)
  last_name = Column(String(100), nullable=True)
  date_of_birth = Column(Date, nullable=True)
  external_id = Column(String(64), unique=True, index=True, nullable=True)

  # One-to-many: a child can have many behavioral observations over time.
  observations = relationship(
    "Observation",
    back_populates="child",
    cascade="all, delete-orphan",
  )

