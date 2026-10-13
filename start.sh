#!/usr/bin/env bash
set -e

echo "========================================================"
echo "  URIEL OS — Démarrage Rapide (macOS / Linux)"
echo "========================================================"
echo ""

if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé."
    echo "Installez Node.js depuis https://nodejs.org pour continuer."
    exit 1
fi

if command -v python3 &> /dev/null && [ -d "backend" ]; then
    echo "🐍 Python 3 détecté. Configuration du Backend Django..."
    cd backend
    if [ ! -d "venv" ]; then
        python3 -m venv venv 2>/dev/null || virtualenv venv 2>/dev/null || true
    fi
    if [ -f "venv/bin/activate" ]; then
        source venv/bin/activate
        pip install -r requirements.txt --quiet
        python manage.py migrate --noinput
        python manage.py setup_primary_admin --if-missing
        python manage.py runserver 8000 &
        DJANGO_PID=$!
        echo "✅ Backend Django lancé sur http://127.0.0.1:8000 (PID: $DJANGO_PID)"
    fi
    cd ..
else
    echo "ℹ️ Sans Python, l'interface s'ouvre sans authentification; le backend Django est requis pour se connecter."
fi

echo ""
echo "🚀 Démarrage du Frontend React..."
if [ ! -d "node_modules" ]; then
    npm install
fi

# Ouvrir dans le navigateur selon l'OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    open http://localhost:3000 &
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    xdg-open http://localhost:3000 2>/dev/null &
fi

npm run dev
