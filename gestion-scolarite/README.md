# Gestion de Scolarité — Portail Universitaire

Application web complète de gestion de scolarité universitaire connectée à une base de données **Oracle Database 21c XE**, avec un espace **Administrateur** et un espace **Étudiant** sécurisés.

---

## 1. Technologies

- **Frontend** : React 18, Vite 6, React Router DOM 6, Lucide React, CSS responsive
- **Backend** : Node.js (v22+), Express.js 4, driver officiel `oracledb` 6 (Thin Mode), `jsonwebtoken`, `bcryptjs`, `dotenv`, `cors`
- **Base de données** : Oracle Database 21c Express Edition (`XEPDB1`)

---

## 2. Architecture du projet

```text
gestion-scolarite/
├── package.json                          # Scripts racine
├── .gitignore                            # Exclut node_modules, .env, .initial-credentials.json, dist
├── README.md                             # Ce fichier
├── documentation/                        # Documentation, guide de test et scripts SQL
│   ├── GUIDE_DE_TEST.md                  # Procédure complète de test pas à pas
│   ├── CODE_SOURCE_COMPLET.md            # Compilation intégrale du code source
│   └── sql/                              # Scripts Oracle DDL & PL/SQL extraits
│       ├── 01_sequences.sql
│       ├── 02_existing_tables.sql
│       ├── 03_auth_credentials.sql
│       ├── 04_views.sql
│       ├── 05_triggers.sql
│       ├── 06_functions_procedures.sql
│       └── 07_packages.sql
├── backend/                              # API REST Node.js / Express
│   ├── .env.example                      # Modèle de configuration (sans secrets)
│   ├── package.json
│   ├── server.js                         # Point d'entrée Express
│   ├── config/db.js                      # Pool de connexions Oracle
│   ├── middleware/auth.js                # JWT + changement mot de passe obligatoire + rôles
│   ├── utils/
│   │   ├── oracleErrors.js               # Traduction sûre des erreurs Oracle en HTTP
│   │   └── validators.js                 # Validation des entrées utilisateur
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── admin/
│   │   │   ├── dashboard.controller.js
│   │   │   ├── etudiants.controller.js
│   │   │   ├── academics.controller.js   # Filières, Semestres, Modules
│   │   │   └── scolarite.controller.js   # Inscriptions, Notes, Résultats
│   │   └── etudiant/
│   │       └── etudiant.controller.js    # Espace personnel étudiant (PUBLIE = 'O')
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── admin.routes.js
│   │   └── etudiant.routes.js
│   └── scripts/
│       ├── testDb.js                     # Test lecture seule de la connexion Oracle
│       ├── initAuthCredentials.js        # Initialisation sécurisée des hash bcrypt
│       └── rotateAdminTempPassword.js    # Rotation du mot de passe temporaire ADMIN
└── frontend/                             # Application React + Vite
    ├── index.html
    ├── package.json
    ├── vite.config.js                    # Proxy /api -> http://localhost:5000
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── api/client.js
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── Layout.jsx
        │   ├── Modal.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── StatCard.jsx
        │   └── StatusBadge.jsx
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── ChangePasswordPage.jsx
        │   ├── admin/                    # 8 pages d'administration
        │   └── student/                  # 6 pages étudiantes
        └── styles/global.css
```

---

## 3. Configuration de la base de données & Installation

### Prérequis
- Oracle Database 21c XE actif (`localhost:1521/XEPDB1`)
- Node.js `v18+` (testé avec `v22.14.0`) et `npm` (`npm.cmd` sous Windows PowerShell)

### Variables d'environnement Backend
Copiez `backend/.env.example` vers `backend/.env` et renseignez vos informations locales :

```env
PORT=5000
ORACLE_USER=scolarite
ORACLE_PASSWORD=<votre_mot_de_passe_oracle>
ORACLE_CONNECT_STRING=localhost:1521/XEPDB1
JWT_SECRET=<cle_secrete_aleatoire_longue>
JWT_EXPIRES_IN=8h
CLIENT_URL=http://localhost:5173
```

> **Sécurité :** ne partagez jamais le fichier `backend/.env` et ne l'ajoutez jamais au dépôt Git. Aucun identifiant Oracle n'est présent dans `frontend/`.

### Installation des dépendances

```powershell
cd C:\Users\lenovo\Desktop\centerinfermier\gestion-scolarite\backend
npm.cmd install

cd C:\Users\lenovo\Desktop\centerinfermier\gestion-scolarite\frontend
npm.cmd install
```

### Démarrage de l'application

1. **Terminal 1 — Backend (port 5000) :**
   ```powershell
   cd C:\Users\lenovo\Desktop\centerinfermier\gestion-scolarite\backend
   npm.cmd run dev
   ```
2. **Terminal 2 — Frontend (port 5173) :**
   ```powershell
   cd C:\Users\lenovo\Desktop\centerinfermier\gestion-scolarite\frontend
   npm.cmd run dev
   ```
3. Ouvrez votre navigateur sur : **http://localhost:5173**

---

## 4. Endpoints de l'API REST

### Santé & Authentification
- `GET /api/health` — Vérifie l'API et la connexion Oracle (`SELECT ... FROM DUAL`)
- `POST /api/auth/login` — Connexion (`ADMIN` via `USERNAME`, `ETUDIANT` via `EMAIL`)
- `GET /api/auth/me` — Profil de l'utilisateur connecté (protégé JWT)
- `POST /api/auth/change-password` — Changement du mot de passe (protégé JWT)

### Espace Administrateur (`/api/admin/*` — JWT + mot de passe changé + rôle `ADMIN`)
- `GET /api/admin/dashboard` — Statistiques globales, `V_TAUX_REUSSITE`, historique récent
- `GET|POST /api/admin/etudiants`, `GET|PUT|DELETE /api/admin/etudiants/:id`
- `GET|POST /api/admin/filieres`, `PUT|DELETE /api/admin/filieres/:id`
- `GET|POST /api/admin/semestres`, `PUT|DELETE /api/admin/semestres/:id`
- `GET|POST /api/admin/modules`, `PUT|DELETE /api/admin/modules/:id`
- `GET|POST /api/admin/inscriptions`, `PUT|DELETE /api/admin/inscriptions/:id`
- `GET|POST /api/admin/notes`, `PUT|DELETE /api/admin/notes/:id`, `GET /api/admin/notes/historique`
- `GET /api/admin/resultats`, `POST /api/admin/resultats/generer`, `PATCH /api/admin/resultats/:id/publish`

### Espace Étudiant (`/api/etudiant/*` — JWT + mot de passe changé + rôle `ETUDIANT`)
- `GET /api/etudiant/dashboard` — Tableau de bord personnel (résultats publiés uniquement)
- `GET /api/etudiant/profil` — Informations personnelles
- `GET /api/etudiant/inscriptions` — Inscriptions de l'étudiant connecté
- `GET /api/etudiant/modules` — Modules de ses filières inscrites
- `GET /api/etudiant/notes` — Notes personnelles
- `GET /api/etudiant/resultats` — Résultats avec **`PUBLIE = 'O'` uniquement**

---

## 5. Emplacement des comptes de test

Les mots de passe temporaires générés lors de l'initialisation sont enregistrés localement dans :
`C:\Users\lenovo\Desktop\centerinfermier\gestion-scolarite\backend\.initial-credentials.json`

- **ADMIN** : identifiant `ADMIN`
- **Étudiants** : adresse email universitaire (`UTILISATEURS.EMAIL`)
- À la première connexion, l'application impose le changement de mot de passe (`MUST_CHANGE_PWD = 'O'`).
- Consultez [documentation/GUIDE_DE_TEST.md](documentation/GUIDE_DE_TEST.md) pour le scénario de test complet.

---

## 6. Dépannage (Troubleshooting)

- **Erreur PowerShell `PSSecurityException` avec `npm`** : utilisez `npm.cmd` au lieu de `npm` (ex. `npm.cmd run dev`).
- **`NJS-503: connection to host 127.0.0.1 port 1521 could not be established`** : vérifiez que les services Windows `OracleServiceXE` et `OracleXETNSListener` sont démarrés (`services.msc` ou `lsnrctl status`).
- **Erreur `403 MUST_CHANGE_PASSWORD` sur l'API** : comportement normal tant que l'utilisateur n'a pas remplacé son mot de passe temporaire via `/changer-mot-de-passe`.
- **`409 Conflict` lors d'une suppression** : un enregistrement parent (filière, module, étudiant) possède des enregistrements enfants liés dans Oracle (`ORA-02292`).
- **Port 5000 ou 5173 déjà utilisé** : modifiez `PORT` dans `backend/.env` (et la cible proxy dans `frontend/vite.config.js`), ou fermez l'autre processus utilisant le port.
