@echo off
chcp 65001 >nul
title URIEL OS — Frontend React
cls
echo ========================================================
echo   Lancement Direct du CRM URIEL OS (React 19 + Vite)
echo ========================================================
echo.
echo ATTENTION : l'authentification et les comptes exigent le backend Django.
echo Lancez LANCER_URIEL_OS.bat en mode Fullstack pour une connexion fonctionnelle.
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERREUR] Node.js n'a pas ete detecte.
    echo Telechargez et installez Node.js gratuitement sur : https://nodejs.org
    echo Puis relancez ce fichier.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Installation initiale des dependances (npm install)...
    call npm install
)

echo.
echo Ouverture dans votre navigateur : http://localhost:3000 ...
start http://localhost:3000

echo Demarrage du serveur URIEL OS...
call npm run dev
pause
