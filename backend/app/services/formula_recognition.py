from io import BytesIO

from PIL import Image, UnidentifiedImageError

from listech_ocr.recognizers.pix2tex_adapter import Pix2TexFormulaRecognizer
from listech_ocr.recognizers.base import RecognitionResult


class FormulaRecognitionService:
    def __init__(self) -> None:
        self._recognizer = Pix2TexFormulaRecognizer()

    def recognize_image_bytes(
        self,
        image_bytes: bytes,
        source: str = "<upload>",
    ) -> RecognitionResult:
        try:
            image = Image.open(BytesIO(image_bytes))
            image.load()
        except UnidentifiedImageError as exc:
            raise ValueError("Uploaded file is not a valid image") from exc

        return self._recognizer.recognize_image(image, source=source)


formula_recognition_service = FormulaRecognitionService()