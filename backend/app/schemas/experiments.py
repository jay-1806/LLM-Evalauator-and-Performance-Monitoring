from typing import List, Optional
from pydantic import BaseModel

class ExperimentRunCreate(BaseModel):
    prompt_version_id: int
    model_name: str = "llama3-8b-8192" # Groq fast default model
    test_case_tags: Optional[str] = None # Empty means run against ALL test cases

class RunStatusResponse(BaseModel):
    experiment_id: int
    status: str
    message: str
