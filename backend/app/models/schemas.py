from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ── Auth ───────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime
    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# ── Debates ────────────────────────────────────────────────────────────────
class DebateCreate(BaseModel):
    topic: str
    category: str = "general"       # general / knowledge / political
    duration_mins: int = 15
    who_starts: str = "user"        # user / ai

class DebateOut(BaseModel):
    id: int
    topic: str
    category: str
    duration_mins: int
    who_starts: str
    status: str
    created_at: datetime
    ended_at: Optional[datetime] = None
    class Config:
        from_attributes = True


# ── Messages ───────────────────────────────────────────────────────────────
class MessageCreate(BaseModel):
    content: str

class MessageOut(BaseModel):
    id: int
    debate_id: int
    sender: str
    content: str
    created_at: datetime
    class Config:
        from_attributes = True

class AIResponseOut(BaseModel):
    user_message: MessageOut
    ai_message:   MessageOut


# ── Results ────────────────────────────────────────────────────────────────
class ResultOut(BaseModel):
    id: int
    debate_id: int
    summary: Optional[str] = None
    argument_analysis: Optional[str] = None
    user_score: Optional[float] = None
    ai_score: Optional[float] = None
    feedback: Optional[str] = None
    winner: Optional[str] = None
    created_at: datetime
    class Config:
        from_attributes = True


# ── Full debate with messages + result ────────────────────────────────────
class DebateDetail(DebateOut):
    messages: List[MessageOut] = []
    result:   Optional[ResultOut] = None
    class Config:
        from_attributes = True


# ── Speech ────────────────────────────────────────────────────────────────
class TranscribeResponse(BaseModel):
    text: str

