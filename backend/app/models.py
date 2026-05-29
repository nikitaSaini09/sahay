from datetime import date, datetime

from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)

    children = relationship("Child", back_populates="parent", cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessage", back_populates="user", cascade="all, delete-orphan")


class Child(Base):
    __tablename__ = "children"

    id = Column(Integer, primary_key=True, index=True)
    parent_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    date_of_birth = Column(Date, nullable=False)
    profile_type = Column(String, default="stable")
    initial_observations = Column(Text, nullable=True)

    parent = relationship("User", back_populates="children")
    metrics = relationship("LongitudinalMetric", back_populates="child", cascade="all, delete-orphan")
    reports = relationship("AIAgentReport", back_populates="child", cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessage", back_populates="child", cascade="all, delete-orphan")


class LongitudinalMetric(Base):
    __tablename__ = "longitudinal_metrics"

    id = Column(Integer, primary_key=True, index=True)
    child_id = Column(Integer, ForeignKey("children.id"), nullable=False)
    week_number = Column(Integer, nullable=False)
    date_logged = Column(DateTime, default=datetime.utcnow)

    joint_attention_score = Column(Integer, nullable=False)
    name_response_score = Column(Integer, nullable=False)
    social_referencing_score = Column(Integer, nullable=False)
    play_variety_score = Column(Integer, nullable=False)

    face_presence_ratio = Column(Float, default=0.0)
    gaze_pursuit_accuracy = Column(Float, default=0.0)

    weighted_index = Column(Float, nullable=False)
    z_score = Column(Float, nullable=True)
    alert_level = Column(String, nullable=False)

    child = relationship("Child", back_populates="metrics")


class AIAgentReport(Base):
    __tablename__ = "ai_agent_reports"

    id = Column(Integer, primary_key=True, index=True)
    child_id = Column(Integer, ForeignKey("children.id"), nullable=False)
    week_number = Column(Integer, nullable=False)
    generated_at = Column(DateTime, default=datetime.utcnow)
    summary_text = Column(Text, nullable=False)

    child = relationship("Child", back_populates="reports")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    child_id = Column(Integer, ForeignKey("children.id"), nullable=False)
    role = Column(String, nullable=False)
    text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="chat_messages")
    child = relationship("Child", back_populates="chat_messages")
