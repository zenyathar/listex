## Run backend

```bash
source .venv/bin/activate
pip install -e .
pip install -r backend/requirements.txt
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
## GitHub Pages

1. Copy the project contents into the repository, including `.github/workflows/deploy.yml`.
2. In GitHub Settings → Pages → Build and deployment choose GitHub Actions.
3. Push to `main` or run the workflow manually in Actions. The deployment URL is shown in the github-pages environment.

The workflow builds only `frontend/` using Node 24 and publishes `frontend/dist`. Relative Vite base supports project Pages URLs. Without an API URL the production site is explicitly in demo mode, with an editable preset example; no OCR requests are sent.

To enable real OCR, deploy FastAPI separately via HTTPS, set the repository Actions variable `VITE_API_BASE_URL` to the public API origin (without `/api`), and rerun the workflow. Configure FastAPI CORS to allow the Pages origin (scheme + host, no repository path). Public OCR hosting should include server-side upload size limits, resource limits and rate limiting or authentication. Never store secrets in VITE variables. For local `npm run dev`, the existing default API remains `http://127.0.0.1:8000`.
