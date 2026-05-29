from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: Optional[str] = None


class UserResponse(BaseModel):
    id: int
    name: Optional[str]
    email: str

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ChildCreate(BaseModel):
    name: str
    date_of_birth: date
    profile_type: str = "stable"
    initial_observations: Optional[str] = None


class ChildResponse(BaseModel):
    id: int
    name: str
    date_of_birth: date
    profile_type: str
    initial_observations: Optional[str]

    class Config:
        from_attributes = True


class WeeklyEntryCreate(BaseModel):
    joint_attention_score: int = Field(ge=1, le=5)
    name_response_score: int = Field(ge=1, le=5)
    social_referencing_score: int = Field(ge=1, le=5)
    play_variety_score: int = Field(ge=1, le=5)


class MetricResponse(BaseModel):
    id: int
    child_id: int
    week_number: int
    date_logged: datetime
    joint_attention_score: int
    name_response_score: int
    social_referencing_score: int
    play_variety_score: int
    face_presence_ratio: float
    gaze_pursuit_accuracy: float
    weighted_index: float
    z_score: Optional[float]
    alert_level: str

    class Config:
        from_attributes = True


class TrajectorySummary(BaseModel):
    metrics: List[MetricResponse]
    latest_alert: Optional[str]
    current_week: int


class ChatRequest(BaseModel):
    message: str
    child_id: int


class ChatResponse(BaseModel):
    response: str


class ChatMessageResponse(BaseModel):
    id: int
    role: str
    text: str
    created_at: datetime

    class Config:
        from_attributes = True


class ReportResponse(BaseModel):
    id: int
    child_id: int
    week_number: int
    generated_at: datetime
    summary_text: str

    class Config:
        from_attributes = True
