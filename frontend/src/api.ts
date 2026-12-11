export type FormulaRecognitionResponse = {
  latex: string;
  engine: string;
  filename?: string | null;
  warnings: string[];
};

const API_BASE = (import.meta.env.VITE_API_BASE_URL?.trim() || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '')).replace(/\/+$/, '');
export const hasApi = Boolean(API_BASE); 
export async function recognizeFormula(file: File): Promise<FormulaRecognitionResponse> {
  if (!hasApi) throw new Error('Сервер OCR пока не подключён. Доступен демонстрационный пример.');
  const formData = new FormData();
  formData.append('file', file);
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/recognize/formula`, {method: 'POST', body: formData});
  } catch {
    throw new Error('Не удалось связаться с сервером распознавания. Проверьте, запущен ли API.');
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(typeof body?.detail === 'string' ? body.detail : `Ошибка распознавания (${response.status}).`);
  }
  return response.json();
}
