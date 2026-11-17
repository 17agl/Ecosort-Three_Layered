@echo off
echo ============================================================
echo   EcoSort AI - Unified Shared Backend (Port 8000)
echo ============================================================
echo.
cd /d "%~dp0"

IF EXIST "..\.venv\Scripts\python.exe" (
    SET "PY_CMD=..\.venv\Scripts\python.exe"
) ELSE IF EXIST ".venv\Scripts\python.exe" (
    SET "PY_CMD=.venv\Scripts\python.exe"
) ELSE (
    SET "PY_CMD=python"
)

echo Starting backend on http://127.0.0.1:8000 ...
echo API Swagger Docs: http://127.0.0.1:8000/docs
echo.
%PY_CMD% -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
