@echo off
cd /d "c:\projet_scientifique\projet personnel\plate forme d_epreuve\backend"
.\venv\Scripts\python.exe check_install.py > check_result.txt 2>&1
echo Exit code: %ERRORLEVEL% >> check_result.txt
