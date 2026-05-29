from typing import List

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..database.db import get_db

router = APIRouter(prefix="/children", tags=["children"])


class ChildCreate(BaseModel):
  """
  Request schema for creating a new child profile.

  This will later be aligned with the full Child domain model.
  """

  first_name: str = Field(..., example="Aarav")
  last_name: str | None = Field(None, example="Sharma")
  external_id: str | None = Field(
    None, description="External identifier from school/clinic system."
  )


class ChildRead(BaseModel):
  id: int
  first_name: str
  last_name: str | None
  external_id: str | None

  class Config:
    from_attributes = True


@router.post("/", response_model=ChildRead, summary="Create a child profile")
def create_child(payload: ChildCreate, db: Session = Depends(get_db)):
  """
  Placeholder endpoint to create a child record.

  In a later iteration this will:
  - Persist the new child to PostgreSQL using the SQLAlchemy `Child` model.
  - Enforce uniqueness and validation rules for identifiers.
  """
  # TODO: Implement real database-backed creation using models.child.Child.
  fake_child = {
    "id": 1,
    "first_name": payload.first_name,
    "last_name": payload.last_name,
    "external_id": payload.external_id,
  }
  return fake_child


@router.get("/", response_model=List[ChildRead], summary="List children")
def list_children(db: Session = Depends(get_db)):
  """
  Placeholder endpoint to list all children.

  In a later iteration this will:
  - Query PostgreSQL for all active children.
  - Support pagination and filtering (e.g., by school, risk level).
  """
  # TODO: Replace with real query against models.child.Child.
  return []

