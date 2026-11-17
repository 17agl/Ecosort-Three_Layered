@echo off
echo ============================================================
echo   EcoSort AI - Full Platform Launcher
echo ============================================================
echo.
echo 1. Starting Backend on http://127.0.0.1:8000 ...
start "EcoSort AI Backend (Port 8000)" cmd /k "cd /d "%~dp0backend" && start.bat"

timeout /t 2 /nobreak >nul

echo 2. Starting Citizen Portal on http://localhost:5173 ...
start "Citizen Portal (Port 5173)" cmd /k "cd /d "%~dp0EcoSortAi" && npm run dev"

echo 3. Starting Municipal Command Portal on http://localhost:5174 ...
start "Municipal Portal (Port 5174)" cmd /k "cd /d "%~dp0municipal" && npm run dev"

echo 4. Starting Staff Field Operations Portal on http://localhost:5175 ...
start "Staff Portal (Port 5175)" cmd /k "cd /d "%~dp0staff" && npm run dev"

echo.
echo ============================================================
echo   EcoSort AI Portals:
echo   - Backend API:       http://127.0.0.1:8000/docs
echo   - Citizen Portal:    http://localhost:5173
echo   - Municipal Command: http://localhost:5174
echo   - Staff Operations:  http://localhost:5175
echo ============================================================
