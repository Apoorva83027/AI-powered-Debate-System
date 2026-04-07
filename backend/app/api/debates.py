from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app.db.database import get_db
from app.models.models import Debate, User
from app.models.schemas import DebateCreate, DebateOut, DebateDetail
from app.services.auth_service import get_current_user

router = APIRouter()


@router.post("/", response_model=DebateOut, status_code=201)
def create_debate(
    body: DebateCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debate = Debate(
        user_id=current_user.id,
        topic=body.topic,
        category=body.category,
        duration_mins=body.duration_mins,
        who_starts=body.who_starts,
        status="active",
    )
    db.add(debate)
    db.commit()
    db.refresh(debate)
    return debate


@router.get("/", response_model=List[DebateOut])
def list_debates(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Debate)
        .filter(Debate.user_id == current_user.id)
        .order_by(Debate.created_at.desc())
        .all()
    )


@router.get("/{debate_id}", response_model=DebateDetail)
def get_debate(
    debate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debate = db.query(Debate).filter(
        Debate.id == debate_id,
        Debate.user_id == current_user.id,
    ).first()
    if not debate:
        raise HTTPException(status_code=404, detail="Debate not found")
    return debate


@router.patch("/{debate_id}/end", response_model=DebateOut)
def end_debate(
    debate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debate = db.query(Debate).filter(
        Debate.id == debate_id,
        Debate.user_id == current_user.id,
    ).first()
    if not debate:
        raise HTTPException(status_code=404, detail="Debate not found")
    debate.status   = "completed"
    debate.ended_at = datetime.utcnow()
    db.commit()
    db.refresh(debate)
    return debate
