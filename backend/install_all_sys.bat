@echo off
cd /d "c:\projet_scientifique\projet personnel\plate forme d_epreuve\backend"
python -m pip install fastapi uvicorn[standard] sqlalchemy[asyncio] asyncpg alembic aiosqlite pydantic pydantic-settings email-validator python-jose[cryptography] passlib[bcrypt] python-multipart minio python-dotenv httpx pytest pytest-asyncio pytest-cov greenlet --quiet > install_all_sys.txt 2>&1
echo All install exit: %ERRORLEVEL% >> install_all_sys.txt
