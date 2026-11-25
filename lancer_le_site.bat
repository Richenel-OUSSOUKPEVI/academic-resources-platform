@echo off
echo ============================================
echo   EpreuveHub - Lancement complet
echo ============================================
echo.
echo Ouverture du backend dans une nouvelle fenetre...
start "EpreuveHub Backend" cmd /k "cd /d "c:\projet_scientifique\projet personnel\plate forme d_epreuve\backend" && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

echo Attente de 3 secondes avant de lancer le frontend...
timeout /t 3 /nobreak >nul

echo Ouverture du frontend dans une nouvelle fenetre...
start "EpreuveHub Frontend" cmd /k "cd /d "c:\projet_scientifique\projet personnel\plate forme d_epreuve\frontend" && npm run dev"

echo.
echo Les deux serveurs demarrent dans des fenetres separees.
echo Backend  : http://localhost:8000
echo Frontend : http://localhost:5173
echo API Docs : http://localhost:8000/docs
echo.
timeout /t 5 /nobreak >nul
start http://localhost:5173
