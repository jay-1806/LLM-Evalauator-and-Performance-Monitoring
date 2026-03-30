from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

# Import models to ensure they are registered with SQLModel before init_db
from app.db import models

from app.db.database import init_db
from app.api import test_cases, prompts, experiments, regression

app = FastAPI(
    title="LLM Release Guard MVP",
    description="Evaluation and monitoring platform for LLM powered applications.",
    version="0.1.0",
)

app.include_router(test_cases.router, prefix="/api/test-cases", tags=["Test Cases"])
app.include_router(prompts.router, prefix="/api/prompts", tags=["Prompts"])
app.include_router(experiments.router, prefix="/api/experiments", tags=["Experiments"])
app.include_router(regression.router, prefix="/api/regression", tags=["Regression Analysis"])

@app.on_event("startup")
def on_startup():
    init_db()

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# OpenTelemetry Instrumentation (Basic setup)
FastAPIInstrumentor.instrument_app(app)

@app.get("/health")
async def health_check():
    return {"status": "ok", "message": "LLM Release Guard is running!"}
