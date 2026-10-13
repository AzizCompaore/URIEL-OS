# URIEL OS — Django + React Architecture
### Système d'Information Central, ERP Multi-Pôles & CRM d'Uriel Groupe

Plateforme complète **Django 5.0 REST Framework (Backend)** + **React 19 Vite (Frontend)**, dédiée au pilotage d'Uriel Groupe (ImmoDiaspo, Uriel Group Afrique, Uriel Business Academy, Signature Tour).
La V1 n'utilise ni synchronisation externe ni assistant IA : les informations sont saisies dans URIEL OS et conservées par l'API Django. Un jeu de données fictives facultatif peut être chargé pour les présentations.

---

## 🚀 Démarrage local

Lancez l'application depuis le dossier du projet. Le démarrage normal ne charge pas de données fictives; une base neuve reste vide jusqu'à la saisie dans l'interface ou au lancement explicite du jeu de démonstration.

### Sur Windows (3 méthodes simples) :
- 🥇 **Méthode 1 (Universelle & interactive) :** Double-cliquez sur **`LANCER_URIEL_OS.bat`**  
  Choisissez le mode Fullstack pour utiliser la connexion, la gestion des comptes et les données métier.
- ⚡ **Méthode 2 (Interface seule) :** Double-cliquez sur **`LANCER_FRONTEND_REACT.bat`**  
  Lance l'interface, mais les fonctions métier nécessitent le backend Django. Aucune donnée fictive n'est chargée.
- 🚀 **Méthode 3 (Fullstack standard) :** Double-cliquez sur **`start.bat`**.

### Sur macOS ou Linux :
Ouvrez un terminal dans le dossier du projet et exécutez :
```bash
./start.sh
```

### En ligne de commande universelle (NPM) :
```bash
npm install
npm run dev
```
👉 L'application s'ouvre automatiquement dans votre navigateur sur **`http://localhost:3000`**.
La connexion nécessite aussi un backend Django actif sur le port 8000.

---

## 💡 Pourquoi `index.html` affiche-t-il une page blanche s'il est ouvert directement ?

Une application moderne basée sur **React 19 & Vite** utilise des modules JavaScript ES6 qui nécessitent un serveur local de développement. Les navigateurs (Chrome, Edge, Firefox, Safari) bloquent l'exécution de ces modules pour des raisons de sécurité lorsqu'on double-clique directement sur `index.html` (protocole `file:///`).

👉 **Utilisez simplement l'un des lanceurs ci-dessus (`LANCER_URIEL_OS.bat` ou `npm run dev`) pour démarrer le serveur local et naviguer en toute fluidité.**

---

## 🛠️ Stack Technique

- **Backend** : Python 3.11+, Django 5.0, Django REST Framework, SimpleJWT, CORS Headers, Gunicorn, PostgreSQL / SQLite.
- **Frontend** : React 19, TypeScript, Vite, Tailwind CSS 4, Lucide Icons, Motion.
- **Comptes & accès** : authentification JWT, permissions individuelles et code personnel pour déverrouiller les montants et prix.
- **Orchestration & Déploiement** : Docker & Docker Compose multi-conteneurs.

---

## 🚀 Démarrage Rapide

### Option A : Avec Docker Compose (Recommandé en 1 commande)

Créez d'abord un fichier `.env` à la racine avec `DJANGO_SECRET_KEY`, `URIEL_ADMIN_INITIAL_PASSWORD` (10 caractères minimum), `URIEL_ADMIN_INITIAL_CODE` (6 chiffres) et `POSTGRES_PASSWORD`. Choisissez des secrets forts et ne commitez jamais ce fichier. Les variables d'initialisation du compte administrateur doivent être présentes au premier démarrage.

```bash
docker-compose up --build
```
- Frontend React : **`http://localhost:3000`**
- Backend Django API : **`http://localhost:8000/api/v1/`**
- Django Admin : **`http://localhost:8000/admin/`**

---

### Option B : Lancement Manuel

#### 1. Backend Django (`backend/`)
```bash
cd backend

# Créer et activer l'environnement virtuel Python
python -m venv venv
source venv/bin/activate  # Sur Windows : venv\Scripts\activate

# Installer les dépendances
pip install -r requirements.txt

# Définir les secrets dans l'environnement (ne jamais les committer) :
# DJANGO_SECRET_KEY, URIEL_ADMIN_INITIAL_PASSWORD (10 caractères minimum),
# URIEL_ADMIN_INITIAL_CODE (6 chiffres). DJANGO_JWT_SIGNING_KEY est facultatif.

# Appliquer le schéma sans supprimer ni charger de données de démonstration
python manage.py migrate --noinput

# Initialiser l'administratrice uniquement si son compte n'existe pas déjà
python manage.py setup_primary_admin --if-missing

# Démarrer le serveur API Django
python manage.py runserver 8000
```
L'API Django sera active sur **`http://localhost:8000/api/v1/`**.

Le compte principal est Madame Mireille Le Bouler (`mireille.lebouler@urielgroupe.com` par défaut). Son mot de passe et son code initial sont fournis uniquement par les variables d'environnement indiquées ci-dessus. Le démarrage normal ne supprime aucun compte et ne charge aucune donnée fictive. Les dossiers métier et les fichiers téléversés sont persistés par Django; une base neuve commence sans contacts, projets, lots, paiements, jalons ou documents.

Pour préparer une présentation sur une base locale, connectez-vous au backend et lancez explicitement :
```bash
python manage.py seed_demo_data --replace-legacy-sample
```
Cette commande restaure de façon idempotente le jeu de présentation NOEMA (1 programme, 39 lots au total dont 36 appartements commercialisés en VEFA et 3 penthouses conservés, 5 contacts, 3 dossiers, 5 opportunités, 4 échéances, jalons et interactions) depuis `backend/apps/core/fixtures/noema_presentation.json`. L’option `--replace-legacy-sample` supprime uniquement les six anciens lots d’exemple NOEMA sans dossier/opportunité associé, leurs échéances sans transaction et deux jalons orphelins; elle échoue si des liens ou transactions existent. Les comptes et documents téléversés ne sont pas modifiés. Les chiffres proviennent de fixtures fictives de présentation et ne doivent pas être considérés comme des données commerciales certifiées. Les documents sans fichier réel ne sont pas simulés dans le coffre-fort.

Le journal et le suivi opérationnel de chantier sont reportés en V2 et ne sont pas accessibles dans l’interface V1. La courbe de chantier historique NOEMA reste disponible comme graphique fictif en mode présentation.

Seule une session administrateur peut créer, modifier, suspendre ou supprimer les autres comptes. Chaque compte peut recevoir des permissions et un code personnel de six chiffres; les codes sont stockés sous forme hachée. Les montants et prix sont masqués dans l'interface et les API financières exigent un code valide. Ne lancez pas `setup_primary_admin --remove-other-accounts` sur une base contenant des comptes à conserver.

Les formulaires de contact, programme et lot ne préchargent pas de données d’un projet d’exemple. Les profils obligatoires sont explicitement sélectionnés; les localisations, surfaces, prix, dates et autres caractéristiques facultatives restent vides tant qu’elles n’ont pas été saisies.

#### 2. Frontend React (`frontend/` ou racine)
```bash
# Option 1 : Dans le dossier frontend/
cd frontend
npm install
npm run dev

# Option 2 : Ou directement à la racine du projet
npm install
npm run dev
```
L'interface utilisateur démarrera sur **`http://localhost:3000`**. Sans l'API Django, la connexion ne fonctionne pas.

---

## 📁 Architecture du Code Source

```
uriel-os/
├── STRUCTURE_DU_PROJET.txt         # Guide visuel de l'arborescence
├── start.bat                       # Script 1-clic Windows (lance Django + React)
├── start.sh                        # Script 1-clic Unix / Mac
├── docker-compose.yml              # Orchestration Django + PostgreSQL + React
├── README.md                       # Documentation
│
├── backend/                        # BACKEND DJANGO REST FRAMEWORK (Port 8000)
│   ├── Dockerfile                  # Image Docker backend Python
│   ├── manage.py                   # CLI Django
│   ├── requirements.txt            # Dépendances Python (Django 5.0, DRF, etc.)
│   ├── uriel_os/                   # Configuration du projet Django
│   │   ├── settings.py             # Config apps, base, CORS, DRF, JWT
│   │   ├── urls.py                 # Routage central des APIs /api/v1/
│   │   └── wsgi.py                 # Point d'entrée WSGI Gunicorn
│   └── apps/                       # Applications modulaires Django
│       ├── core/                   # Modèles fondamentaux, audit et journal métier
│       ├── accounts/               # Utilisateur personnalisé, RBAC, rôles
│       ├── crm/                    # Contacts diaspora, Opportunités, Pipeline Kanban
│       ├── programs/               # Programmes et lots saisis par les utilisateurs
│       ├── finance/                # Échéanciers VEFA notariés, appels de fonds
│       ├── operations/             # Jalons et rapports de chantier
│       ├── documents/              # Coffre-fort GED, ACD et actes notariés
│
├── frontend/                       # FRONTEND REACT 19 + VITE + TAILWIND CSS (Port 3000)
│   ├── package.json                # Dépendances React 19, Lucide, Tailwind 4
│   ├── vite.config.ts              # Configuration du bundler Vite
│   ├── tsconfig.json               # Typage TypeScript strict
│   ├── index.html                  # Entrée SPA React
│   └── src/                         # Copie synchronisée du frontend racine
│
└── src/                            # Disponible également à la racine pour compatibilité directe
    ├── main.tsx                    # Montage React
    ├── App.tsx                     # Orchestrateur d'état global
    ├── index.css                   # Styles Apple iPhone blanc épuré
    ├── services/api.ts             # Client HTTP vers Django DRF
    ├── types/index.ts              # Modèles de données TypeScript
    ├── data/organizationUnits.ts   # Référentiel non métier
    ├── components/                 # Layout et composants partagés
    └── features/                   # Écrans métier activés dans la navigation V1
```

---

## 🌐 Endpoints Principaux de l'API Django

| Méthode | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/health/` | Contrôle d'état de l'API Django |
| `POST` | `/api/v1/accounts/auth/login/` | Connexion par adresse e-mail et mot de passe |
| `POST` | `/api/v1/accounts/auth/verify-code/` | Déverrouillage des chiffres par code personnel |
| `GET/POST` | `/api/v1/accounts/users/` | Liste et création des comptes réservées à l'administratrice |
| `PUT/PATCH/DELETE` | `/api/v1/accounts/users/{id}/` | Gestion des comptes réservée à l'administratrice |
| `GET/POST/PATCH/DELETE` | `/api/v1/crm/contacts/` | Gestion des contacts saisis manuellement |
| `GET/POST/PATCH/DELETE` | `/api/v1/crm/client-projects/` | Gestion des dossiers clients |
| `GET/POST/PATCH/DELETE` | `/api/v1/crm/opportunities/` | Pipeline et opportunités commerciales |
| `GET/POST/PATCH/DELETE` | `/api/v1/programs/list/` et `/api/v1/programs/assets/` | Programmes et lots saisis manuellement |
| `GET/POST/PATCH/DELETE` | `/api/v1/finance/schedules/` | Échéanciers et paiements |
| `GET/POST/PATCH/DELETE` | `/api/v1/operations/milestones/` | Jalons de chantier |
| `GET/POST/PATCH/DELETE` | `/api/v1/documents/vault/` | Coffre-fort documentaire; upload et téléchargement protégés |

---

© 2026 URIEL GROUPE. Tous droits réservés.
