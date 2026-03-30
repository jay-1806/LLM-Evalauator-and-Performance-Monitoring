from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.db.database import get_session
from app.db.models import ExperimentRun, RunResult
from pydantic import BaseModel

class RegressionReport(BaseModel):
    baseline_run_id: int
    new_run_id: int
    baseline_pass_rate: float
    new_pass_rate: float
    pass_rate_delta: float
    baseline_avg_latency: float
    new_avg_latency: float
    baseline_avg_cost: float
    new_avg_cost: float
    details: List[Dict[str, Any]]
    recommendation: str

router = APIRouter()

@router.get("/compare", response_model=RegressionReport)
def compare_runs(
    baseline_id: int, 
    new_id: int, 
    session: Session = Depends(get_session)
):
    base_run = session.get(ExperimentRun, baseline_id)
    new_run = session.get(ExperimentRun, new_id)
    
    if not base_run or not new_run:
        raise HTTPException(status_code=404, detail="One or both run IDs not found")
        
    if base_run.status != "completed" or new_run.status != "completed":
        raise HTTPException(status_code=400, detail="Both runs must be completed to compare")

    # Fetch results
    base_results = session.exec(select(RunResult).where(RunResult.experiment_id == baseline_id)).all()
    new_results = session.exec(select(RunResult).where(RunResult.experiment_id == new_id)).all()
    
    if not base_results or not new_results:
        raise HTTPException(status_code=400, detail="Runs have no results to compare")

    # Metrics computation
    base_pass_rate = base_run.pass_rate or 0.0
    new_pass_rate = new_run.pass_rate or 0.0
    
    base_avg_latency = sum(r.latency_ms for r in base_results) / len(base_results)
    new_avg_latency = sum(r.latency_ms for r in new_results) / len(new_results)
    
    base_avg_cost = sum(r.estimated_cost for r in base_results) / len(base_results)
    new_avg_cost = sum(r.estimated_cost for r in new_results) / len(new_results)
    
    # Detailed case-by-case comparison
    # We will map them by test_case_id to see exactly what broke
    base_map = {r.test_case_id: r for r in base_results}
    
    details = []
    regressions_count = 0
    
    for nr in new_results:
        br = base_map.get(nr.test_case_id)
        if not br:
            continue
            
        status = "same"
        if br.passed and not nr.passed:
            status = "regression"
            regressions_count += 1
        elif not br.passed and nr.passed:
            status = "improvement"
            
        details.append({
            "test_case_id": nr.test_case_id,
            "status": status,
            "baseline_passed": br.passed,
            "new_passed": nr.passed,
            "failure_reason": nr.failure_reason if not nr.passed else None
        })
        
    recommendation = "✅ SAFE TO RELEASE"
    if regressions_count > 0:
        recommendation = f"❌ DO NOT RELEASE. Detected {regressions_count} regressions."
    elif new_pass_rate < base_pass_rate:
        recommendation = "⚠️ WARNING: Overall pass rate dropped."
        
    return RegressionReport(
        baseline_run_id=baseline_id,
        new_run_id=new_id,
        baseline_pass_rate=base_pass_rate,
        new_pass_rate=new_pass_rate,
        pass_rate_delta=new_pass_rate - base_pass_rate,
        baseline_avg_latency=base_avg_latency,
        new_avg_latency=new_avg_latency,
        baseline_avg_cost=base_avg_cost,
        new_avg_cost=new_avg_cost,
        details=details,
        recommendation=recommendation
    )
