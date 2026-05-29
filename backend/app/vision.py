import os
import tempfile
from pathlib import Path

import cv2
import numpy as np
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import LongitudinalMetric, User
from app.routes import get_child_for_user
from app.schemas import MetricResponse

router = APIRouter(prefix="/api", tags=["vision"])

CASCADE_DIR = cv2.data.haarcascades
FACE_CASCADE = cv2.CascadeClassifier(
    os.path.join(CASCADE_DIR, "haarcascade_frontalface_default.xml")
)
EYE_CASCADE = cv2.CascadeClassifier(
    os.path.join(CASCADE_DIR, "haarcascade_eye.xml")
)


def _pupil_x_in_eye(eye_roi: np.ndarray) -> float | None:
    gray = cv2.cvtColor(eye_roi, cv2.COLOR_BGR2GRAY) if len(eye_roi.shape) == 3 else eye_roi
    _, thresh = cv2.threshold(gray, 40, 255, cv2.THRESH_BINARY_INV)
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return None
    largest = max(contours, key=cv2.contourArea)
    m = cv2.moments(largest)
    if m["m00"] == 0:
        return None
    cx = m["m10"] / m["m00"]
    w = gray.shape[1]
    return float(cx / w) if w > 0 else None


def analyze_video(video_path: str) -> tuple[float, float]:
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        return 0.0, 0.0

    total_frames = 0
    face_detected = 0
    pupil_positions: list[float] = []

    while True:
        ret, frame = cap.read()
        if not ret:
            break
        total_frames += 1
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = FACE_CASCADE.detectMultiScale(gray, 1.1, 5, minSize=(60, 60))

        if len(faces) == 0:
            continue
        face_detected += 1
        x, y, w, h = faces[0]
        face_roi = gray[y : y + h, x : x + w]
        eyes = EYE_CASCADE.detectMultiScale(face_roi, 1.1, 3)

        for (ex, ey, ew, eh) in eyes[:2]:
            eye_roi = face_roi[ey : ey + eh, ex : ex + ew]
            px = _pupil_x_in_eye(eye_roi)
            if px is not None:
                pupil_positions.append(px)

    cap.release()

    face_ratio = face_detected / total_frames if total_frames > 0 else 0.0

    if len(pupil_positions) < 3:
        gaze_score = face_ratio * 0.5
    else:
        velocities = [
            abs(pupil_positions[i] - pupil_positions[i - 1])
            for i in range(1, len(pupil_positions))
        ]
        mean_vel = float(np.mean(velocities))
        std_vel = float(np.std(velocities))
        if mean_vel < 0.005:
            gaze_score = 0.2
        elif mean_vel > 0.15 or std_vel > 0.12:
            gaze_score = 0.35
        else:
            rhythm = min(1.0, std_vel / 0.05) * 0.5 + min(1.0, mean_vel / 0.04) * 0.5
            gaze_score = 0.5 + rhythm * 0.45

    gaze_score = float(np.clip(gaze_score, 0.0, 1.0))
    return face_ratio, gaze_score


@router.post("/children/{child_id}/upload-video", response_model=MetricResponse)
async def upload_video(
    child_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_child_for_user(db, child_id, current_user)

    suffix = Path(file.filename or "video.mp4").suffix or ".mp4"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        face_ratio, gaze_score = analyze_video(tmp_path)
    finally:
        os.unlink(tmp_path)

    metric = (
        db.query(LongitudinalMetric)
        .filter(LongitudinalMetric.child_id == child_id)
        .order_by(LongitudinalMetric.week_number.desc())
        .first()
    )
    if not metric:
        raise HTTPException(
            status_code=400,
            detail="Log weekly assessment scores before uploading video",
        )

    metric.face_presence_ratio = face_ratio
    metric.gaze_pursuit_accuracy = gaze_score
    metric.weighted_index = (
        0.4 * metric.joint_attention_score
        + 0.3 * metric.name_response_score
        + 0.2 * gaze_score * 5
        + 0.1 * metric.play_variety_score
    )
    from app.routes import compute_z_score_and_alert

    z, alert = compute_z_score_and_alert(
        db, child_id, metric.weighted_index, metric.week_number
    )
    metric.z_score = z
    metric.alert_level = alert

    db.commit()
    db.refresh(metric)
    return metric
