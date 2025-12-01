from fastapi import APIRouter
from app.schemas import AutocompleteRequest, AutocompleteResponse

router = APIRouter(prefix="/autocomplete")

@router.post("", response_model=AutocompleteResponse)
async def autocomplete(payload: AutocompleteRequest):
    # Simple rule-based mock: if inside a python file and word before cursor is "def" suggest a function template
    code = payload.code
    pos = max(0, min(len(code), payload.cursorPosition))
    before = code[:pos].rstrip()
    if before.endswith("def"):
        suggestion = " def name(args):\n    \"\"\"docstring\"\"\"\n    pass"
    elif "import" in code and payload.language == "python":
        suggestion = "# You already have imports. Maybe add usage examples"
    else:
        suggestion = "# suggestion: try printing variables or writing a function"
    return {"suggestion": suggestion}
