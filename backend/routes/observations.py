from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..database.db import get_db

router = APIRouter(prefix="/observations", tags=["observations"])


class ObservationCreate(BaseModel):
  """
  Request schema for adding a weekly behavioral observation.
  """

  child_id: int = Field(..., description="Identifier of the observed child.")
  observed_at: datetime | None = Field(
    None,
    description="Timestamp of the observation. Defaults to current time if omitted.",
  )
  attention_score: float | None = Field(
    None, description="Numeric representation of attention/engagement."
  )
  mood_score: float | None = Field(
    None, description="Numeric representation of mood or affect."
  )
  activity_level: float | None = Field(
    None, description="Numeric representation of physical/behavioral activity."
  )
  notes: str | None = Field(None, max_length=1000)


class ObservationRead(BaseModel):
  id: int
  child_id: int
  observed_at: datetime
  attention_score: float | None
  mood_score: float | None
  activity_level: float | None
  notes: str | None

  class Config:
    from_attributes = True


@router.post("/", response_model=ObservationRead, summary="Add an observation")
def add_observation(payload: ObservationCreate, db: Session = Depends(get_db)):
  """
  Placeholder endpoint to add a weekly behavioral observation.

  In a later iteration this will:
  - Persist the observation in the `observations` table.
  - Trigger downstream AI modules (baseline, deviation detection, insights).
  """
  # TODO: Implement real persistence using models.observation.Observation.
  fake_observation = {
    "id": 1,
    "child_id": payload.child_id,
    "observed_at": payload.observed_at or datetime.utcnow(),
    "attention_score": payload.attention_score,
    "mood_score": payload.mood_score,
    "activity_level": payload.activity_level,
    "notes": payload.notes,
  }
  return fake_observation


@router.get(
  "/child/{child_id}",
  response_model=List[ObservationRead],
  summary="List observations for a child",
)
def list_observations_for_child(child_id: int, db: Session = Depends(get_db)):
  """
  Placeholder endpoint to list observations for a given child.

  This will later be used as the data source for longitudinal trend
  visualizations in the dashboard.
  """
  # TODO: Replace with query filtered by child_id.
  return []

