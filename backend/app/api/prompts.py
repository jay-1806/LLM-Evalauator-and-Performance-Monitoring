from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.db.database import get_session
from app.db.models import PromptVersion

router = APIRouter()

@router.post("/", response_model=PromptVersion)
def create_prompt_version(prompt: PromptVersion, session: Session = Depends(get_session)):
    session.add(prompt)
    session.commit()
    session.refresh(prompt)
    return prompt

@router.get("/", response_model=List[PromptVersion])
def list_prompt_versions(session: Session = Depends(get_session)):
    return session.exec(select(PromptVersion)).all()

@router.get("/{prompt_id}", response_model=PromptVersion)
def get_prompt_version(prompt_id: int, session: Session = Depends(get_session)):
    prompt = session.get(PromptVersion, prompt_id)
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt version not found")
    return prompt
