@echo off
title EpreuveHub - Lancement complet
echo ============================================
echo   EpreuveHub - Lancement de la plateforme
echo ============================================
echo.

cd /d "%~dp0"

echo [1/3] Demarrage du Backend dans une nouvelle fenetre...
start "EpreuveHub Backend" "%~dp0demarrer_backend.bat"

echo [2/3] Attente de 3 secondes avant de lancer le frontend...
timeout /t 3 /nobreak >nul

echo [3/3] Demarrage du Frontend dans une nouvelle fenetre...
start "EpreuveHub Frontend" "%~dp0demarrer_frontend.bat"

echo.
echo ============================================
echo   Plateforme lancee avec succes !
echo ============================================
echo - Frontend  : http://localhost:5173
echo - Backend   : http://localhost:8000
echo - API Docs  : http://localhost:8000/docs
echo - Compte Admin : admin@epreuve.local / Admin@12345
echo ============================================
echo.
timeout /t 5 /nobreak >nul
start http://localhost:5173
