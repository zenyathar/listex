export type FormulaRecognitionResponse = {
  latex: string;
  engine: string;
  filename?: string | null;
  warnings: string[];
};

export async function recognizeFormula(
  file: File,
): Promise<FormulaRecognitionResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("http://127.0.0.1:8000/api/recognize/formula", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    const message = errorBody?.detail ?? "Formula recognition failed";
    throw new Error(message);
  }

  return response.json();
}