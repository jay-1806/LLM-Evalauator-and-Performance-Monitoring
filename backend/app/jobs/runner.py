import json
import asyncio
from sqlmodel import Session, select
from app.db.database import engine
from app.db.models import ExperimentRun, RunResult, TestCase, PromptVersion
from app.services.llm_client import generate_completion
from app.services.evaluator import evaluate_output

async def process_experiment(experiment_id: int):
    """
    Background job that iterates through Test Cases, calls the model,
    evaluates responses, and saves to RunResult.
    """
    with Session(engine) as session:
        # Load the run and prompt
        run = session.get(ExperimentRun, experiment_id)
        if not run:
            return
            
        run.status = "in-progress"
        session.commit()
        
        prompt = session.get(PromptVersion, run.prompt_version_id)
        
        # Load all test cases (for MVP, we just grab everything, 
        # or we could filter by tags if needed later)
        test_cases = session.exec(select(TestCase)).all()
        
        if not test_cases:
            run.status = "completed"
            run.pass_rate = 0.0
            session.commit()
            return
            
        results = []
        pass_count = 0
        
        for tc in test_cases:
            # 1. Prepare input
            user_input_str = json.dumps(tc.input_data)
            
            # 2. Call LLM (using Groq)
            parsed_output, tokens, latency = await generate_completion(
                model_name=run.model_name,
                system_prompt=prompt.template,
                user_input=user_input_str
            )
            
            # 3. Evaluate Output
            passed, failure_reason = await evaluate_output(
                input_data=tc.input_data,
                expected_output=tc.expected_output,
                parsed_output=parsed_output
            )
            
            if passed:
                pass_count += 1
                
            # Groq token limits are generous, but we do standard cost calculation here if needed
            # For this MVP, we will pretend Groq is $0 effectively, or do simple math
            estimated_cost = (tokens["total_tokens"] / 1000) * 0.0001
            
            # 4. Save to Database
            result_record = RunResult(
                experiment_id=run.id,
                test_case_id=tc.id,
                raw_output=json.dumps(parsed_output),
                parsed_output=parsed_output,
                passed=passed,
                failure_reason=failure_reason,
                latency_ms=latency,
                prompt_tokens=tokens["prompt_tokens"],
                completion_tokens=tokens["completion_tokens"],
                total_tokens=tokens["total_tokens"],
                estimated_cost=estimated_cost
            )
            session.add(result_record)
        
        # Conclude the run
        run.pass_rate = (pass_count / len(test_cases)) * 100
        run.status = "completed"
        session.commit()
