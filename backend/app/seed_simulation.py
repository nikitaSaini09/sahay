import random
from datetime import date, datetime, timedelta

from app.auth import get_password_hash
from app.database import SessionLocal, engine, Base
from app.models import AIAgentReport, ChatMessage, Child, LongitudinalMetric, User
from app.routes import compute_weighted_index, compute_z_score_and_alert


def _add_metric(
    db,
    child_id: int,
    week: int,
    ja: int,
    nr: int,
    sr: int,
    pv: int,
    face: float,
    gaze: float,
):
    weighted = compute_weighted_index(ja, nr, sr, pv, gaze)
    z, alert = compute_z_score_and_alert(db, child_id, weighted, week)
    m = LongitudinalMetric(
        child_id=child_id,
        week_number=week,
        date_logged=datetime.utcnow() - timedelta(weeks=12 - week),
        joint_attention_score=ja,
        name_response_score=nr,
        social_referencing_score=sr,
        play_variety_score=pv,
        face_presence_ratio=face,
        gaze_pursuit_accuracy=gaze,
        weighted_index=weighted,
        z_score=z,
        alert_level=alert,
    )
    db.add(m)
    db.flush()


def run_seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        db.query(ChatMessage).delete()
        db.query(AIAgentReport).delete()
        db.query(LongitudinalMetric).delete()
        db.query(Child).delete()
        db.query(User).delete()
        db.commit()

        user = User(
            name="Demo Parent",
            email="demo@sahay.com",
            hashed_password=get_password_hash("demo123"),
        )
        db.add(user)
        db.flush()

        ayaan = Child(
            parent_id=user.id,
            name="Ayaan",
            date_of_birth=date(2023, 6, 15),
            profile_type="stable",
            initial_observations="Engaged, smiles during peek-a-boo, responds to name consistently.",
        )
        meera = Child(
            parent_id=user.id,
            name="Meera",
            date_of_birth=date(2023, 3, 20),
            profile_type="regression",
            initial_observations="Strong early social engagement, enjoyed parallel play.",
        )
        kabir = Child(
            parent_id=user.id,
            name="Kabir",
            date_of_birth=date(2023, 9, 1),
            profile_type="fluctuating",
            initial_observations="Variable attention; some days very social, others withdrawn.",
        )
        db.add_all([ayaan, meera, kabir])
        db.flush()

        for week in range(1, 13):
            ja = random.randint(4, 5)
            nr = random.randint(4, 5)
            sr = random.randint(4, 5)
            pv = random.randint(3, 5)
            face = random.uniform(0.85, 0.95)
            gaze = random.uniform(0.85, 0.95)
            _add_metric(db, ayaan.id, week, ja, nr, sr, pv, face, gaze)

        for week in range(1, 13):
            if week <= 4:
                ja, nr, sr, pv = 5, 5, 5, 4
                face, gaze = 0.92, 0.90
            else:
                decay = (week - 4) / 8
                ja = max(1, int(5 - decay * 4))
                nr = max(1, int(5 - decay * 4))
                sr = max(1, int(5 - decay * 4))
                pv = max(1, int(4 - decay * 3))
                face = max(0.20, 0.90 - decay * 0.70)
                gaze = max(0.20, 0.88 - decay * 0.68)
            _add_metric(db, meera.id, week, ja, nr, sr, pv, face, gaze)

        for week in range(1, 13):
            ja = random.randint(1, 5)
            nr = random.randint(1, 5)
            sr = random.randint(1, 5)
            pv = random.randint(1, 5)
            face = random.uniform(0.4, 0.95)
            gaze = random.uniform(0.3, 0.95)
            _add_metric(db, kabir.id, week, ja, nr, sr, pv, face, gaze)

        db.commit()
        print("Seed complete: demo@sahay.com / demo123 with Ayaan, Meera, Kabir (12 weeks each)")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
