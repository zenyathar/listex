from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Protocol


@dataclass
class RecognitionResult:
    source: str
    engine: str
    latex: str
    warnings: list[str] = field(default_factory=list)
    meta: dict[str, Any] = field(default_factory=dict)


class FormulaRecognizer(Protocol):
    def recognize_file(self, image_path: str | Path) -> RecognitionResult:
        ...