# Guide de Test Pas à Pas — Gestion de Scolarité

Ce guide vous permet de vérifier chaque fonctionnalité de bout en bout sans endommager vos données Oracle existantes.

---

## Étape 1 : Vérifier Oracle Database 21c XE

1. Ouvrez **Services** Windows (`Win + R` -> `services.msc`) et vérifiez que :
   - `OracleServiceXE` est **En cours d'exécution**
   - `OracleXETNSListener` est **En cours d'exécution**
2. Optionnel : testez la connexion Node.js en lecture seule :
   ```powershell
   cd C:\Users\lenovo\Desktop\centerinfermier\gestion-scolarite\backend
   npm.cmd run test:db
   ```
   Vous devez voir `Connexion Oracle reussie : { CURRENT_USER: 'SCOLARITE', PDB_NAME: 'XEPDB1', ... }`.

---

## Étape 2 : Démarrer le Backend et le Frontend

1. **Terminal 1 (Backend)** :
   ```powershell
   cd C:\Users\lenovo\Desktop\centerinfermier\gestion-scolarite\backend
   npm.cmd run dev
   ```
   Vérifiez le message : `Serveur backend demarre sur http://localhost:5000`.
2. **Terminal 2 (Frontend)** :
   ```powershell
   cd C:\Users\lenovo\Desktop\centerinfermier\gestion-scolarite\frontend
   npm.cmd run dev
   ```
3. Ouvrez **http://localhost:5173** dans votre navigateur.

---

## Étape 3 : Connexion Administrateur & Changement de mot de passe

1. Ouvrez `backend/.initial-credentials.json` et notez le `temporaryPassword` de l'utilisateur `ADMIN`.
2. Sur la page `/login` :
   - **Identifiant ou Email** : `ADMIN`
   - **Mot de passe** : le mot de passe temporaire noté
3. Cliquez sur **Se connecter**.
4. Vous êtes automatiquement redirigé vers `/changer-mot-de-passe` (`Première connexion — Action requise`).
   - Saisissez le mot de passe temporaire dans **Mot de passe actuel**.
   - Choisissez un nouveau mot de passe fort (8+ caractères, majuscule, minuscule, chiffre, caractère spécial).
5. Après validation, vous accédez au **Tableau de bord Administrateur** (`/admin`).

---

## Étape 4 : Tester les fonctionnalités Administrateur

1. **Tableau de bord (`/admin`)** :
   - Vérifiez les compteurs : 19 étudiants, 3 filières, 42 modules, 19 inscriptions actives, taux de réussite global et résultats publiés (`1 / 18`).
   - Vérifiez le graphique en barres par filière (`DEVOPS`, `GINF`, `MATH`), le graphique circulaire des décisions, et le tableau d'historique récent.
2. **Étudiants (`/admin/etudiants`)** :
   - Testez la recherche (ex. `Idrissi` ou `R130000001`).
   - Cliquez sur l'icône œil pour ouvrir la fiche complète d'un étudiant.
   - Créez un étudiant de test (ex. `T999999001`), modifiez-le, puis supprimez-le.
3. **Filières (`/admin/filieres`) & Semestres (`/admin/semestres`)** :
   - Créez une filière de test (`TESTF`), modifiez-la, puis supprimez-la.
   - Essayez de supprimer une filière existante (`DEVOPS`) : l'application bloque proprement avec un message d'erreur clair (`409`).
4. **Modules (`/admin/modules`)** :
   - Filtrez par filière (`DEVOPS`) et par semestre (`S1`).
5. **Inscriptions (`/admin/inscriptions`)** :
   - Filtrez par filière ou statut (`ACTIVE`).
6. **Notes & Historique (`/admin/notes`)** :
   - Filtrez les notes, ouvrez l'onglet **Historique des modifications** (`HISTORIQUE_NOTES`).
   - Saisissez une note invalide (`25`) : la validation bloque (`0 à 20`).
7. **Résultats & Publication (`/admin/resultats`)** :
   - Repérez `R130000001` (`Idrissi Amine` — statut **Masqué**) et `R130000018` (`Rhazi Zineb` — statut **Publié**).
   - Testez le bouton **Publier / Masquer** sur une ligne pour vérifier la mise à jour instantanée.

---

## Étape 5 : Connexion Étudiant & Vérification de la confidentialité des résultats

1. Cliquez sur **Déconnexion** dans la barre latérale.
2. **Cas A — Étudiant avec résultat NON publié (`PUBLIE = 'N'`)** :
   - Connectez-vous avec `amine.idrissi@etu.fpl.ma` et son mot de passe temporaire depuis `.initial-credentials.json`.
   - Changez le mot de passe temporaire à la première connexion.
   - Vérifiez les pages **Tableau de bord**, **Mon profil**, **Mes inscriptions**, **Mes modules**, **Mes notes**.
   - Ouvrez **Mes résultats** (`/etudiant/resultats`) : vous devez voir **« Aucun résultat publié pour le moment. »** (le résultat `14.9 / 20` reste strictement caché tant que `PUBLIE = 'N'`).
3. **Cas B — Test de publication individuelle** :
   - Reconnectez-vous en `ADMIN`, allez dans **Résultats**, cliquez sur **Publier** pour `Idrissi Amine` (`R130000001`).
   - Reconnectez-vous avec `amine.idrissi@etu.fpl.ma` : son résultat (`14.9 / 20`, `ADMIS`) apparaît désormais dans **Mes résultats**.
   - *(Vous pouvez également tester directement `zineb.rhazi@etu.fpl.ma` qui dispose déjà d'un résultat publié `PUBLIE = 'O'`.)*
4. **Cas C — Sécurité des routes** :
   - Connecté en étudiant, essayez de taper `http://localhost:5173/admin` dans la barre d'adresse : vous êtes automatiquement redirigé vers `/etudiant`.
