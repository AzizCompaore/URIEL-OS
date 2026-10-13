@echo off
chcp 65001 >nul
title URIEL OS — Lanceur Universel Windows
cls
echo ==============================================================================
echo       URIEL OS — SYSTEME CENTRAL URIEL GROUPE (IMMOBILIER ^& AFRIQUE)
echo ==============================================================================
echo.
echo Bienvenue dans le lanceur local d'URIEL OS.
echo.
echo Verification de votre environnement Windows...

:: Verification de Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo [ATTENTION] Node.js n'a pas ete detecte sur votre ordinateur.
    echo Node.js est necessaire pour executer l'application en local.
    echo.
    echo 👉 Veuillez telecharger et installer Node.js (version LTS gratuite) :
    echo    https://nodejs.org
    echo.
    echo Une fois installe, relancez simplement ce fichier LANCER_URIEL_OS.bat !
    echo.
    echo Appuyez sur une touche pour quitter...
    pause >nul
    exit /b 1
)

:: Verification de Python
set HAS_PYTHON=0
where python >nul 2>nul
if %errorlevel% equ 0 (
    set HAS_PYTHON=1
)

echo [OK] Node.js est present.
if %HAS_PYTHON% equ 1 (
    echo [OK] Python est present.
) else (
    echo [INFO] Python n'est pas installe : l'authentification necessite le backend Django.
)
echo.
echo ==============================================================================
echo   CHOISISSEZ LE MODE DE DEMARRAGE :
echo ==============================================================================
echo.
echo   [1] Interface React seule (sans connexion tant que Django ne tourne pas)
echo.
if %HAS_PYTHON% equ 1 (
    echo   [2] Mode Fullstack (recommande : Django + React avec connexion)
    echo       Prepare le compte principal a partir des secrets de l'environnement.
    echo.
)
echo   [3] Quitter
echo.
set /p CHOIX="Votre choix (appuyez sur Entree pour le mode conseille) : "

if "%CHOIX%"=="" if "%HAS_PYTHON%"=="1" set CHOIX=2
if "%CHOIX%"=="" set CHOIX=1
if "%CHOIX%"=="1" goto LANCE_REACT
if "%CHOIX%"=="2" goto LANCE_FULLSTACK
if "%CHOIX%"=="3" exit /b 0

:LANCE_REACT
echo.
echo ==============================================================================
echo   Preparation du Frontend React...
echo ==============================================================================
if not exist "node_modules" (
    echo Installation des modules requis (npm install)...
    call npm install
)
echo.
echo Ouverture automatique de votre navigateur sur http://localhost:3000 ...
start http://localhost:3000
echo.
echo Demarrage du serveur de developpement URIEL OS...
call npm run dev
pause
exit /b 0

:LANCE_FULLSTACK
if %HAS_PYTHON% neq 1 (
    echo Python n'est pas disponible, bascule automatique sur le mode React...
    goto LANCE_REACT
)
echo.
echo ==============================================================================
echo   Preparation du Backend Django...
echo ==============================================================================
cd backend
if not exist "venv" (
    echo Creation de l'environnement virtuel Python...
    python -m venv venv
)
call venv\Scripts\activate.bat
echo Installation des dependances Django...
pip install -r requirements.txt
echo Application des migrations Django...
python manage.py migrate --noinput
if errorlevel 1 (
    echo [ERREUR] Application des migrations Django impossible.
    exit /b 1
)
echo Verification du compte administrateur principal...
python manage.py setup_primary_admin --if-missing
if errorlevel 1 exit /b 1
echo Lancement du serveur Django sur le port 8000...
start "URIEL OS Django Server" cmd /k "venv\Scripts\activate.bat && python manage.py runserver 8000"
cd ..

echo.
echo ==============================================================================
echo   Preparation du Frontend React...
echo ==============================================================================
if not exist "node_modules" (
    call npm install
)
start http://localhost:3000
call npm run dev
pause
