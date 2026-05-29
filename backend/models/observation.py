from datetime import datetime

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from ..database.db import Base


class Observation(Base):
  """
  SQLAlchemy model representing a weekly behavioral observation.

  The exact features captured here will evolve (e.g., attention, mood,
  social interaction), but this model provides a starting point for
  longitudinal trend analysis.
  """

  __tablename__ = "observations"

  id = Column(Integer, primary_key=True, index=True)
  child_id = Column(Integer, ForeignKey("children.id"), nullable=False, index=True)

  # When the observation was recorded (e.g., end of the week)
  observed_at = Column(DateTime, default=datetime.utcnow, nullable=False)

  # Example quantitative indicators (to be refined later)
  attention_score = Column(Float, nullable=True)
  mood_score = Column(Float, nullable=True)
  activity_level = Column(Float, nullable=True)

  # Optional free-text notes from caregiver/clinician/teacher
  notes = Column(String(1000), nullable=True)

  child = relationship("Child", back_populates="observations")

