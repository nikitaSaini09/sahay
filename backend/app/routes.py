import math
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Child, LongitudinalMetric, User
from app.schemas import (
    ChildCreate,
    ChildResponse,
    MetricResponse,
    TrajectorySummary,
    WeeklyEntryCreate,
)

router = APIRouter(prefix="/api", tags=["children"])


def compute_weighted_index(
    joint_attention: int,
    name_response: int,
    social_referencing: int,
    play_variety: int,
    gaze_pursuit_accuracy: float = 0.0,
) -> float:
    return (
        0.4 * joint_attention
        + 0.3 * name_response
        + 0.2 * gaze_pursuit_accuracy * 5
        + 0.1 * play_variety
    )


def compute_z_score_and_alert(
    db: Session, child_id: int, current_weighted_index: float, week_number: int
) -> tuple[Optional[float], str]:
    baseline_metrics = (
        db.query(LongitudinalMetric)
        .filter(
            LongitudinalMetric.child_id == child_id,
            LongitudinalMetric.week_number <= 4,
            LongitudinalMetric.week_number < week_number,
        )
        .all()
    )
    if len(baseline_metrics) < 2:
        return None, "Stable Progress"

    values = [m.weighted_index for m in baseline_metrics]
    mean = sum(values) / len(values)
    variance = sum((v - mean) ** 2 for v in values) / len(values)
    std = math.sqrt(variance) if variance > 0 else 0.001
    z = (current_weighted_index - mean) / std

    if z >= -1.5:
        alert = "Stable Progress"
    elif z > -2.0:
        alert = "Observation Advised"
    else:
        alert = "Significant Pattern Shift"
    return z, alert


def get_child_for_user(db: Session, child_id: int, user: User) -> Child:
    child = (
        db.query(Child)
        .filter(Child.id == child_id, Child.parent_id == user.id)
        .first()
    )
    if not child:
        raise HTTPException(status_code=404, detail="Child not found")
    return child


@router.get("/children", response_model=List[ChildResponse])
def list_children(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Child).filter(Child.parent_id == current_user.id).all()


@router.post("/children", response_model=ChildResponse)
def create_child(
    child_in: ChildCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    child = Child(
        parent_id=current_user.id,
        name=child_in.name,
        date_of_birth=child_in.date_of_birth,
        profile_type=child_in.profile_type,
        initial_observations=child_in.initial_observations,
    )
    db.add(child)
    db.commit()
    db.refresh(child)
    return child


@router.get("/children/{child_id}/trajectory", response_model=TrajectorySummary)
def get_trajectory(
    child_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_child_for_user(db, child_id, current_user)
    metrics = (
        db.query(LongitudinalMetric)
        .filter(LongitudinalMetric.child_id == child_id)
        .order_by(LongitudinalMetric.week_number)
        .all()
    )
    latest_alert = metrics[-1].alert_level if metrics else None
    current_week = (metrics[-1].week_number + 1) if metrics else 1
    return TrajectorySummary(
        metrics=metrics,
        latest_alert=latest_alert,
        current_week=current_week,
    )


@router.post("/children/{child_id}/weekly-entry", response_model=MetricResponse)
def weekly_entry(
    child_id: int,
    entry: WeeklyEntryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_child_for_user(db, child_id, current_user)
    existing = db.query(LongitudinalMetric).filter(
        LongitudinalMetric.child_id == child_id
    ).count()
    week_number = existing + 1

    latest = (
        db.query(LongitudinalMetric)
        .filter(LongitudinalMetric.child_id == child_id)
        .order_by(LongitudinalMetric.week_number.desc())
        .first()
    )
    gaze = latest.gaze_pursuit_accuracy if latest else 0.0
    face = latest.face_presence_ratio if latest else 0.0

    weighted = compute_weighted_index(
        entry.joint_attention_score,
        entry.name_response_score,
        entry.social_referencing_score,
        entry.play_variety_score,
        gaze,
    )
    z_score, alert_level = compute_z_score_and_alert(db, child_id, weighted, week_number)

    metric = LongitudinalMetric(
        child_id=child_id,
        week_number=week_number,
        date_logged=datetime.utcnow(),
        joint_attention_score=entry.joint_attention_score,
        name_response_score=entry.name_response_score,
        social_referencing_score=entry.social_referencing_score,
        play_variety_score=entry.play_variety_score,
        face_presence_ratio=face,
        gaze_pursuit_accuracy=gaze,
        weighted_index=weighted,
        z_score=z_score,
        alert_level=alert_level,
    )
    db.add(metric)
    db.commit()
    db.refresh(metric)
    return metric
