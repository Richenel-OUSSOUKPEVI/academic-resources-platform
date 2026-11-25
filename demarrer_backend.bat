@echo off
title EpreuveHub - Backend API
echo ============================================
echo   EpreuveHub - Demarrage du serveur API
echo ============================================
echo.

cd /d "c:\projet_scientifique\projet personnel\plate forme d_epreuve\backend"

echo [1/2] Verification des dependances...
python -c "import fastapi, sqlalchemy, uvicorn, jose, passlib, minio, alembic" 2>nul
if %ERRORLEVEL% neq 0 (
    echo Installation des dependances en cours...
    python -m pip install fastapi uvicorn[standard] sqlalchemy[asyncio] asyncpg alembic aiosqlite pydantic pydantic-settings email-validator python-jose[cryptography] passlib[bcrypt] python-multipart minio python-dotenv httpx greenlet --quiet
)
echo OK.
echo.

echo [2/2] Demarrage du serveur FastAPI sur http://localhost:8000
echo   Documentation API : http://localhost:8000/docs
echo   (Ctrl+C pour arreter)
echo.
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
pause
