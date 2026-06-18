from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from backend.app.schemas import FormulaRecognitionResponse
from backend.app.services.formula_recognition import formula_recognition_service

app = FastAPI(
    title="LisTech OCR API",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/recognize/formula", response_model=FormulaRecognitionResponse)
async def recognize_formula(
    file: UploadFile = File(...),
) -> FormulaRecognitionResponse:
    if file.content_type is None or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Uploaded file must be an image",
        )

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty",
        )

    try:
        result = formula_recognition_service.recognize_image_bytes(
            image_bytes=image_bytes,
            source=file.filename or "<upload>",
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Formula recognition failed: {type(exc).__name__}",
        ) from exc

    return FormulaRecognitionResponse(
        latex=result.latex,
        engine=result.engine,
        filename=file.filename,
        warnings=result.warnings,
    )