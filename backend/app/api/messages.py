from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import Debate, Message, User
from app.models.schemas import MessageCreate, MessageOut, AIResponseOut, TranscribeResponse
from app.services.auth_service import get_current_user
from app.services.ai_service import generate_debate_response, transcribe_audio
import asyncio

router = APIRouter()


def _debate_history(debate: Debate):
    return [{"sender": m.sender, "content": m.content} for m in debate.messages]


@router.post("/{debate_id}/send", response_model=AIResponseOut)
async def send_message(
    debate_id: int,
    body: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debate = db.query(Debate).filter(
        Debate.id == debate_id,
        Debate.user_id == current_user.id,
        Debate.status == "active",
    ).first()
    if not debate:
        raise HTTPException(status_code=404, detail="Active debate not found")

    # 1. Save user message
    user_msg = Message(debate_id=debate_id, sender="user", content=body.content)
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)

    # 2. Generate AI response
    history = _debate_history(debate)
    ai_text = await generate_debate_response(
        topic=debate.topic,
        category=debate.category,
        conversation_history=history,
        ai_position="against" if debate.who_starts == "user" else "for",
    )

    # 3. Save AI message
    ai_msg = Message(debate_id=debate_id, sender="ai", content=ai_text)
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)

    return {"user_message": user_msg, "ai_message": ai_msg}


@router.post("/{debate_id}/ai-open", response_model=MessageOut)
async def ai_opens_debate(
    debate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Used when AI starts the debate (who_starts = 'ai')."""
    debate = db.query(Debate).filter(
        Debate.id == debate_id,
        Debate.user_id == current_user.id,
        Debate.status == "active",
    ).first()
    if not debate:
        raise HTTPException(status_code=404, detail="Active debate not found")

    ai_text = await generate_debate_response(
        topic=debate.topic,
        category=debate.category,
        conversation_history=[],
        ai_position="for",
    )
    ai_msg = Message(debate_id=debate_id, sender="ai", content=ai_text)
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)
    return ai_msg


@router.post("/transcribe", response_model=TranscribeResponse)
async def transcribe(
    audio: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """Accept an audio file and return Whisper transcription."""
    audio_bytes = await audio.read()
    text = await transcribe_audio(audio_bytes, audio.content_type or "audio/webm")
    return {"text": text}
