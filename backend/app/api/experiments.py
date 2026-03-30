from typing import List
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlmodel import Session, select
from app.db.database import get_session
from app.db.models import ExperimentRun, RunResult, PromptVersion
from app.schemas.experiments import ExperimentRunCreate, RunStatusResponse
from app.jobs.runner import process_experiment

router = APIRouter()

@router.post("/", response_model=RunStatusResponse)
def trigger_experiment(
    req: ExperimentRunCreate, 
    background_tasks: BackgroundTasks, 
    session: Session = Depends(get_session)
):
    # Validate prompt exists
    prompt = session.get(PromptVersion, req.prompt_version_id)
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt version not found.")

    # Create run record
    run = ExperimentRun(
        prompt_version_id=req.prompt_version_id,
        model_name=req.model_name,
        status="pending"
    )
    session.add(run)
    session.commit()
    session.refresh(run)

    # Dispatch to background job so we don't block the API!
    background_tasks.add_task(process_experiment, run.id)

    return {"experiment_id": run.id, "status": run.status, "message": "Experiment started in background"}

@router.get("/", response_model=List[ExperimentRun])
def list_experiments(session: Session = Depends(get_session)):
    return session.exec(select(ExperimentRun).order_by(ExperimentRun.created_at.desc())).all()

@router.get("/{experiment_id}", response_model=ExperimentRun)
def get_experiment_status(experiment_id: int, session: Session = Depends(get_session)):
    run = session.get(ExperimentRun, experiment_id)
    if not run:
        raise HTTPException(status_code=404, detail="Experiment not found")
    return run

@router.get("/{experiment_id}/results", response_model=List[RunResult])
def get_experiment_results(experiment_id: int, session: Session = Depends(get_session)):
    results = session.exec(select(RunResult).where(RunResult.experiment_id == experiment_id)).all()
    return results
