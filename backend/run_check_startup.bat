@echo off
cd /d "c:\projet_scientifique\projet personnel\plate forme d_epreuve\backend"
python check_startup.py > check_startup_result.txt 2>&1
echo Exit: %ERRORLEVEL% >> check_startup_result.txt
