from pathlib import Path
from typing import Iterable

from listech_ocr.recognizers.base import RecognitionResult
from listech_ocr.recognizers.pix2tex_adapter import Pix2TexFormulaRecognizer


SUPPORTED_IMAGE_SUFFIXES = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}


def iter_image_files(input_dir: str | Path) -> Iterable[Path]:
    input_path = Path(input_dir)

    if not input_path.exists():
        raise FileNotFoundError(f"Input directory not found: {input_path}")

    if not input_path.is_dir():
        raise ValueError(f"Input path is not a directory: {input_path}")

    for path in sorted(input_path.rglob("*")):
        if path.is_file() and path.suffix.lower() in SUPPORTED_IMAGE_SUFFIXES:
            yield path


def recognize_directory(input_dir: str | Path) -> list[RecognitionResult]:
    recognizer = Pix2TexFormulaRecognizer()
    results: list[RecognitionResult] = []

    for image_path in iter_image_files(input_dir):
        try:
            result = recognizer.recognize_file(image_path)
            results.append(result)
        except Exception as exc:
            results.append(
                RecognitionResult(
                    source=str(image_path),
                    engine="pix2tex",
                    latex="",
                    warnings=[f"Recognition failed: {type(exc).__name__}: {exc}"],
                    meta={},
                )
            )

    return results