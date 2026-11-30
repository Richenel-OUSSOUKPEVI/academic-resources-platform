@echo off
title EpreuveHub - Frontend
echo ============================================
echo   EpreuveHub - Demarrage du Frontend React
echo ============================================
echo.

cd /d "%~dp0frontend"

if not exist "node_modules" (
    echo [1/2] Installation des packages npm...
    call npm.cmd install
) else (
    echo [1/2] Packages npm deja installes. OK.
)
echo.

echo [2/2] Demarrage du serveur Vite sur http://localhost:5173
echo   (Ctrl+C pour arreter)
echo.
call npm.cmd run dev
pause
