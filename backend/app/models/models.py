from sqlalchemy import (
    Column, Integer, String, Text, Float, DateTime,
    ForeignKey, Boolean
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    id               = Column(Integer, primary_key=True, index=True)
    username         = Column(String(50),  unique=True, nullable=False, index=True)
    email            = Column(String(120), unique=True, nullable=False, index=True)
    hashed_password  = Column(String(255), nullable=False)
    created_at       = Column(DateTime(timezone=True), server_default=func.now())
    is_active        = Column(Boolean, default=True)

    debates = relationship("Debate", back_populates="user", cascade="all, delete-orphan")


class Debate(Base):
    __tablename__ = "debates"

    id            = Column(Integer, primary_key=True, index=True)
    user_id       = Column(Integer, ForeignKey("users.id"), nullable=False)
    topic         = Column(String(500), nullable=False)
    category      = Column(String(20),  default="general")   # general/knowledge/political
    duration_mins = Column(Integer,     default=15)
    who_starts    = Column(String(10),  default="user")       # user / ai
    status        = Column(String(20),  default="active")     # active / completed
    created_at    = Column(DateTime(timezone=True), server_default=func.now())
    ended_at      = Column(DateTime(timezone=True), nullable=True)

    user     = relationship("User",    back_populates="debates")
    messages = relationship("Message", back_populates="debate",
                            cascade="all, delete-orphan",
                            order_by="Message.created_at")
    result   = relationship("Result",  back_populates="debate",
                            uselist=False, cascade="all, delete-orphan")


class Message(Base):
    __tablename__ = "messages"

    id         = Column(Integer, primary_key=True, index=True)
    debate_id  = Column(Integer, ForeignKey("debates.id"), nullable=False)
    sender     = Column(String(10), nullable=False)   # user / ai
    content    = Column(Text,       nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    debate = relationship("Debate", back_populates="messages")


class Result(Base):
    __tablename__ = "results"

    id                 = Column(Integer, primary_key=True, index=True)
    debate_id          = Column(Integer, ForeignKey("debates.id"), nullable=False, unique=True)
    summary            = Column(Text,    nullable=True)
    argument_analysis  = Column(Text,    nullable=True)
    user_score         = Column(Float,   nullable=True)
    ai_score           = Column(Float,   nullable=True)
    feedback           = Column(Text,    nullable=True)
    winner             = Column(String(10), nullable=True)   # user / ai / tie
    created_at         = Column(DateTime(timezone=True), server_default=func.now())

    debate = relationship("Debate", back_populates="result")

