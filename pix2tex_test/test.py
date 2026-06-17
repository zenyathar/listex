from pathlib import Path

from listech_ocr.recognizers.pix2tex_adapter import Pix2TexFormulaRecognizer


def test_pix2tex_smoke():
    image_path = Path("samples/1.jpg")

    recognizer = Pix2TexFormulaRecognizer()
    result = recognizer.recognize_file(image_path)

    assert result.engine == "pix2tex"
    assert isinstance(result.latex, str)
    assert result.latex.strip()