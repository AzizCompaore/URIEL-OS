@echo off
chcp 65001 >nul
echo ========================================================
echo   URIEL OS -- Demarrage Rapide (Windows)
echo ========================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERREUR] Node.js n'est pas installe.
    echo Telechargez Node.js sur https://nodejs.org puis reessayez.
    pause
    exit /b 1
)

where python >nul 2>nul
if %errorlevel% equ 0 (
    echo Python detecte. Configuration du Backend Django...
    cd backend
    if not exist "venv" (
        python -m venv venv
    )
    call venv\Scripts\activate.bat
    pip install -r requirements.txt
    python manage.py migrate --noinput
    if errorlevel 1 (
        echo [ERREUR] Application des migrations Django impossible.
        exit /b 1
    )
    python manage.py setup_primary_admin --if-missing
    if errorlevel 1 exit /b 1
    start "URIEL OS Django Server" cmd /k "venv\Scripts\activate.bat && python manage.py runserver 8000"
    cd ..
) else (
    echo Python non detecte. L'interface peut s'ouvrir, mais la connexion exige le backend Django.
)

echo.
echo Configuration et lancement du Frontend React...
if not exist "node_modules" (
    call npm install
)

start http://localhost:3000
call npm run dev
pause
