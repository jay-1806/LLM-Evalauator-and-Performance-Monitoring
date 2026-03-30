from sqlmodel import SQLModel, Field
from typing import Optional, Dict
from sqlalchemy import Column, JSON
from datetime import datetime, timezone

class TestCase(SQLModel, table=True):
    __tablename__ = "test_cases"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    description: Optional[str] = None
    input_data: Dict = Field(default={}, sa_column=Column(JSON))
    expected_output: Dict = Field(default={}, sa_column=Column(JSON))
    tags: str = Field(default="")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PromptVersion(SQLModel, table=True):
    __tablename__ = "prompt_versions"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    template: str
    version_tag: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ExperimentRun(SQLModel, table=True):
    __tablename__ = "experiment_runs"
    model_config = {"protected_namespaces": ()}
    
    id: Optional[int] = Field(default=None, primary_key=True)
    prompt_version_id: int = Field(foreign_key="prompt_versions.id")
    model_name: str
    status: str = Field(default="pending") # pending, completed, failed
    pass_rate: Optional[float] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RunResult(SQLModel, table=True):
    __tablename__ = "run_results"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    experiment_id: int = Field(foreign_key="experiment_runs.id")
    test_case_id: int = Field(foreign_key="test_cases.id")
    
    raw_output: str
    parsed_output: Optional[Dict] = Field(default={}, sa_column=Column(JSON))
    passed: bool = Field(default=False)
    failure_reason: Optional[str] = None
    
    # Metrics
    latency_ms: int
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    estimated_cost: float
