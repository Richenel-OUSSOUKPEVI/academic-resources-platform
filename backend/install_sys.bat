@echo off
cd /d "c:\projet_scientifique\projet personnel\plate forme d_epreuve\backend"
python -m pip install greenlet --quiet > install_sys.txt 2>&1
echo greenlet exit: %ERRORLEVEL% >> install_sys.txt
python -m pip install sqlalchemy[asyncio] aiosqlite --quiet >> install_sys.txt 2>&1
echo sqlalchemy[asyncio] exit: %ERRORLEVEL% >> install_sys.txt
