from typing import Dict, Any, Tuple

def validate_schema(output: Dict[str, Any], expected_schema: Dict[str, Any]) -> Tuple[bool, str]:
    """
    Very basic schema validator. 
    In production, you'd use Pydantic models directly here.
    For this MVP, we check if all keys in the expected_schema are present in the output.
    """
    if "error" in output:
        return False, f"LLM Generation Error: {output['error']}"

    missing_keys = []
    for key in expected_schema.keys():
        if key not in output:
            missing_keys.append(key)
            
    if missing_keys:
        return False, f"Schema failure: Missing keys: {', '.join(missing_keys)}"
        
    return True, ""


async def detect_hallucination(
    input_data: Dict[str, Any], 
    parsed_output: Dict[str, Any]
) -> Tuple[bool, str]:
    """
    Rule-based + lightweight LLM judge hallucination detection.
    For this MVP demo:
    1. If the sentiment output is not in ['positive', 'neutral', 'negative'], fail it.
    2. If confidence is > 1.0 or < 0.0, fail it.
    (You could add a second LLM 'judge' call here to read the ticket + reply to check for fake URLs/phone numbers)
    """
    
    # Example rule-based checks based on the Ticket Support Demo
    if "sentiment" in parsed_output:
        valid_sentiments = ["positive", "neutral", "negative"]
        if parsed_output["sentiment"].lower() not in valid_sentiments:
            return False, f"Hallucination/Invalid Label: sentiment '{parsed_output['sentiment']}' not allowed."
            
    if "confidence" in parsed_output:
        try:
            conf = float(parsed_output["confidence"])
            if conf < 0.0 or conf > 1.0:
                return False, f"Hallucination/Invalid Label: confidence '{conf}' must be between 0 and 1."
        except ValueError:
            pass # it wasn't a float, schema validation might catch this later
            
    # For a full implementation, you would call `generate_completion` here with a prompt:
    # "You are a judge. Does this suggested_reply contain fake links not present in the input ticket?"
            
    return True, ""

async def evaluate_output(
    input_data: Dict[str, Any],
    expected_output: Dict[str, Any],
    parsed_output: Dict[str, Any]
) -> Tuple[bool, str]:
    """
    Runs all checks on a single output and returns Passed (True/False) and a Reason if failed.
    """
    # 1. Schema Check
    schema_passed, schema_reason = validate_schema(parsed_output, expected_output)
    if not schema_passed:
        return False, schema_reason
        
    # 2. Hallucination Check
    halluc_passed, halluc_reason = await detect_hallucination(input_data, parsed_output)
    if not halluc_passed:
        return False, halluc_reason
        
    return True, "Passed"
