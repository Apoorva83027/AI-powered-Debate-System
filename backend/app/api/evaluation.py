from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import Debate, Result, User
from app.models.schemas import ResultOut
from app.services.auth_service import get_current_user
from app.services.ai_service import evaluate_debate, summarize_debate
from datetime import datetime

router = APIRouter()


@router.post("/{debate_id}", response_model=ResultOut)
async def run_evaluation(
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

    # Return existing result if already evaluated
    if debate.result:
        return debate.result

    if not debate.messages:
        raise HTTPException(status_code=400, detail="No messages to evaluate")

    messages = [{"sender": m.sender, "content": m.content} for m in debate.messages]

    # Run AI evaluation + summarization in parallel
    import asyncio
    eval_data, summary = await asyncio.gather(
        evaluate_debate(debate.topic, debate.category, messages),
        summarize_debate(debate.topic, messages),
    )

    result = Result(
        debate_id=debate_id,
        summary=summary,
        argument_analysis=eval_data.get("argument_analysis"),
        user_score=eval_data.get("user_score"),
        ai_score=eval_data.get("ai_score"),
        winner=eval_data.get("winner"),
        feedback=eval_data.get("feedback"),
    )
    db.add(result)

    # Mark debate complete
    debate.status   = "completed"
    debate.ended_at = datetime.utcnow()
    db.commit()
    db.refresh(result)
    return result


@router.get("/{debate_id}", response_model=ResultOut)
def get_result(
    debate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debate = db.query(Debate).filter(
        Debate.id == debate_id,
        Debate.user_id == current_user.id,
    ).first()
    if not debate or not debate.result:
        raise HTTPException(status_code=404, detail="Result not found")
    return debate.result
