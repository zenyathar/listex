from pathlib import Path

from PIL import Image, UnidentifiedImageError
from pix2tex.cli import LatexOCR

from .base import RecognitionResult


class Pix2TexFormulaRecognizer:
    """
    Адаптер вокруг pix2tex.

    Важно:
    - модель грузим лениво;
    - не создаём LatexOCR() на каждый запрос;
    - наружу отдаём наш общий RecognitionResult.
    """

    def __init__(self) -> None:
        self._model: LatexOCR | None = None

    @property
    def model(self) -> LatexOCR:
        if self._model is None:
            self._model = LatexOCR()
        return self._model

    def recognize_file(self, image_path: str | Path) -> RecognitionResult:
        path = Path(image_path)

        if not path.exists():
            raise FileNotFoundError(f"Image file not found: {path}")

        if not path.is_file():
            raise ValueError(f"Path is not a file: {path}")

        try:
            with Image.open(path) as img:
                img.load()
                return self.recognize_image(img, source=str(path))
        except UnidentifiedImageError as exc:
            raise ValueError(f"Cannot read image file: {path}") from exc

    def recognize_image(
        self,
        image: Image.Image,
        source: str = "<memory>",
    ) -> RecognitionResult:
        warnings: list[str] = []

        if image.mode not in {"RGB", "L"}:
            image = image.convert("RGB")

        latex = self.model(image).strip()

        if not latex:
            warnings.append("pix2tex returned empty latex string")

        return RecognitionResult(
            source=source,
            engine="pix2tex",
            latex=latex,
            warnings=warnings,
            meta={
                "image_size": image.size,
                "image_mode": image.mode,
            },
        )