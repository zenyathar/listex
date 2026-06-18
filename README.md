## Run backend

```bash
source .venv/bin/activate
pip install -e .
pip install -r backend/requirements.txt
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000