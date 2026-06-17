import json
from dataclasses import asdict
from pathlib import Path

import typer

from listech_ocr.pipeline.batch import recognize_directory
from listech_ocr.recognizers.pix2tex_adapter import Pix2TexFormulaRecognizer

app = typer.Typer()


@app.command()
def recognize(
    image_path: Path = typer.Argument(..., help="Path to formula image"),
    json_output: bool = typer.Option(False, "--json", help="Print JSON output"),
) -> None:
    recognizer = Pix2TexFormulaRecognizer()
    result = recognizer.recognize_file(image_path)

    if json_output:
        print(json.dumps(asdict(result), ensure_ascii=False, indent=2))
    else:
        print(result.latex)


@app.command()
def recognize_dir(
    input_dir: Path = typer.Argument(..., help="Directory with formula images"),
    output_jsonl: Path | None = typer.Option(None, "--output", "-o"),
) -> None:
    results = recognize_directory(input_dir)

    if output_jsonl is None:
        for result in results:
            print(f"\n# {result.source}")
            if result.warnings:
                print(f"warnings: {result.warnings}")
            print(result.latex)
        return

    with output_jsonl.open("w", encoding="utf-8") as f:
        for result in results:
            f.write(json.dumps(asdict(result), ensure_ascii=False) + "\n")

    print(f"Saved {len(results)} results to {output_jsonl}")


if __name__ == "__main__":
    app()