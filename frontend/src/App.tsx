import { useMemo, useState } from "react";
import { recognizeFormula, type FormulaRecognitionResponse } from "./api";
import "./App.css";

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<FormulaRecognitionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const previewUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  async function handleRecognize() {
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await recognizeFormula(file);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCopy() {
    if (!result?.latex) return;
    await navigator.clipboard.writeText(result.latex);
  }

  return (
    <main className="page">
      <section className="card">
        <h1>LisTech Formula OCR</h1>
        <p className="subtitle">
          Upload a formula image and convert it to LaTeX.
        </p>

        <label className="upload-box">
          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              const selectedFile = event.target.files?.[0] ?? null;
              setFile(selectedFile);
              setResult(null);
              setError(null);
            }}
          />
          <span>{file ? file.name : "Choose formula image"}</span>
        </label>

        {previewUrl && (
          <div className="preview">
            <img src={previewUrl} alt="Formula preview" />
          </div>
        )}

        <button
          className="primary-button"
          onClick={handleRecognize}
          disabled={!file || isLoading}
        >
          {isLoading ? "Recognizing..." : "Recognize"}
        </button>

        {error && <div className="error">{error}</div>}

        {result && (
          <section className="result">
            <div className="result-header">
              <h2>LaTeX</h2>
              <button onClick={handleCopy}>Copy</button>
            </div>

            <pre>{result.latex}</pre>

            {result.warnings.length > 0 && (
              <div className="warnings">
                <strong>Warnings:</strong>
                <ul>
                  {result.warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </section>
    </main>
  );
}

export default App;