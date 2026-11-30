@echo off
title EpreuveHub - Backend API
echo ============================================
echo   EpreuveHub - Demarrage du serveur API
echo ============================================
echo.

cd /d "%~dp0backend"

if exist "venv\Scripts\python.exe" (
    set "PY_EXE=venv\Scripts\python.exe"
) else (
    set "PY_EXE=python"
)

echo [1/2] Verification de l'environnement backend...
echo Python utilise : %PY_EXE%
echo.

echo [2/2] Demarrage du serveur FastAPI sur http://localhost:8000
echo   Documentation API : http://localhost:8000/docs
echo   (Ctrl+C pour arreter)
echo.
%PY_EXE% -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
pause
