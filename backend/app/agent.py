import os
from datetime import datetime
from typing import List, Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import AIAgentReport, ChatMessage, Child, LongitudinalMetric, User
from app.routes import get_child_for_user
from app.schemas import ChatMessageResponse, ChatRequest, ChatResponse, ReportResponse

router = APIRouter(prefix="/api", tags=["agent"])

GEMINI_URL = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "gemini-2.5-flash:generateContent"
)

SYSTEM_INSTRUCTION = """You are SAHAY, a warm developmental support assistant for parents of toddlers aged 12-36 months.
Never diagnose or label conditions. Never use terms like Autism, ASD, Disorder, or disability labels.
Be supportive, practical, and evidence-informed. Keep responses to 2-4 short paragraphs.
Focus on play-based engagement, observation, and when to discuss patterns with a pediatrician."""


def _fallback_response(child: Child, metric: Optional[LongitudinalMetric]) -> str:
    name = child.name
    if metric:
        return (
            f"Thank you for checking in about {name}. Based on your recent logs, "
            f"overall progress is tracking at a weighted composite of {metric.weighted_index:.1f} "
            f"with status \"{metric.alert_level}\". "
            f"Continue playful joint activities—shared book reading, turn-taking games, and "
            f"responding warmly when {name} seeks your gaze. "
            f"If you notice persistent changes in social engagement, bring your SAHAY trajectory "
            f"chart to your next pediatric visit for collaborative review."
        )
    return (
        f"Thank you for reaching out about {name}. "
        f"I am temporarily unable to reach our language model, but I am here to support you. "
        f"Try logging this week's assessment and uploading a short play video when you can. "
        f"Share any concerns with your pediatrician using your SAHAY progress report."
    )


async def call_gemini(prompt: str) -> Optional[str]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key.startswith("your_"):
        return None

    payload = {
        "systemInstruction": {"parts": [{"text": SYSTEM_INSTRUCTION}]},
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.8,
            "maxOutputTokens": 2048,
            "thinkingConfig": {"thinkingBudget": 0},
        },
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(
                f"{GEMINI_URL}?key={api_key}",
                json=payload,
            )
            if resp.status_code == 429:
                return None
            resp.raise_for_status()
            data = resp.json()
            candidates = data.get("candidates", [])
            if not candidates:
                return None
            parts = candidates[0].get("content", {}).get("parts", [])
            texts = [p.get("text", "") for p in parts if "text" in p]
            return "\n".join(texts).strip() or None
    except Exception:
        return None


def build_child_context(child: Child, metric: Optional[LongitudinalMetric]) -> str:
    lines = [
        f"Child name: {child.name}",
        f"Date of birth: {child.date_of_birth}",
        f"Baseline observations: {child.initial_observations or 'None provided'}",
    ]
    if metric:
        lines.extend([
            f"Latest week: {metric.week_number}",
            f"Joint attention (1-5): {metric.joint_attention_score}",
            f"Name response (1-5): {metric.name_response_score}",
            f"Social referencing (1-5): {metric.social_referencing_score}",
            f"Play variety (1-5): {metric.play_variety_score}",
            f"Face presence ratio: {metric.face_presence_ratio:.2f}",
            f"Gaze pursuit accuracy: {metric.gaze_pursuit_accuracy:.2f}",
            f"Alert level: {metric.alert_level}",
        ])
    return "\n".join(lines)


def generate_local_report(child: Child, metric: LongitudinalMetric, all_metrics: List[LongitudinalMetric]) -> str:
    weeks = sorted(all_metrics, key=lambda m: m.week_number)
    trend = "stable"
    if len(weeks) >= 2:
        recent = [m.weighted_index for m in weeks[-3:]]
        if recent[-1] > recent[0] + 0.3:
            trend = "improving"
        elif recent[-1] < recent[0] - 0.3:
            trend = "declining"

    domains = {
        "Gaze Modulation / Joint Attention": metric.joint_attention_score,
        "Auditory Orienting / Name Response": metric.name_response_score,
        "Social Referencing / Shared Joy": metric.social_referencing_score,
        "Imitative / Functional Play": metric.play_variety_score,
    }
    weakest = min(domains, key=domains.get)
    z_text = f"{metric.z_score:.2f}" if metric.z_score is not None else "N/A (baseline establishing)"

    observation = (
        f"[DEVELOPMENTAL OBSERVATION SUMMARY]\n"
        f"{child.name} (Week {metric.week_number}) shows a composite weighted index of "
        f"{metric.weighted_index:.2f} with alert status \"{metric.alert_level}\". "
        f"Computer vision metrics: face presence {metric.face_presence_ratio*100:.0f}%, "
        f"gaze pursuit {metric.gaze_pursuit_accuracy*100:.0f}%. "
        f"Longitudinal trend over available weeks appears {trend}. "
        f"The domain with relatively lower parent-reported engagement this week is {weakest} "
        f"(score {domains[weakest]}/5).\n\n"
        f"[SUPPORTIVE HOME ENGAGEMENT STIMULUS]\n"
        f"Practice brief triadic games: hold a toy at eye level, look at the toy, then back at "
        f"{child.name} with animated expression. Use {child.name}'s name before requests. "
        f"Model simple functional play (feeding doll, rolling car) and pause for imitation. "
        f"Keep sessions short (5-10 minutes), daily, and celebratory.\n\n"
        f"[PEDIATRIC CONSULTATION NOTE]\n"
        f"METHODOLOGY: SAHAY combines weekly parent Likert ratings (1-5) across four behavioral "
        f"domains with optional play-video CV (Haar face detection, pupil-based gaze variance). "
        f"Weighted index = 0.4*joint attention + 0.3*name response + 0.2*gaze pursuit (scaled) + "
        f"0.1*play variety. Z-scores computed vs child-specific Weeks 1-4 baseline.\n\n"
        f"CURRENT WEEK RESULTS (Week {metric.week_number}):\n"
        f"- Joint Attention: {metric.joint_attention_score}/5\n"
        f"- Name Response: {metric.name_response_score}/5\n"
        f"- Social Referencing: {metric.social_referencing_score}/5\n"
        f"- Play Variety: {metric.play_variety_score}/5\n"
        f"- Composite weighted index: {metric.weighted_index:.2f}\n"
        f"- Z-score: {z_text}\n"
        f"- CV face presence: {metric.face_presence_ratio*100:.1f}%\n"
        f"- CV gaze pursuit: {metric.gaze_pursuit_accuracy*100:.1f}%\n"
        f"- Status: {metric.alert_level}\n\n"
        f"CLINICAL INTERPRETATION: Trend is {trend}. Area of relative concern: {weakest}. "
        f"Interpret z-score with caution during baseline weeks.\n\n"
        f"RECOMMENDED CLINICAL ACTION: If pattern persists or parent concern is high, consider "
        f"standardized screens (M-CHAT-R/F for social communication, ASQ-3 for broad development) "
        f"and referral per local guidelines. This tool does not replace clinical judgment.\n\n"
        f"DATA LIMITATIONS: Parent-reported scores, home lighting/video quality, single-camera CV "
        f"without clinical eye-tracking. Not diagnostic."
    )
    return observation


@router.post("/chat", response_model=ChatResponse)
async def chat(
    body: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    child = get_child_for_user(db, body.child_id, current_user)
    latest = (
        db.query(LongitudinalMetric)
        .filter(LongitudinalMetric.child_id == child.id)
        .order_by(LongitudinalMetric.week_number.desc())
        .first()
    )

    user_msg = ChatMessage(
        user_id=current_user.id,
        child_id=child.id,
        role="user",
        text=body.message,
    )
    db.add(user_msg)

    context = build_child_context(child, latest)
    prompt = f"Child context:\n{context}\n\nParent message:\n{body.message}"

    ai_text = await call_gemini(prompt)
    if not ai_text:
        ai_text = _fallback_response(child, latest)

    ai_msg = ChatMessage(
        user_id=current_user.id,
        child_id=child.id,
        role="ai",
        text=ai_text,
    )
    db.add(ai_msg)
    db.commit()

    return ChatResponse(response=ai_text)


@router.get("/chat/{child_id}/history", response_model=List[ChatMessageResponse])
def chat_history(
    child_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_child_for_user(db, child_id, current_user)
    messages = (
        db.query(ChatMessage)
        .filter(
            ChatMessage.child_id == child_id,
            ChatMessage.user_id == current_user.id,
        )
        .order_by(ChatMessage.created_at)
        .all()
    )
    return messages


@router.post(
    "/children/{child_id}/weeks/{week}/generate-report",
    response_model=ReportResponse,
)
def generate_report(
    child_id: int,
    week: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    child = get_child_for_user(db, child_id, current_user)
    metric = (
        db.query(LongitudinalMetric)
        .filter(
            LongitudinalMetric.child_id == child_id,
            LongitudinalMetric.week_number == week,
        )
        .first()
    )
    if not metric:
        raise HTTPException(status_code=404, detail="No metrics for this week")

    all_metrics = (
        db.query(LongitudinalMetric)
        .filter(LongitudinalMetric.child_id == child_id)
        .order_by(LongitudinalMetric.week_number)
        .all()
    )
    summary = generate_local_report(child, metric, all_metrics)

    report = AIAgentReport(
        child_id=child_id,
        week_number=week,
        generated_at=datetime.utcnow(),
        summary_text=summary,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report
