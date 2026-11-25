@echo off
cd /d "c:\projet_scientifique\projet personnel\plate forme d_epreuve\backend"
.\venv\Scripts\pip.exe install greenlet --quiet > install_missing.txt 2>&1
echo greenlet exit: %ERRORLEVEL% >> install_missing.txt
