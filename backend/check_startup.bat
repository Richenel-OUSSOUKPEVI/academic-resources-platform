@echo off
cd /d "c:\projet_scientifique\projet personnel\plate forme d_epreuve\backend"
python -c "from app.main import app; print('Import app: OK')" > check_startup.txt 2>&1
echo Exit: %ERRORLEVEL% >> check_startup.txt
