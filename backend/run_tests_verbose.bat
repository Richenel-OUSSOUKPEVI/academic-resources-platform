@echo off
cd /d "c:\projet_scientifique\projet personnel\plate forme d_epreuve\backend"
python -m pytest app/tests/test_auth.py -v --tb=long --no-header 2>&1 > test_result.txt
echo. >> test_result.txt
echo Exit code: %ERRORLEVEL% >> test_result.txt
