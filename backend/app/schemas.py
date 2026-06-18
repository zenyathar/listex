from pydantic import BaseModel


class FormulaRecognitionResponse(BaseModel):
    latex: str
    engine: str
    filename: str | None = None
    warnings: list[str] = []