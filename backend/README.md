# EcoSort AI — Shared Backend

Single FastAPI backend serving all three EcoSortAI apps:

| App | URL |
|-----|-----|
| Citizen | http://localhost:5173 |
| Municipal | http://localhost:5174 |
| Staff | http://localhost:5175 |

## Setup (first time)

```bash
cd "c:\Random projects\EcoSortAI\backend"
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## Run

```bash
cd "c:\Random projects\EcoSortAI\backend"
.venv\Scripts\activate
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Or just double-click `start.bat` (uses system Python).

## API Docs
- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

## Staff Login
- Employee IDs: `GNN-SWM-0001` to `GNN-SWM-0030`
- Password: `staff123` (all staff, demo only)

## Status Flow
`pending` → `assigned` → `in_progress` → `proof_uploaded` → `resolved`
