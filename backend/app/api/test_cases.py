from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.db.database import get_session
from app.db.models import TestCase

router = APIRouter()

@router.post("/", response_model=TestCase)
def create_test_case(test_case: TestCase, session: Session = Depends(get_session)):
    session.add(test_case)
    session.commit()
    session.refresh(test_case)
    return test_case

@router.get("/", response_model=List[TestCase])
def list_test_cases(session: Session = Depends(get_session)):
    return session.exec(select(TestCase)).all()

@router.get("/{test_case_id}", response_model=TestCase)
def get_test_case(test_case_id: int, session: Session = Depends(get_session)):
    test_case = session.get(TestCase, test_case_id)
    if not test_case:
        raise HTTPException(status_code=404, detail="Test case not found")
    return test_case
