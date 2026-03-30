import os
import json
import time
from typing import Dict, Any, Tuple
from openai import AsyncOpenAI
from dotenv import load_dotenv

load_dotenv()

# Using GROQ with the standard OpenAI python client
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
client = AsyncOpenAI(
    api_key=GROQ_API_KEY, 
    base_url="https://api.groq.com/openai/v1"
)

async def generate_completion(
    model_name: str, 
    system_prompt: str, 
    user_input: str
) -> Tuple[Dict[str, Any], Dict[str, int], int]:
    """
    Calls the LLM enforcing a JSON structure. 
    Returns: (parsed_json_output, token_usage_dict, latency_in_ms)
    """
    start_time = time.time()
    
    try:
        response = await client.chat.completions.create(
            model=model_name,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Return a JSON format based on this input:\n{user_input}"}
            ]
        )
        latency_ms = int((time.time() - start_time) * 1000)
        
        # Extract metadata
        content = response.choices[0].message.content
        parsed_output = json.loads(content)
        
        usage = response.usage
        tokens = {
            "prompt_tokens": usage.prompt_tokens if usage else 0,
            "completion_tokens": usage.completion_tokens if usage else 0,
            "total_tokens": usage.total_tokens if usage else 0,
        }
        
        return parsed_output, tokens, latency_ms
        
    except Exception as e:
        latency_ms = int((time.time() - start_time) * 1000)
        return {"error": str(e)}, {"prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0}, latency_ms
