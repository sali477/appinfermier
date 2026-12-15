# Code Source Complet — Gestion de Scolarité

Compilation intégrale et sans omission des **59 fichiers** du projet (hors `node_modules/`, `dist/`, `.env` et `.initial-credentials.json`).

## Inventaire des fichiers inclus

1. `.gitignore`
2. `backend/.env.example`
3. `backend/config/db.js`
4. `backend/controllers/admin/academics.controller.js`
5. `backend/controllers/admin/dashboard.controller.js`
6. `backend/controllers/admin/etudiants.controller.js`
7. `backend/controllers/admin/scolarite.controller.js`
8. `backend/controllers/auth.controller.js`
9. `backend/controllers/etudiant/etudiant.controller.js`
10. `backend/middleware/auth.js`
11. `backend/package.json`
12. `backend/routes/admin.routes.js`
13. `backend/routes/auth.routes.js`
14. `backend/routes/etudiant.routes.js`
15. `backend/scripts/initAuthCredentials.js`
16. `backend/scripts/rotateAdminTempPassword.js`
17. `backend/scripts/testDb.js`
18. `backend/server.js`
19. `backend/utils/oracleErrors.js`
20. `backend/utils/validators.js`
21. `documentation/GUIDE_DE_TEST.md`
22. `documentation/sql/01_sequences.sql`
23. `documentation/sql/02_existing_tables.sql`
24. `documentation/sql/03_auth_credentials.sql`
25. `documentation/sql/04_views.sql`
26. `documentation/sql/05_triggers.sql`
27. `documentation/sql/06_functions_procedures.sql`
28. `documentation/sql/07_packages.sql`
29. `frontend/index.html`
30. `frontend/package.json`
31. `frontend/src/api/client.js`
32. `frontend/src/App.jsx`
33. `frontend/src/components/Layout.jsx`
34. `frontend/src/components/Modal.jsx`
35. `frontend/src/components/ProtectedRoute.jsx`
36. `frontend/src/components/StatCard.jsx`
37. `frontend/src/components/StatusBadge.jsx`
38. `frontend/src/context/AuthContext.jsx`
39. `frontend/src/main.jsx`
40. `frontend/src/pages/admin/AdminDashboardPage.jsx`
41. `frontend/src/pages/admin/EtudiantsPage.jsx`
42. `frontend/src/pages/admin/FilieresPage.jsx`
43. `frontend/src/pages/admin/InscriptionsPage.jsx`
44. `frontend/src/pages/admin/ModulesPage.jsx`
45. `frontend/src/pages/admin/NotesPage.jsx`
46. `frontend/src/pages/admin/ResultatsPage.jsx`
47. `frontend/src/pages/admin/SemestresPage.jsx`
48. `frontend/src/pages/ChangePasswordPage.jsx`
49. `frontend/src/pages/LoginPage.jsx`
50. `frontend/src/pages/student/StudentDashboardPage.jsx`
51. `frontend/src/pages/student/StudentInscriptionsPage.jsx`
52. `frontend/src/pages/student/StudentModulesPage.jsx`
53. `frontend/src/pages/student/StudentNotesPage.jsx`
54. `frontend/src/pages/student/StudentProfilPage.jsx`
55. `frontend/src/pages/student/StudentResultatsPage.jsx`
56. `frontend/src/styles/global.css`
57. `frontend/vite.config.js`
58. `package.json`
59. `README.md`

---

## `.gitignore`

```text
node_modules/
.env
.initial-credentials.json
.initial-credentials.txt
dist/
```

## `backend/.env.example`

```text
PORT=5000
ORACLE_USER=scolarite
ORACLE_PASSWORD=your_oracle_password
ORACLE_CONNECT_STRING=localhost:1521/XEPDB1
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=8h
CLIENT_URL=http://localhost:5173
```

## `backend/config/db.js`

```javascript
const oracledb = require('oracledb');

// Return rows as plain JavaScript objects instead of arrays
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

let pool = null;

/**
 * Initialize the Oracle connection pool using credentials from .env.
 */
async function initPool() {
  if (pool) {
    return pool;
  }

  const user = process.env.ORACLE_USER;
  const password = process.env.ORACLE_PASSWORD;
  const connectString = process.env.ORACLE_CONNECT_STRING;

  if (!user || !password || !connectString) {
    throw new Error(
      'Variables ORACLE_USER, ORACLE_PASSWORD ou ORACLE_CONNECT_STRING manquantes dans .env'
    );
  }

  pool = await oracledb.createPool({
    user,
    password,
    connectString,
    poolMin: 1,
    poolMax: 10,
    poolIncrement: 1,
  });

  return pool;
}

/**
 * Close the Oracle connection pool gracefully.
 */
async function closePool() {
  if (pool) {
    await pool.close(5);
    pool = null;
  }
}

/**
 * Get a connection from the pool (creating the pool if needed).
 */
async function getConnection() {
  if (!pool) {
    await initPool();
  }
  return pool.getConnection();
}

/**
 * Execute a SQL query safely with bind parameters and automatic connection cleanup.
 */
async function executeQuery(sql, binds = {}, options = {}) {
  let connection;
  try {
    connection = await getConnection();
    return await connection.execute(sql, binds, options);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

module.exports = {
  oracledb,
  initPool,
  closePool,
  getConnection,
  executeQuery,
};
```

## `backend/controllers/admin/academics.controller.js`

```javascript
const { executeQuery, oracledb } = require('../../config/db');
const { handleOracleError } = require('../../utils/oracleErrors');
const { parsePositiveInt, cleanStr } = require('../../utils/validators');

/* ========================= FILIERES ========================= */

async function listFilieres(req, res) {
  try {
    const result = await executeQuery(`
      SELECT
        f.ID_FILIERE,
        f.CODE_FILIERE,
        f.NOM_FILIERE,
        f.DESCRIPTION,
        (SELECT COUNT(*) FROM MODULES m WHERE m.ID_FILIERE = f.ID_FILIERE) AS NB_MODULES,
        (SELECT COUNT(*) FROM INSCRIPTIONS i WHERE i.ID_FILIERE = f.ID_FILIERE AND i.STATUT = 'ACTIVE') AS NB_ETUDIANTS_ACTIFS
      FROM FILIERES f
      ORDER BY f.CODE_FILIERE
    `);
    return res.json({ ok: true, filieres: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de lister les filieres.');
  }
}

async function createFiliere(req, res) {
  const codeFiliere = cleanStr(req.body.codeFiliere, 10).toUpperCase();
  const nomFiliere = cleanStr(req.body.nomFiliere, 100);
  const description = req.body.description ? cleanStr(String(req.body.description), 300) : null;

  if (!codeFiliere || !nomFiliere) {
    return res.status(400).json({ ok: false, message: 'Code et nom de filiere obligatoires.' });
  }

  try {
    const insertRes = await executeQuery(
      `INSERT INTO FILIERES (CODE_FILIERE, NOM_FILIERE, DESCRIPTION)
       VALUES (:codeFiliere, :nomFiliere, :description)
       RETURNING ID_FILIERE INTO :idOut`,
      {
        codeFiliere,
        nomFiliere,
        description,
        idOut: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );

    const created = await executeQuery(
      `SELECT ID_FILIERE, CODE_FILIERE, NOM_FILIERE, DESCRIPTION
       FROM FILIERES WHERE ID_FILIERE = :id`,
      { id: insertRes.outBinds.idOut[0] }
    );

    return res.status(201).json({
      ok: true,
      message: 'Filiere creee avec succes.',
      filiere: created.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de creer la filiere.');
  }
}

async function updateFiliere(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant filiere invalide.' });
  }

  const codeFiliere = cleanStr(req.body.codeFiliere, 10).toUpperCase();
  const nomFiliere = cleanStr(req.body.nomFiliere, 100);
  const description = req.body.description ? cleanStr(String(req.body.description), 300) : null;

  if (!codeFiliere || !nomFiliere) {
    return res.status(400).json({ ok: false, message: 'Code et nom de filiere obligatoires.' });
  }

  try {
    const updateRes = await executeQuery(
      `UPDATE FILIERES
       SET CODE_FILIERE = :codeFiliere,
           NOM_FILIERE = :nomFiliere,
           DESCRIPTION = :description
       WHERE ID_FILIERE = :id`,
      { codeFiliere, nomFiliere, description, id },
      { autoCommit: true }
    );

    if (updateRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Filiere introuvable.' });
    }

    const updated = await executeQuery(
      `SELECT ID_FILIERE, CODE_FILIERE, NOM_FILIERE, DESCRIPTION
       FROM FILIERES WHERE ID_FILIERE = :id`,
      { id }
    );

    return res.json({
      ok: true,
      message: 'Filiere mise a jour avec succes.',
      filiere: updated.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de mettre a jour la filiere.');
  }
}

async function deleteFiliere(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant filiere invalide.' });
  }

  try {
    const delRes = await executeQuery(
      `DELETE FROM FILIERES WHERE ID_FILIERE = :id`,
      { id },
      { autoCommit: true }
    );
    if (delRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Filiere introuvable.' });
    }
    return res.json({ ok: true, message: 'Filiere supprimee avec succes.' });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de supprimer la filiere.');
  }
}

/* ========================= SEMESTRES ========================= */

async function listSemestres(req, res) {
  try {
    const result = await executeQuery(`
      SELECT
        s.ID_SEMESTRE,
        s.CODE_SEMESTRE,
        s.LIBELLE,
        (SELECT COUNT(*) FROM MODULES m WHERE m.ID_SEMESTRE = s.ID_SEMESTRE) AS NB_MODULES
      FROM SEMESTRES s
      ORDER BY s.CODE_SEMESTRE
    `);
    return res.json({ ok: true, semestres: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de lister les semestres.');
  }
}

async function createSemestre(req, res) {
  const codeSemestre = cleanStr(req.body.codeSemestre, 5).toUpperCase();
  const libelle = cleanStr(req.body.libelle, 50);

  if (!codeSemestre || !libelle) {
    return res.status(400).json({ ok: false, message: 'Code et libelle du semestre obligatoires.' });
  }

  try {
    const insertRes = await executeQuery(
      `INSERT INTO SEMESTRES (CODE_SEMESTRE, LIBELLE)
       VALUES (:codeSemestre, :libelle)
       RETURNING ID_SEMESTRE INTO :idOut`,
      {
        codeSemestre,
        libelle,
        idOut: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );

    const created = await executeQuery(
      `SELECT ID_SEMESTRE, CODE_SEMESTRE, LIBELLE FROM SEMESTRES WHERE ID_SEMESTRE = :id`,
      { id: insertRes.outBinds.idOut[0] }
    );

    return res.status(201).json({
      ok: true,
      message: 'Semestre cree avec succes.',
      semestre: created.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de creer le semestre.');
  }
}

async function updateSemestre(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant semestre invalide.' });
  }

  const codeSemestre = cleanStr(req.body.codeSemestre, 5).toUpperCase();
  const libelle = cleanStr(req.body.libelle, 50);

  if (!codeSemestre || !libelle) {
    return res.status(400).json({ ok: false, message: 'Code et libelle du semestre obligatoires.' });
  }

  try {
    const updateRes = await executeQuery(
      `UPDATE SEMESTRES
       SET CODE_SEMESTRE = :codeSemestre,
           LIBELLE = :libelle
       WHERE ID_SEMESTRE = :id`,
      { codeSemestre, libelle, id },
      { autoCommit: true }
    );

    if (updateRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Semestre introuvable.' });
    }

    const updated = await executeQuery(
      `SELECT ID_SEMESTRE, CODE_SEMESTRE, LIBELLE FROM SEMESTRES WHERE ID_SEMESTRE = :id`,
      { id }
    );

    return res.json({
      ok: true,
      message: 'Semestre mis a jour avec succes.',
      semestre: updated.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de mettre a jour le semestre.');
  }
}

async function deleteSemestre(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant semestre invalide.' });
  }

  try {
    const delRes = await executeQuery(
      `DELETE FROM SEMESTRES WHERE ID_SEMESTRE = :id`,
      { id },
      { autoCommit: true }
    );
    if (delRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Semestre introuvable.' });
    }
    return res.json({ ok: true, message: 'Semestre supprime avec succes.' });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de supprimer le semestre.');
  }
}

/* ========================= MODULES ========================= */

async function listModules(req, res) {
  try {
    const idFiliere = req.query.idFiliere ? parsePositiveInt(req.query.idFiliere) : null;
    const idSemestre = req.query.idSemestre ? parsePositiveInt(req.query.idSemestre) : null;
    const search = cleanStr(req.query.search || '', 100).toLowerCase();

    const conditions = [];
    const binds = {};

    if (req.query.idFiliere && !idFiliere) {
      return res.status(400).json({ ok: false, message: 'Filtre idFiliere invalide.' });
    }
    if (req.query.idSemestre && !idSemestre) {
      return res.status(400).json({ ok: false, message: 'Filtre idSemestre invalide.' });
    }

    if (idFiliere) {
      conditions.push('m.ID_FILIERE = :idFiliere');
      binds.idFiliere = idFiliere;
    }
    if (idSemestre) {
      conditions.push('m.ID_SEMESTRE = :idSemestre');
      binds.idSemestre = idSemestre;
    }
    if (search) {
      conditions.push('(LOWER(m.CODE_MODULE) LIKE :search OR LOWER(m.NOM_MODULE) LIKE :search)');
      binds.search = `%${search}%`;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await executeQuery(
      `SELECT
         m.ID_MODULE,
         m.CODE_MODULE,
         m.NOM_MODULE,
         m.COEFFICIENT,
         m.ID_FILIERE,
         f.CODE_FILIERE,
         f.NOM_FILIERE,
         m.ID_SEMESTRE,
         s.CODE_SEMESTRE,
         s.LIBELLE AS LIBELLE_SEMESTRE
       FROM MODULES m
       JOIN FILIERES f ON f.ID_FILIERE = m.ID_FILIERE
       JOIN SEMESTRES s ON s.ID_SEMESTRE = m.ID_SEMESTRE
       ${whereClause}
       ORDER BY f.CODE_FILIERE, s.CODE_SEMESTRE, m.CODE_MODULE`,
      binds
    );

    return res.json({ ok: true, modules: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de lister les modules.');
  }
}

function validateModulePayload(body) {
  const codeModule = cleanStr(body.codeModule, 10).toUpperCase();
  const nomModule = cleanStr(body.nomModule, 100);
  const coefficient = Number(body.coefficient);
  const idFiliere = parsePositiveInt(body.idFiliere);
  const idSemestre = parsePositiveInt(body.idSemestre);

  if (!codeModule || !nomModule || !idFiliere || !idSemestre) {
    return { error: 'Code, nom, filiere et semestre du module sont obligatoires.' };
  }
  if (!Number.isFinite(coefficient) || coefficient <= 0 || coefficient > 99.9) {
    return { error: 'Le coefficient doit etre un nombre superieur a 0.' };
  }
  return {
    data: {
      codeModule,
      nomModule,
      coefficient: Math.round(coefficient * 10) / 10,
      idFiliere,
      idSemestre,
    },
  };
}

async function createModule(req, res) {
  const { error, data } = validateModulePayload(req.body);
  if (error) {
    return res.status(400).json({ ok: false, message: error });
  }

  try {
    const insertRes = await executeQuery(
      `INSERT INTO MODULES (CODE_MODULE, NOM_MODULE, COEFFICIENT, ID_FILIERE, ID_SEMESTRE)
       VALUES (:codeModule, :nomModule, :coefficient, :idFiliere, :idSemestre)
       RETURNING ID_MODULE INTO :idOut`,
      {
        ...data,
        idOut: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );

    const created = await executeQuery(
      `SELECT m.ID_MODULE, m.CODE_MODULE, m.NOM_MODULE, m.COEFFICIENT,
              m.ID_FILIERE, f.CODE_FILIERE, f.NOM_FILIERE,
              m.ID_SEMESTRE, s.CODE_SEMESTRE, s.LIBELLE AS LIBELLE_SEMESTRE
       FROM MODULES m
       JOIN FILIERES f ON f.ID_FILIERE = m.ID_FILIERE
       JOIN SEMESTRES s ON s.ID_SEMESTRE = m.ID_SEMESTRE
       WHERE m.ID_MODULE = :id`,
      { id: insertRes.outBinds.idOut[0] }
    );

    return res.status(201).json({
      ok: true,
      message: 'Module cree avec succes.',
      module: created.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de creer le module.');
  }
}

async function updateModule(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant module invalide.' });
  }

  const { error, data } = validateModulePayload(req.body);
  if (error) {
    return res.status(400).json({ ok: false, message: error });
  }

  try {
    const updateRes = await executeQuery(
      `UPDATE MODULES
       SET CODE_MODULE = :codeModule,
           NOM_MODULE = :nomModule,
           COEFFICIENT = :coefficient,
           ID_FILIERE = :idFiliere,
           ID_SEMESTRE = :idSemestre
       WHERE ID_MODULE = :id`,
      { ...data, id },
      { autoCommit: true }
    );

    if (updateRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Module introuvable.' });
    }

    const updated = await executeQuery(
      `SELECT m.ID_MODULE, m.CODE_MODULE, m.NOM_MODULE, m.COEFFICIENT,
              m.ID_FILIERE, f.CODE_FILIERE, f.NOM_FILIERE,
              m.ID_SEMESTRE, s.CODE_SEMESTRE, s.LIBELLE AS LIBELLE_SEMESTRE
       FROM MODULES m
       JOIN FILIERES f ON f.ID_FILIERE = m.ID_FILIERE
       JOIN SEMESTRES s ON s.ID_SEMESTRE = m.ID_SEMESTRE
       WHERE m.ID_MODULE = :id`,
      { id }
    );

    return res.json({
      ok: true,
      message: 'Module mis a jour avec succes.',
      module: updated.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de mettre a jour le module.');
  }
}

async function deleteModule(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant module invalide.' });
  }

  try {
    const delRes = await executeQuery(
      `DELETE FROM MODULES WHERE ID_MODULE = :id`,
      { id },
      { autoCommit: true }
    );
    if (delRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Module introuvable.' });
    }
    return res.json({ ok: true, message: 'Module supprime avec succes.' });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de supprimer le module.');
  }
}

module.exports = {
  listFilieres,
  createFiliere,
  updateFiliere,
  deleteFiliere,
  listSemestres,
  createSemestre,
  updateSemestre,
  deleteSemestre,
  listModules,
  createModule,
  updateModule,
  deleteModule,
};
```

## `backend/controllers/admin/dashboard.controller.js`

```javascript
const { executeQuery } = require('../../config/db');
const { handleOracleError } = require('../../utils/oracleErrors');

/**
 * GET /api/admin/dashboard
 * Return global counts, success rates by filiere, and recent grade history.
 */
async function getDashboardStats(req, res) {
  try {
    const countsRes = await executeQuery(`
      SELECT
        (SELECT COUNT(*) FROM ETUDIANTS) AS TOTAL_ETUDIANTS,
        (SELECT COUNT(*) FROM FILIERES) AS TOTAL_FILIERES,
        (SELECT COUNT(*) FROM MODULES) AS TOTAL_MODULES,
        (SELECT COUNT(*) FROM SEMESTRES) AS TOTAL_SEMESTRES,
        (SELECT COUNT(*) FROM INSCRIPTIONS WHERE STATUT = 'ACTIVE') AS INSCRIPTIONS_ACTIVES,
        (SELECT COUNT(*) FROM INSCRIPTIONS) AS TOTAL_INSCRIPTIONS,
        (SELECT COUNT(*) FROM NOTES) AS TOTAL_NOTES,
        (SELECT COUNT(*) FROM RESULTATS) AS TOTAL_RESULTATS,
        (SELECT COUNT(*) FROM RESULTATS WHERE PUBLIE = 'O') AS RESULTATS_PUBLIES,
        (SELECT COUNT(*) FROM RESULTATS WHERE PUBLIE = 'N') AS RESULTATS_NON_PUBLIES,
        (SELECT COUNT(*) FROM RESULTATS WHERE DECISION = 'ADMIS') AS TOTAL_ADMIS,
        (SELECT COUNT(*) FROM RESULTATS WHERE DECISION = 'RATTRAPAGE') AS TOTAL_RATTRAPAGE,
        (SELECT COUNT(*) FROM RESULTATS WHERE DECISION = 'AJOURNE') AS TOTAL_AJOURNES
      FROM DUAL
    `);

    const tauxRes = await executeQuery(`
      SELECT
        ID_FILIERE,
        CODE_FILIERE,
        NOM_FILIERE,
        NVL(TOTAL_ETUDIANTS, 0) AS TOTAL_ETUDIANTS,
        NVL(TOTAL_ADMIS, 0) AS TOTAL_ADMIS,
        NVL(TOTAL_AJOURNES, 0) AS TOTAL_AJOURNES,
        NVL(TAUX_REUSSITE, 0) AS TAUX_REUSSITE
      FROM V_TAUX_REUSSITE
      ORDER BY CODE_FILIERE
    `);

    const recentHistoryRes = await executeQuery(`
      SELECT *
      FROM (
        SELECT
          h.ID_HISTORIQUE,
          h.ID_NOTE,
          h.ANCIENNE_VALEUR,
          h.NOUVELLE_VALEUR,
          h.OPERATION,
          h.UTILISATEUR,
          TO_CHAR(h.DATE_MODIF, 'YYYY-MM-DD HH24:MI') AS DATE_MODIF,
          m.CODE_MODULE,
          m.NOM_MODULE,
          e.CNE,
          e.NOM || ' ' || e.PRENOM AS ETUDIANT_NOM
        FROM HISTORIQUE_NOTES h
        LEFT JOIN NOTES n ON n.ID_NOTE = h.ID_NOTE
        LEFT JOIN MODULES m ON m.ID_MODULE = n.ID_MODULE
        LEFT JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = n.ID_INSCRIPTION
        LEFT JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
        ORDER BY h.DATE_MODIF DESC, h.ID_HISTORIQUE DESC
      )
      WHERE ROWNUM <= 10
    `);

    return res.json({
      ok: true,
      stats: countsRes.rows[0],
      tauxReussite: tauxRes.rows,
      recentHistorique: recentHistoryRes.rows,
    });
  } catch (err) {
    return handleOracleError(
      res,
      err,
      'Impossible de charger les statistiques du tableau de bord.'
    );
  }
}

module.exports = { getDashboardStats };
```

## `backend/controllers/admin/etudiants.controller.js`

```javascript
const { executeQuery, oracledb } = require('../../config/db');
const { handleOracleError } = require('../../utils/oracleErrors');
const {
  parsePositiveInt,
  cleanStr,
  isValidEmail,
  isValidIsoDate,
} = require('../../utils/validators');

/**
 * GET /api/admin/etudiants
 */
async function listEtudiants(req, res) {
  try {
    const search = cleanStr(req.query.search || '', 100).toLowerCase();
    const binds = {};
    let whereClause = '';

    if (search) {
      whereClause = `
        WHERE LOWER(e.CNE) LIKE :search
           OR LOWER(e.NOM) LIKE :search
           OR LOWER(e.PRENOM) LIKE :search
           OR LOWER(e.EMAIL) LIKE :search
      `;
      binds.search = `%${search}%`;
    }

    const result = await executeQuery(
      `SELECT
         e.ID_ETUDIANT,
         e.CNE,
         e.NOM,
         e.PRENOM,
         TO_CHAR(e.DATE_NAISSANCE, 'YYYY-MM-DD') AS DATE_NAISSANCE,
         e.EMAIL,
         e.TELEPHONE,
         TO_CHAR(e.DATE_CREATION, 'YYYY-MM-DD') AS DATE_CREATION,
         CASE WHEN u.ID_USER IS NOT NULL THEN 1 ELSE 0 END AS HAS_ACCOUNT,
         (SELECT COUNT(*) FROM INSCRIPTIONS i WHERE i.ID_ETUDIANT = e.ID_ETUDIANT) AS NB_INSCRIPTIONS
       FROM ETUDIANTS e
       LEFT JOIN UTILISATEURS u ON u.CNE = e.CNE
       ${whereClause}
       ORDER BY e.NOM, e.PRENOM`,
      binds
    );

    return res.json({ ok: true, etudiants: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de lister les etudiants.');
  }
}

/**
 * GET /api/admin/etudiants/:id
 */
async function getEtudiantById(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant etudiant invalide.' });
  }

  try {
    const etuRes = await executeQuery(
      `SELECT
         e.ID_ETUDIANT,
         e.CNE,
         e.NOM,
         e.PRENOM,
         TO_CHAR(e.DATE_NAISSANCE, 'YYYY-MM-DD') AS DATE_NAISSANCE,
         e.EMAIL,
         e.TELEPHONE,
         TO_CHAR(e.DATE_CREATION, 'YYYY-MM-DD') AS DATE_CREATION
       FROM ETUDIANTS e
       WHERE e.ID_ETUDIANT = :id`,
      { id }
    );

    if (etuRes.rows.length === 0) {
      return res.status(404).json({ ok: false, message: 'Etudiant introuvable.' });
    }

    const inscRes = await executeQuery(
      `SELECT
         i.ID_INSCRIPTION,
         i.ID_FILIERE,
         f.CODE_FILIERE,
         f.NOM_FILIERE,
         i.ANNEE_UNIV,
         TO_CHAR(i.DATE_INSCRIPTION, 'YYYY-MM-DD') AS DATE_INSCRIPTION,
         i.STATUT,
         r.ID_RESULTAT,
         r.MOYENNE,
         r.NB_MODULES_VALIDES,
         r.DECISION,
         r.RANG,
         r.PUBLIE
       FROM INSCRIPTIONS i
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       LEFT JOIN RESULTATS r ON r.ID_INSCRIPTION = i.ID_INSCRIPTION
       WHERE i.ID_ETUDIANT = :id
       ORDER BY i.ANNEE_UNIV DESC`,
      { id }
    );

    const notesRes = await executeQuery(
      `SELECT
         n.ID_NOTE,
         n.ID_INSCRIPTION,
         i.ANNEE_UNIV,
         m.ID_MODULE,
         m.CODE_MODULE,
         m.NOM_MODULE,
         m.COEFFICIENT,
         s.CODE_SEMESTRE,
         n.SESSION_EVAL,
         n.VALEUR_NOTE,
         TO_CHAR(n.DATE_SAISIE, 'YYYY-MM-DD') AS DATE_SAISIE
       FROM NOTES n
       JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = n.ID_INSCRIPTION
       JOIN MODULES m ON m.ID_MODULE = n.ID_MODULE
       JOIN SEMESTRES s ON s.ID_SEMESTRE = m.ID_SEMESTRE
       WHERE i.ID_ETUDIANT = :id
       ORDER BY i.ANNEE_UNIV DESC, s.CODE_SEMESTRE, m.CODE_MODULE, n.SESSION_EVAL`,
      { id }
    );

    return res.json({
      ok: true,
      etudiant: etuRes.rows[0],
      inscriptions: inscRes.rows,
      notes: notesRes.rows,
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de charger la fiche etudiant.');
  }
}

function validateEtudiantPayload(body) {
  const cne = cleanStr(body.cne, 15).toUpperCase();
  const nom = cleanStr(body.nom, 50);
  const prenom = cleanStr(body.prenom, 50);
  const dateNaissance = cleanStr(body.dateNaissance, 10);
  const email = cleanStr(body.email, 100).toLowerCase();
  const telephone = body.telephone ? cleanStr(String(body.telephone), 20) : null;

  if (!cne || !nom || !prenom || !dateNaissance || !email) {
    return { error: 'CNE, nom, prenom, date de naissance et email sont obligatoires.' };
  }
  if (!isValidIsoDate(dateNaissance)) {
    return { error: 'Format de date de naissance invalide (attendu : YYYY-MM-DD).' };
  }
  if (!isValidEmail(email)) {
    return { error: 'Adresse email invalide.' };
  }
  return { data: { cne, nom, prenom, dateNaissance, email, telephone } };
}

/**
 * POST /api/admin/etudiants
 */
async function createEtudiant(req, res) {
  const { error, data } = validateEtudiantPayload(req.body);
  if (error) {
    return res.status(400).json({ ok: false, message: error });
  }

  try {
    const insertRes = await executeQuery(
      `INSERT INTO ETUDIANTS (CNE, NOM, PRENOM, DATE_NAISSANCE, EMAIL, TELEPHONE)
       VALUES (:cne, :nom, :prenom, TO_DATE(:dateNaissance, 'YYYY-MM-DD'), :email, :telephone)
       RETURNING ID_ETUDIANT INTO :idOut`,
      {
        ...data,
        idOut: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );

    const newId = insertRes.outBinds.idOut[0];
    const created = await executeQuery(
      `SELECT
         ID_ETUDIANT, CNE, NOM, PRENOM,
         TO_CHAR(DATE_NAISSANCE, 'YYYY-MM-DD') AS DATE_NAISSANCE,
         EMAIL, TELEPHONE,
         TO_CHAR(DATE_CREATION, 'YYYY-MM-DD') AS DATE_CREATION
       FROM ETUDIANTS WHERE ID_ETUDIANT = :id`,
      { id: newId }
    );

    return res.status(201).json({
      ok: true,
      message: 'Etudiant cree avec succes.',
      etudiant: created.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de creer l etudiant.');
  }
}

/**
 * PUT /api/admin/etudiants/:id
 */
async function updateEtudiant(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant etudiant invalide.' });
  }

  const { error, data } = validateEtudiantPayload(req.body);
  if (error) {
    return res.status(400).json({ ok: false, message: error });
  }

  try {
    const updateRes = await executeQuery(
      `UPDATE ETUDIANTS
       SET CNE = :cne,
           NOM = :nom,
           PRENOM = :prenom,
           DATE_NAISSANCE = TO_DATE(:dateNaissance, 'YYYY-MM-DD'),
           EMAIL = :email,
           TELEPHONE = :telephone
       WHERE ID_ETUDIANT = :id`,
      { ...data, id },
      { autoCommit: true }
    );

    if (updateRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Etudiant introuvable.' });
    }

    const updated = await executeQuery(
      `SELECT
         ID_ETUDIANT, CNE, NOM, PRENOM,
         TO_CHAR(DATE_NAISSANCE, 'YYYY-MM-DD') AS DATE_NAISSANCE,
         EMAIL, TELEPHONE,
         TO_CHAR(DATE_CREATION, 'YYYY-MM-DD') AS DATE_CREATION
       FROM ETUDIANTS WHERE ID_ETUDIANT = :id`,
      { id }
    );

    return res.json({
      ok: true,
      message: 'Etudiant mis a jour avec succes.',
      etudiant: updated.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de mettre a jour l etudiant.');
  }
}

/**
 * DELETE /api/admin/etudiants/:id
 */
async function deleteEtudiant(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant etudiant invalide.' });
  }

  try {
    const delRes = await executeQuery(
      `DELETE FROM ETUDIANTS WHERE ID_ETUDIANT = :id`,
      { id },
      { autoCommit: true }
    );

    if (delRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Etudiant introuvable.' });
    }

    return res.json({ ok: true, message: 'Etudiant supprime avec succes.' });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de supprimer l etudiant.');
  }
}

module.exports = {
  listEtudiants,
  getEtudiantById,
  createEtudiant,
  updateEtudiant,
  deleteEtudiant,
};
```

## `backend/controllers/admin/scolarite.controller.js`

```javascript
const { executeQuery, oracledb } = require('../../config/db');
const { handleOracleError } = require('../../utils/oracleErrors');
const {
  parsePositiveInt,
  cleanStr,
  isValidAnneeUniv,
} = require('../../utils/validators');

/* ========================= INSCRIPTIONS ========================= */

async function listInscriptions(req, res) {
  try {
    const idFiliere = req.query.idFiliere ? parsePositiveInt(req.query.idFiliere) : null;
    const anneeUniv = req.query.anneeUniv ? cleanStr(req.query.anneeUniv, 9) : '';
    const statut = req.query.statut ? cleanStr(req.query.statut, 10).toUpperCase() : '';
    const search = cleanStr(req.query.search || '', 100).toLowerCase();

    if (req.query.idFiliere && !idFiliere) {
      return res.status(400).json({ ok: false, message: 'Filtre idFiliere invalide.' });
    }

    const conditions = [];
    const binds = {};

    if (idFiliere) {
      conditions.push('i.ID_FILIERE = :idFiliere');
      binds.idFiliere = idFiliere;
    }
    if (anneeUniv) {
      conditions.push('i.ANNEE_UNIV = :anneeUniv');
      binds.anneeUniv = anneeUniv;
    }
    if (statut) {
      conditions.push('i.STATUT = :statut');
      binds.statut = statut;
    }
    if (search) {
      conditions.push(
        '(LOWER(e.CNE) LIKE :search OR LOWER(e.NOM) LIKE :search OR LOWER(e.PRENOM) LIKE :search)'
      );
      binds.search = `%${search}%`;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await executeQuery(
      `SELECT
         i.ID_INSCRIPTION,
         i.ID_ETUDIANT,
         e.CNE,
         e.NOM,
         e.PRENOM,
         e.EMAIL,
         i.ID_FILIERE,
         f.CODE_FILIERE,
         f.NOM_FILIERE,
         i.ANNEE_UNIV,
         TO_CHAR(i.DATE_INSCRIPTION, 'YYYY-MM-DD') AS DATE_INSCRIPTION,
         i.STATUT
       FROM INSCRIPTIONS i
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       ${whereClause}
       ORDER BY i.ANNEE_UNIV DESC, f.CODE_FILIERE, e.NOM, e.PRENOM`,
      binds
    );

    return res.json({ ok: true, inscriptions: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de lister les inscriptions.');
  }
}

async function createInscription(req, res) {
  const idEtudiant = parsePositiveInt(req.body.idEtudiant);
  const idFiliere = parsePositiveInt(req.body.idFiliere);
  const anneeUniv = cleanStr(req.body.anneeUniv, 9);
  const statut = req.body.statut ? cleanStr(req.body.statut, 10).toUpperCase() : 'ACTIVE';

  if (!idEtudiant || !idFiliere || !isValidAnneeUniv(anneeUniv)) {
    return res.status(400).json({
      ok: false,
      message: 'Etudiant, filiere et annee universitaire (format YYYY/YYYY) obligatoires.',
    });
  }
  if (!['ACTIVE', 'ANNULEE'].includes(statut)) {
    return res.status(400).json({
      ok: false,
      message: 'Statut invalide (valeurs autorisees : ACTIVE, ANNULEE).',
    });
  }

  try {
    const insertRes = await executeQuery(
      `INSERT INTO INSCRIPTIONS (ID_ETUDIANT, ID_FILIERE, ANNEE_UNIV, STATUT)
       VALUES (:idEtudiant, :idFiliere, :anneeUniv, :statut)
       RETURNING ID_INSCRIPTION INTO :idOut`,
      {
        idEtudiant,
        idFiliere,
        anneeUniv,
        statut,
        idOut: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );

    const created = await executeQuery(
      `SELECT
         i.ID_INSCRIPTION, i.ID_ETUDIANT, e.CNE, e.NOM, e.PRENOM,
         i.ID_FILIERE, f.CODE_FILIERE, f.NOM_FILIERE,
         i.ANNEE_UNIV, TO_CHAR(i.DATE_INSCRIPTION, 'YYYY-MM-DD') AS DATE_INSCRIPTION, i.STATUT
       FROM INSCRIPTIONS i
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       WHERE i.ID_INSCRIPTION = :id`,
      { id: insertRes.outBinds.idOut[0] }
    );

    return res.status(201).json({
      ok: true,
      message: 'Inscription creee avec succes.',
      inscription: created.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de creer l inscription.');
  }
}

async function updateInscription(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant inscription invalide.' });
  }

  const idFiliere = parsePositiveInt(req.body.idFiliere);
  const anneeUniv = cleanStr(req.body.anneeUniv, 9);
  const statut = cleanStr(req.body.statut, 10).toUpperCase();

  if (!idFiliere || !isValidAnneeUniv(anneeUniv) || !['ACTIVE', 'ANNULEE'].includes(statut)) {
    return res.status(400).json({
      ok: false,
      message: 'Filiere, annee universitaire (YYYY/YYYY) et statut (ACTIVE/ANNULEE) requis.',
    });
  }

  try {
    const updateRes = await executeQuery(
      `UPDATE INSCRIPTIONS
       SET ID_FILIERE = :idFiliere,
           ANNEE_UNIV = :anneeUniv,
           STATUT = :statut
       WHERE ID_INSCRIPTION = :id`,
      { idFiliere, anneeUniv, statut, id },
      { autoCommit: true }
    );

    if (updateRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Inscription introuvable.' });
    }

    const updated = await executeQuery(
      `SELECT
         i.ID_INSCRIPTION, i.ID_ETUDIANT, e.CNE, e.NOM, e.PRENOM,
         i.ID_FILIERE, f.CODE_FILIERE, f.NOM_FILIERE,
         i.ANNEE_UNIV, TO_CHAR(i.DATE_INSCRIPTION, 'YYYY-MM-DD') AS DATE_INSCRIPTION, i.STATUT
       FROM INSCRIPTIONS i
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       WHERE i.ID_INSCRIPTION = :id`,
      { id }
    );

    return res.json({
      ok: true,
      message: 'Inscription mise a jour avec succes.',
      inscription: updated.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de mettre a jour l inscription.');
  }
}

async function deleteInscription(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant inscription invalide.' });
  }

  try {
    const delRes = await executeQuery(
      `DELETE FROM INSCRIPTIONS WHERE ID_INSCRIPTION = :id`,
      { id },
      { autoCommit: true }
    );
    if (delRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Inscription introuvable.' });
    }
    return res.json({ ok: true, message: 'Inscription supprimee avec succes.' });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de supprimer l inscription.');
  }
}

/* ========================= NOTES ========================= */

async function listNotes(req, res) {
  try {
    const idInscription = req.query.idInscription ? parsePositiveInt(req.query.idInscription) : null;
    const idModule = req.query.idModule ? parsePositiveInt(req.query.idModule) : null;
    const idFiliere = req.query.idFiliere ? parsePositiveInt(req.query.idFiliere) : null;
    const idSemestre = req.query.idSemestre ? parsePositiveInt(req.query.idSemestre) : null;
    const sessionEval = req.query.sessionEval ? cleanStr(req.query.sessionEval, 10).toUpperCase() : '';
    const search = cleanStr(req.query.search || '', 100).toLowerCase();

    const conditions = [];
    const binds = {};

    if (idInscription) {
      conditions.push('n.ID_INSCRIPTION = :idInscription');
      binds.idInscription = idInscription;
    }
    if (idModule) {
      conditions.push('n.ID_MODULE = :idModule');
      binds.idModule = idModule;
    }
    if (idFiliere) {
      conditions.push('i.ID_FILIERE = :idFiliere');
      binds.idFiliere = idFiliere;
    }
    if (idSemestre) {
      conditions.push('m.ID_SEMESTRE = :idSemestre');
      binds.idSemestre = idSemestre;
    }
    if (sessionEval) {
      conditions.push('n.SESSION_EVAL = :sessionEval');
      binds.sessionEval = sessionEval;
    }
    if (search) {
      conditions.push(
        '(LOWER(e.CNE) LIKE :search OR LOWER(e.NOM) LIKE :search OR LOWER(e.PRENOM) LIKE :search OR LOWER(m.CODE_MODULE) LIKE :search OR LOWER(m.NOM_MODULE) LIKE :search)'
      );
      binds.search = `%${search}%`;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await executeQuery(
      `SELECT
         n.ID_NOTE,
         n.ID_INSCRIPTION,
         i.ANNEE_UNIV,
         e.ID_ETUDIANT,
         e.CNE,
         e.NOM,
         e.PRENOM,
         f.ID_FILIERE,
         f.CODE_FILIERE,
         m.ID_MODULE,
         m.CODE_MODULE,
         m.NOM_MODULE,
         m.COEFFICIENT,
         s.ID_SEMESTRE,
         s.CODE_SEMESTRE,
         n.SESSION_EVAL,
         n.VALEUR_NOTE,
         TO_CHAR(n.DATE_SAISIE, 'YYYY-MM-DD') AS DATE_SAISIE
       FROM NOTES n
       JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = n.ID_INSCRIPTION
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       JOIN MODULES m ON m.ID_MODULE = n.ID_MODULE
       JOIN SEMESTRES s ON s.ID_SEMESTRE = m.ID_SEMESTRE
       ${whereClause}
       ORDER BY i.ANNEE_UNIV DESC, f.CODE_FILIERE, e.NOM, s.CODE_SEMESTRE, m.CODE_MODULE, n.SESSION_EVAL`,
      binds
    );

    return res.json({ ok: true, notes: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de lister les notes.');
  }
}

async function listHistoriqueNotes(req, res) {
  try {
    const result = await executeQuery(`
      SELECT
        h.ID_HISTORIQUE,
        h.ID_NOTE,
        h.ANCIENNE_VALEUR,
        h.NOUVELLE_VALEUR,
        h.OPERATION,
        h.UTILISATEUR,
        TO_CHAR(h.DATE_MODIF, 'YYYY-MM-DD HH24:MI:SS') AS DATE_MODIF,
        m.CODE_MODULE,
        m.NOM_MODULE,
        e.CNE,
        e.NOM || ' ' || e.PRENOM AS ETUDIANT_NOM
      FROM HISTORIQUE_NOTES h
      LEFT JOIN NOTES n ON n.ID_NOTE = h.ID_NOTE
      LEFT JOIN MODULES m ON m.ID_MODULE = n.ID_MODULE
      LEFT JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = n.ID_INSCRIPTION
      LEFT JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
      ORDER BY h.DATE_MODIF DESC, h.ID_HISTORIQUE DESC
    `);
    return res.json({ ok: true, historique: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de lister l historique des notes.');
  }
}

async function saveNote(req, res) {
  const idInscription = parsePositiveInt(req.body.idInscription);
  const idModule = parsePositiveInt(req.body.idModule);
  const sessionEval = req.body.sessionEval
    ? cleanStr(req.body.sessionEval, 10).toUpperCase()
    : 'NORMALE';
  const valeurNote = Number(req.body.valeurNote);

  if (!idInscription || !idModule) {
    return res.status(400).json({ ok: false, message: 'Inscription et module obligatoires.' });
  }
  if (!['NORMALE', 'RATTRAPAGE'].includes(sessionEval)) {
    return res.status(400).json({
      ok: false,
      message: 'Session invalide (valeurs autorisees : NORMALE, RATTRAPAGE).',
    });
  }
  if (!Number.isFinite(valeurNote) || valeurNote < 0 || valeurNote > 20) {
    return res.status(400).json({
      ok: false,
      message: 'La note doit etre comprise entre 0 et 20.',
    });
  }

  const roundedNote = Math.round(valeurNote * 100) / 100;

  try {
    // Ensure the module belongs to the inscription's filiere
    const checkMatch = await executeQuery(
      `SELECT i.ID_INSCRIPTION, m.ID_MODULE
       FROM INSCRIPTIONS i
       JOIN MODULES m ON m.ID_FILIERE = i.ID_FILIERE
       WHERE i.ID_INSCRIPTION = :idInscription
         AND m.ID_MODULE = :idModule`,
      { idInscription, idModule }
    );

    if (checkMatch.rows.length === 0) {
      return res.status(400).json({
        ok: false,
        message: 'Ce module n appartient pas a la filiere de l inscription selectionnee.',
      });
    }

    const existing = await executeQuery(
      `SELECT ID_NOTE
       FROM NOTES
       WHERE ID_INSCRIPTION = :idInscription
         AND ID_MODULE = :idModule
         AND SESSION_EVAL = :sessionEval`,
      { idInscription, idModule, sessionEval }
    );

    let noteId;
    let statusCode = 201;
    let message = 'Note enregistree avec succes.';

    if (existing.rows.length > 0) {
      noteId = existing.rows[0].ID_NOTE;
      await executeQuery(
        `UPDATE NOTES
         SET VALEUR_NOTE = :valeurNote,
             DATE_SAISIE = SYSDATE
         WHERE ID_NOTE = :noteId`,
        { valeurNote: roundedNote, noteId },
        { autoCommit: true }
      );
      statusCode = 200;
      message = 'Note mise a jour avec succes.';
    } else {
      const insertRes = await executeQuery(
        `INSERT INTO NOTES (ID_INSCRIPTION, ID_MODULE, SESSION_EVAL, VALEUR_NOTE)
         VALUES (:idInscription, :idModule, :sessionEval, :valeurNote)
         RETURNING ID_NOTE INTO :idOut`,
        {
          idInscription,
          idModule,
          sessionEval,
          valeurNote: roundedNote,
          idOut: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
        },
        { autoCommit: true }
      );
      noteId = insertRes.outBinds.idOut[0];
    }

    const saved = await executeQuery(
      `SELECT n.ID_NOTE, n.ID_INSCRIPTION, n.ID_MODULE, n.SESSION_EVAL, n.VALEUR_NOTE,
              TO_CHAR(n.DATE_SAISIE, 'YYYY-MM-DD') AS DATE_SAISIE,
              e.CNE, e.NOM, e.PRENOM, m.CODE_MODULE, m.NOM_MODULE
       FROM NOTES n
       JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = n.ID_INSCRIPTION
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN MODULES m ON m.ID_MODULE = n.ID_MODULE
       WHERE n.ID_NOTE = :noteId`,
      { noteId }
    );

    return res.status(statusCode).json({
      ok: true,
      message,
      note: saved.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible d enregistrer la note.');
  }
}

async function updateNote(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant note invalide.' });
  }

  const valeurNote = Number(req.body.valeurNote);
  if (!Number.isFinite(valeurNote) || valeurNote < 0 || valeurNote > 20) {
    return res.status(400).json({
      ok: false,
      message: 'La note doit etre comprise entre 0 et 20.',
    });
  }

  const roundedNote = Math.round(valeurNote * 100) / 100;

  try {
    const updateRes = await executeQuery(
      `UPDATE NOTES
       SET VALEUR_NOTE = :valeurNote,
           DATE_SAISIE = SYSDATE
       WHERE ID_NOTE = :id`,
      { valeurNote: roundedNote, id },
      { autoCommit: true }
    );

    if (updateRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Note introuvable.' });
    }

    const updated = await executeQuery(
      `SELECT ID_NOTE, ID_INSCRIPTION, ID_MODULE, SESSION_EVAL, VALEUR_NOTE,
              TO_CHAR(DATE_SAISIE, 'YYYY-MM-DD') AS DATE_SAISIE
       FROM NOTES WHERE ID_NOTE = :id`,
      { id }
    );

    return res.json({
      ok: true,
      message: 'Note mise a jour avec succes.',
      note: updated.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de mettre a jour la note.');
  }
}

async function deleteNote(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant note invalide.' });
  }

  try {
    const delRes = await executeQuery(
      `DELETE FROM NOTES WHERE ID_NOTE = :id`,
      { id },
      { autoCommit: true }
    );
    if (delRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Note introuvable.' });
    }
    return res.json({ ok: true, message: 'Note supprimee avec succes.' });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de supprimer la note.');
  }
}

/* ========================= RESULTATS ========================= */

async function listResultats(req, res) {
  try {
    const idFiliere = req.query.idFiliere ? parsePositiveInt(req.query.idFiliere) : null;
    const anneeUniv = req.query.anneeUniv ? cleanStr(req.query.anneeUniv, 9) : '';
    const publie = req.query.publie ? cleanStr(req.query.publie, 1).toUpperCase() : '';
    const decision = req.query.decision ? cleanStr(req.query.decision, 10).toUpperCase() : '';
    const search = cleanStr(req.query.search || '', 100).toLowerCase();

    const conditions = [];
    const binds = {};

    if (idFiliere) {
      conditions.push('i.ID_FILIERE = :idFiliere');
      binds.idFiliere = idFiliere;
    }
    if (anneeUniv) {
      conditions.push('i.ANNEE_UNIV = :anneeUniv');
      binds.anneeUniv = anneeUniv;
    }
    if (publie && ['O', 'N'].includes(publie)) {
      conditions.push('r.PUBLIE = :publie');
      binds.publie = publie;
    }
    if (decision) {
      conditions.push('r.DECISION = :decision');
      binds.decision = decision;
    }
    if (search) {
      conditions.push(
        '(LOWER(e.CNE) LIKE :search OR LOWER(e.NOM) LIKE :search OR LOWER(e.PRENOM) LIKE :search)'
      );
      binds.search = `%${search}%`;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await executeQuery(
      `SELECT
         r.ID_RESULTAT,
         r.ID_INSCRIPTION,
         i.ANNEE_UNIV,
         e.ID_ETUDIANT,
         e.CNE,
         e.NOM,
         e.PRENOM,
         f.ID_FILIERE,
         f.CODE_FILIERE,
         f.NOM_FILIERE,
         r.MOYENNE,
         r.NB_MODULES_VALIDES,
         r.DECISION,
         r.RANG,
         r.PUBLIE,
         TO_CHAR(r.DATE_CALCUL, 'YYYY-MM-DD') AS DATE_CALCUL
       FROM RESULTATS r
       JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = r.ID_INSCRIPTION
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       ${whereClause}
       ORDER BY i.ANNEE_UNIV DESC, f.CODE_FILIERE, NVL(r.RANG, 9999), r.MOYENNE DESC`,
      binds
    );

    return res.json({ ok: true, resultats: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de lister les resultats.');
  }
}

/**
 * POST /api/admin/resultats/generer
 * Call existing Oracle PL/SQL procedures to recalculate results and rankings
 * while preserving existing PUBLIE flags.
 */
async function genererResultats(req, res) {
  const anneeUniv = req.body.anneeUniv ? cleanStr(req.body.anneeUniv, 9) : '';
  if (anneeUniv && !isValidAnneeUniv(anneeUniv)) {
    return res.status(400).json({
      ok: false,
      message: 'Format d annee universitaire invalide (attendu : YYYY/YYYY).',
    });
  }

  try {
    if (anneeUniv) {
      await executeQuery(`BEGIN GENERER_RESULTATS_ANNEE(:anneeUniv); AFFICHER_CLASSEMENT; END;`, {
        anneeUniv,
      });
    } else {
      await executeQuery(`BEGIN GENERER_RESULTATS; AFFICHER_CLASSEMENT; END;`);
    }

    return res.json({
      ok: true,
      message: 'Resultats et classements recalcules avec succes.',
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de generer les resultats.');
  }
}

/**
 * PATCH /api/admin/resultats/:id/publish
 * Publish or unpublish an individual student result (PUBLIE = 'O' or 'N').
 */
async function togglePublishResultat(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ ok: false, message: 'Identifiant resultat invalide.' });
  }

  let targetPublie = req.body.publie ? cleanStr(req.body.publie, 1).toUpperCase() : null;
  if (targetPublie && !['O', 'N'].includes(targetPublie)) {
    return res.status(400).json({
      ok: false,
      message: 'Valeur PUBLIE invalide (attendu : O ou N).',
    });
  }

  try {
    if (!targetPublie) {
      const current = await executeQuery(
        `SELECT PUBLIE FROM RESULTATS WHERE ID_RESULTAT = :id`,
        { id }
      );
      if (current.rows.length === 0) {
        return res.status(404).json({ ok: false, message: 'Resultat introuvable.' });
      }
      targetPublie = current.rows[0].PUBLIE === 'O' ? 'N' : 'O';
    }

    const updateRes = await executeQuery(
      `UPDATE RESULTATS
       SET PUBLIE = :publie
       WHERE ID_RESULTAT = :id`,
      { publie: targetPublie, id },
      { autoCommit: true }
    );

    if (updateRes.rowsAffected === 0) {
      return res.status(404).json({ ok: false, message: 'Resultat introuvable.' });
    }

    const updated = await executeQuery(
      `SELECT r.ID_RESULTAT, r.ID_INSCRIPTION, r.MOYENNE, r.NB_MODULES_VALIDES,
              r.DECISION, r.RANG, r.PUBLIE, TO_CHAR(r.DATE_CALCUL, 'YYYY-MM-DD') AS DATE_CALCUL,
              e.CNE, e.NOM, e.PRENOM, f.CODE_FILIERE, i.ANNEE_UNIV
       FROM RESULTATS r
       JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = r.ID_INSCRIPTION
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       WHERE r.ID_RESULTAT = :id`,
      { id }
    );

    return res.json({
      ok: true,
      message:
        targetPublie === 'O'
          ? 'Resultat publie avec succes.'
          : 'Resultat depublie (masque aux etudiants).',
      resultat: updated.rows[0],
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de modifier la publication du resultat.');
  }
}

module.exports = {
  listInscriptions,
  createInscription,
  updateInscription,
  deleteInscription,
  listNotes,
  listHistoriqueNotes,
  saveNote,
  updateNote,
  deleteNote,
  listResultats,
  genererResultats,
  togglePublishResultat,
};
```

## `backend/controllers/auth.controller.js`

```javascript
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { executeQuery } = require('../config/db');

const BCRYPT_ROUNDS = 12;

function signToken(user) {
  return jwt.sign(
    {
      idUser: user.idUser,
      username: user.username,
      role: user.role,
      cne: user.cne || null,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

function validateNewPasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Le nouveau mot de passe doit contenir au moins 8 caracteres.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Le nouveau mot de passe doit contenir au moins une lettre majuscule.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Le nouveau mot de passe doit contenir au moins une lettre minuscule.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Le nouveau mot de passe doit contenir au moins un chiffre.';
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Le nouveau mot de passe doit contenir au moins un caractere special.';
  }
  return null;
}

/**
 * POST /api/auth/login
 * ADMIN logs in with USERNAME; ETUDIANT logs in with EMAIL.
 */
async function login(req, res) {
  try {
    const rawIdentifier =
      req.body.identifier ?? req.body.username ?? req.body.email ?? '';
    const password = req.body.password;

    const identifier = String(rawIdentifier).trim();
    if (!identifier || typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({
        ok: false,
        message: 'Identifiant et mot de passe requis.',
      });
    }

    const result = await executeQuery(
      `SELECT
         u.ID_USER,
         u.USERNAME,
         u.CNE,
         u.ROLE,
         u.EMAIL,
         ac.PASSWORD_HASH,
         ac.MUST_CHANGE_PWD,
         e.NOM,
         e.PRENOM
       FROM UTILISATEURS u
       JOIN AUTH_CREDENTIALS ac ON ac.ID_USER = u.ID_USER
       LEFT JOIN ETUDIANTS e ON e.CNE = u.CNE
       WHERE (u.ROLE = 'ADMIN' AND UPPER(u.USERNAME) = UPPER(:identifier))
          OR (u.ROLE = 'ETUDIANT' AND LOWER(u.EMAIL) = LOWER(:identifier))`,
      { identifier }
    );

    if (result.rows.length !== 1) {
      return res.status(401).json({
        ok: false,
        message: 'Identifiant ou mot de passe incorrect.',
      });
    }

    const row = result.rows[0];
    const passwordMatches = await bcrypt.compare(password, row.PASSWORD_HASH);
    if (!passwordMatches) {
      return res.status(401).json({
        ok: false,
        message: 'Identifiant ou mot de passe incorrect.',
      });
    }

    const user = {
      idUser: row.ID_USER,
      username: row.USERNAME,
      role: row.ROLE,
      cne: row.CNE || null,
      email: row.EMAIL || null,
      nom: row.NOM || null,
      prenom: row.PRENOM || null,
      mustChangePassword: row.MUST_CHANGE_PWD === 'O',
    };

    const token = signToken(user);

    return res.json({
      ok: true,
      token,
      mustChangePassword: user.mustChangePassword,
      user,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: 'Erreur interne lors de la connexion.',
    });
  }
}

/**
 * GET /api/auth/me
 * Return authenticated user's profile without sensitive credential data.
 */
async function me(req, res) {
  try {
    const result = await executeQuery(
      `SELECT
         u.ID_USER,
         u.USERNAME,
         u.CNE,
         u.ROLE,
         u.EMAIL,
         u.DATE_CREATION,
         ac.MUST_CHANGE_PWD,
         e.ID_ETUDIANT,
         e.NOM,
         e.PRENOM,
         e.TELEPHONE,
         e.DATE_NAISSANCE
       FROM UTILISATEURS u
       JOIN AUTH_CREDENTIALS ac ON ac.ID_USER = u.ID_USER
       LEFT JOIN ETUDIANTS e ON e.CNE = u.CNE
       WHERE u.ID_USER = :idUser`,
      { idUser: req.user.idUser }
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        ok: false,
        message: 'Utilisateur introuvable.',
      });
    }

    const row = result.rows[0];
    const user = {
      idUser: row.ID_USER,
      username: row.USERNAME,
      role: row.ROLE,
      cne: row.CNE || null,
      email: row.EMAIL || null,
      mustChangePassword: row.MUST_CHANGE_PWD === 'O',
      etudiant: row.ID_ETUDIANT
        ? {
            idEtudiant: row.ID_ETUDIANT,
            nom: row.NOM,
            prenom: row.PRENOM,
            telephone: row.TELEPHONE,
            dateNaissance: row.DATE_NAISSANCE,
          }
        : null,
    };

    return res.json({ ok: true, user });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: 'Erreur interne lors de la recuperation du profil.',
    });
  }
}

/**
 * POST /api/auth/change-password
 * Verify current password and update AUTH_CREDENTIALS with a new bcrypt hash.
 */
async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (typeof currentPassword !== 'string' || currentPassword.length === 0) {
      return res.status(400).json({
        ok: false,
        message: 'Le mot de passe actuel est requis.',
      });
    }

    const strengthError = validateNewPasswordStrength(newPassword);
    if (strengthError) {
      return res.status(400).json({
        ok: false,
        message: strengthError,
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        ok: false,
        message: 'Le nouveau mot de passe doit etre different de l ancien.',
      });
    }

    const credResult = await executeQuery(
      `SELECT PASSWORD_HASH
       FROM AUTH_CREDENTIALS
       WHERE ID_USER = :idUser`,
      { idUser: req.user.idUser }
    );

    if (credResult.rows.length === 0) {
      return res.status(404).json({
        ok: false,
        message: 'Identifiants introuvables pour cet utilisateur.',
      });
    }

    const matches = await bcrypt.compare(
      currentPassword,
      credResult.rows[0].PASSWORD_HASH
    );
    if (!matches) {
      return res.status(401).json({
        ok: false,
        message: 'Le mot de passe actuel est incorrect.',
      });
    }

    const newHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

    await executeQuery(
      `UPDATE AUTH_CREDENTIALS
       SET PASSWORD_HASH = :passwordHash,
           MUST_CHANGE_PWD = 'N',
           UPDATED_AT = SYSDATE
       WHERE ID_USER = :idUser`,
      {
        passwordHash: newHash,
        idUser: req.user.idUser,
      },
      { autoCommit: true }
    );

    const updatedUser = {
      ...req.user,
      mustChangePassword: false,
    };

    const token = signToken(updatedUser);

    return res.json({
      ok: true,
      message: 'Mot de passe modifie avec succes.',
      token,
      mustChangePassword: false,
      user: updatedUser,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: 'Erreur interne lors du changement de mot de passe.',
    });
  }
}

module.exports = {
  login,
  me,
  changePassword,
};
```

## `backend/controllers/etudiant/etudiant.controller.js`

```javascript
const { executeQuery } = require('../../config/db');
const { handleOracleError } = require('../../utils/oracleErrors');
const { parsePositiveInt, cleanStr } = require('../../utils/validators');

function ensureStudentCne(req, res) {
  if (!req.user || !req.user.cne) {
    res.status(403).json({
      ok: false,
      message: 'Aucun dossier etudiant associe a ce compte.',
    });
    return null;
  }
  return req.user.cne;
}

/**
 * GET /api/etudiant/dashboard
 */
async function getStudentDashboard(req, res) {
  const cne = ensureStudentCne(req, res);
  if (!cne) return undefined;

  try {
    const profilRes = await executeQuery(
      `SELECT
         ID_ETUDIANT, CNE, NOM, PRENOM,
         TO_CHAR(DATE_NAISSANCE, 'YYYY-MM-DD') AS DATE_NAISSANCE,
         EMAIL, TELEPHONE,
         TO_CHAR(DATE_CREATION, 'YYYY-MM-DD') AS DATE_CREATION
       FROM ETUDIANTS
       WHERE CNE = :cne`,
      { cne }
    );

    if (profilRes.rows.length === 0) {
      return res.status(404).json({ ok: false, message: 'Dossier etudiant introuvable.' });
    }

    const inscriptionsRes = await executeQuery(
      `SELECT
         i.ID_INSCRIPTION,
         i.ANNEE_UNIV,
         i.STATUT,
         TO_CHAR(i.DATE_INSCRIPTION, 'YYYY-MM-DD') AS DATE_INSCRIPTION,
         f.ID_FILIERE,
         f.CODE_FILIERE,
         f.NOM_FILIERE
       FROM INSCRIPTIONS i
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       WHERE e.CNE = :cne
       ORDER BY i.ANNEE_UNIV DESC`,
      { cne }
    );

    const statsRes = await executeQuery(
      `SELECT
         (SELECT COUNT(DISTINCT m.ID_MODULE)
          FROM INSCRIPTIONS i
          JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
          JOIN MODULES m ON m.ID_FILIERE = i.ID_FILIERE
          WHERE e.CNE = :cne AND i.STATUT = 'ACTIVE') AS NB_MODULES,
         (SELECT COUNT(*)
          FROM NOTES n
          JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = n.ID_INSCRIPTION
          JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
          WHERE e.CNE = :cne) AS NB_NOTES,
         (SELECT COUNT(*)
          FROM RESULTATS r
          JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = r.ID_INSCRIPTION
          JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
          WHERE e.CNE = :cne AND r.PUBLIE = 'O') AS NB_RESULTATS_PUBLIES
       FROM DUAL`,
      { cne }
    );

    // Strictly return ONLY published results (PUBLIE = 'O')
    const publishedResultsRes = await executeQuery(
      `SELECT
         r.ID_RESULTAT,
         r.ID_INSCRIPTION,
         i.ANNEE_UNIV,
         f.CODE_FILIERE,
         f.NOM_FILIERE,
         r.MOYENNE,
         r.NB_MODULES_VALIDES,
         r.DECISION,
         r.RANG,
         TO_CHAR(r.DATE_CALCUL, 'YYYY-MM-DD') AS DATE_CALCUL
       FROM RESULTATS r
       JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = r.ID_INSCRIPTION
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       WHERE e.CNE = :cne
         AND r.PUBLIE = 'O'
       ORDER BY i.ANNEE_UNIV DESC`,
      { cne }
    );

    return res.json({
      ok: true,
      etudiant: profilRes.rows[0],
      inscriptions: inscriptionsRes.rows,
      stats: statsRes.rows[0],
      resultatsPublies: publishedResultsRes.rows,
    });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de charger votre tableau de bord.');
  }
}

/**
 * GET /api/etudiant/profil
 */
async function getStudentProfil(req, res) {
  const cne = ensureStudentCne(req, res);
  if (!cne) return undefined;

  try {
    const result = await executeQuery(
      `SELECT
         ID_ETUDIANT, CNE, NOM, PRENOM,
         TO_CHAR(DATE_NAISSANCE, 'YYYY-MM-DD') AS DATE_NAISSANCE,
         EMAIL, TELEPHONE,
         TO_CHAR(DATE_CREATION, 'YYYY-MM-DD') AS DATE_CREATION
       FROM ETUDIANTS
       WHERE CNE = :cne`,
      { cne }
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ ok: false, message: 'Profil etudiant introuvable.' });
    }

    return res.json({ ok: true, etudiant: result.rows[0] });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de charger votre profil.');
  }
}

/**
 * GET /api/etudiant/inscriptions
 */
async function getStudentInscriptions(req, res) {
  const cne = ensureStudentCne(req, res);
  if (!cne) return undefined;

  try {
    const result = await executeQuery(
      `SELECT
         i.ID_INSCRIPTION,
         i.ID_FILIERE,
         f.CODE_FILIERE,
         f.NOM_FILIERE,
         f.DESCRIPTION,
         i.ANNEE_UNIV,
         TO_CHAR(i.DATE_INSCRIPTION, 'YYYY-MM-DD') AS DATE_INSCRIPTION,
         i.STATUT
       FROM INSCRIPTIONS i
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       WHERE e.CNE = :cne
       ORDER BY i.ANNEE_UNIV DESC`,
      { cne }
    );

    return res.json({ ok: true, inscriptions: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de charger vos inscriptions.');
  }
}

/**
 * GET /api/etudiant/modules
 */
async function getStudentModules(req, res) {
  const cne = ensureStudentCne(req, res);
  if (!cne) return undefined;

  try {
    const idInscription = req.query.idInscription
      ? parsePositiveInt(req.query.idInscription)
      : null;
    const idSemestre = req.query.idSemestre ? parsePositiveInt(req.query.idSemestre) : null;

    if (req.query.idInscription && !idInscription) {
      return res.status(400).json({ ok: false, message: 'Filtre idInscription invalide.' });
    }
    if (req.query.idSemestre && !idSemestre) {
      return res.status(400).json({ ok: false, message: 'Filtre idSemestre invalide.' });
    }

    const conditions = ['e.CNE = :cne'];
    const binds = { cne };

    if (idInscription) {
      conditions.push('i.ID_INSCRIPTION = :idInscription');
      binds.idInscription = idInscription;
    }
    if (idSemestre) {
      conditions.push('m.ID_SEMESTRE = :idSemestre');
      binds.idSemestre = idSemestre;
    }

    const result = await executeQuery(
      `SELECT
         i.ID_INSCRIPTION,
         i.ANNEE_UNIV,
         i.STATUT,
         f.CODE_FILIERE,
         f.NOM_FILIERE,
         m.ID_MODULE,
         m.CODE_MODULE,
         m.NOM_MODULE,
         m.COEFFICIENT,
         s.ID_SEMESTRE,
         s.CODE_SEMESTRE,
         s.LIBELLE AS LIBELLE_SEMESTRE
       FROM INSCRIPTIONS i
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       JOIN MODULES m ON m.ID_FILIERE = i.ID_FILIERE
       JOIN SEMESTRES s ON s.ID_SEMESTRE = m.ID_SEMESTRE
       WHERE ${conditions.join(' AND ')}
       ORDER BY i.ANNEE_UNIV DESC, s.CODE_SEMESTRE, m.CODE_MODULE`,
      binds
    );

    return res.json({ ok: true, modules: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de charger vos modules.');
  }
}

/**
 * GET /api/etudiant/notes
 */
async function getStudentNotes(req, res) {
  const cne = ensureStudentCne(req, res);
  if (!cne) return undefined;

  try {
    const idInscription = req.query.idInscription
      ? parsePositiveInt(req.query.idInscription)
      : null;
    const idSemestre = req.query.idSemestre ? parsePositiveInt(req.query.idSemestre) : null;
    const sessionEval = req.query.sessionEval
      ? cleanStr(req.query.sessionEval, 10).toUpperCase()
      : '';

    const conditions = ['e.CNE = :cne'];
    const binds = { cne };

    if (idInscription) {
      conditions.push('i.ID_INSCRIPTION = :idInscription');
      binds.idInscription = idInscription;
    }
    if (idSemestre) {
      conditions.push('m.ID_SEMESTRE = :idSemestre');
      binds.idSemestre = idSemestre;
    }
    if (sessionEval && ['NORMALE', 'RATTRAPAGE'].includes(sessionEval)) {
      conditions.push('n.SESSION_EVAL = :sessionEval');
      binds.sessionEval = sessionEval;
    }

    const result = await executeQuery(
      `SELECT
         n.ID_NOTE,
         n.ID_INSCRIPTION,
         i.ANNEE_UNIV,
         f.CODE_FILIERE,
         f.NOM_FILIERE,
         m.ID_MODULE,
         m.CODE_MODULE,
         m.NOM_MODULE,
         m.COEFFICIENT,
         s.ID_SEMESTRE,
         s.CODE_SEMESTRE,
         s.LIBELLE AS LIBELLE_SEMESTRE,
         n.SESSION_EVAL,
         n.VALEUR_NOTE,
         TO_CHAR(n.DATE_SAISIE, 'YYYY-MM-DD') AS DATE_SAISIE
       FROM NOTES n
       JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = n.ID_INSCRIPTION
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       JOIN MODULES m ON m.ID_MODULE = n.ID_MODULE
       JOIN SEMESTRES s ON s.ID_SEMESTRE = m.ID_SEMESTRE
       WHERE ${conditions.join(' AND ')}
       ORDER BY i.ANNEE_UNIV DESC, s.CODE_SEMESTRE, m.CODE_MODULE, n.SESSION_EVAL`,
      binds
    );

    return res.json({ ok: true, notes: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de charger vos notes.');
  }
}

/**
 * GET /api/etudiant/resultats
 * Strictly returns ONLY published results (PUBLIE = 'O').
 * Unpublished results (PUBLIE = 'N') are completely hidden.
 */
async function getStudentResultats(req, res) {
  const cne = ensureStudentCne(req, res);
  if (!cne) return undefined;

  try {
    const result = await executeQuery(
      `SELECT
         r.ID_RESULTAT,
         r.ID_INSCRIPTION,
         i.ANNEE_UNIV,
         f.CODE_FILIERE,
         f.NOM_FILIERE,
         r.MOYENNE,
         r.NB_MODULES_VALIDES,
         r.DECISION,
         r.RANG,
         r.PUBLIE,
         TO_CHAR(r.DATE_CALCUL, 'YYYY-MM-DD') AS DATE_CALCUL
       FROM RESULTATS r
       JOIN INSCRIPTIONS i ON i.ID_INSCRIPTION = r.ID_INSCRIPTION
       JOIN ETUDIANTS e ON e.ID_ETUDIANT = i.ID_ETUDIANT
       JOIN FILIERES f ON f.ID_FILIERE = i.ID_FILIERE
       WHERE e.CNE = :cne
         AND r.PUBLIE = 'O'
       ORDER BY i.ANNEE_UNIV DESC`,
      { cne }
    );

    return res.json({ ok: true, resultats: result.rows });
  } catch (err) {
    return handleOracleError(res, err, 'Impossible de charger vos resultats.');
  }
}

module.exports = {
  getStudentDashboard,
  getStudentProfil,
  getStudentInscriptions,
  getStudentModules,
  getStudentNotes,
  getStudentResultats,
};
```

## `backend/middleware/auth.js`

```javascript
const jwt = require('jsonwebtoken');
const { executeQuery } = require('../config/db');

/**
 * Verify JWT Bearer token and load current user + password-change status from Oracle.
 */
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        ok: false,
        message: 'Authentification requise. Jeton manquant.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        ok: false,
        message: 'Jeton d authentification invalide.',
      });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const result = await executeQuery(
      `SELECT
         u.ID_USER,
         u.USERNAME,
         u.CNE,
         u.ROLE,
         u.EMAIL,
         ac.MUST_CHANGE_PWD
       FROM UTILISATEURS u
       JOIN AUTH_CREDENTIALS ac ON ac.ID_USER = u.ID_USER
       WHERE u.ID_USER = :idUser`,
      { idUser: payload.idUser }
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        ok: false,
        message: 'Compte utilisateur introuvable.',
      });
    }

    const row = result.rows[0];
    req.user = {
      idUser: row.ID_USER,
      username: row.USERNAME,
      cne: row.CNE || null,
      role: row.ROLE,
      email: row.EMAIL || null,
      mustChangePassword: row.MUST_CHANGE_PWD === 'O',
    };

    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        ok: false,
        message: 'Session expiree ou jeton invalide. Veuillez vous reconnecter.',
      });
    }
    return res.status(500).json({
      ok: false,
      message: 'Erreur interne lors de la verification de session.',
    });
  }
}

/**
 * Block access to application resources until temporary password has been changed.
 */
function requirePasswordChanged(req, res, next) {
  if (req.user && req.user.mustChangePassword) {
    return res.status(403).json({
      ok: false,
      code: 'MUST_CHANGE_PASSWORD',
      message:
        'Changement de mot de passe requis. Veuillez modifier votre mot de passe temporaire.',
    });
  }
  return next();
}

/**
 * Restrict route access to specific user roles ('ADMIN', 'ETUDIANT').
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        ok: false,
        message: 'Acces refuse pour ce role.',
      });
    }
    return next();
  };
}

module.exports = {
  requireAuth,
  requirePasswordChanged,
  requireRole,
};
```

## `backend/package.json`

```json
{
  "name": "gestion-scolarite-backend",
  "version": "1.0.0",
  "description": "Backend API for Gestion de Scolarite (Oracle 21c XE)",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test:db": "node scripts/testDb.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "jsonwebtoken": "^9.0.2",
    "oracledb": "^6.7.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.9"
  }
}
```

## `backend/routes/admin.routes.js`

```javascript
const express = require('express');
const {
  requireAuth,
  requirePasswordChanged,
  requireRole,
} = require('../middleware/auth');
const { getDashboardStats } = require('../controllers/admin/dashboard.controller');
const {
  listEtudiants,
  getEtudiantById,
  createEtudiant,
  updateEtudiant,
  deleteEtudiant,
} = require('../controllers/admin/etudiants.controller');
const {
  listFilieres,
  createFiliere,
  updateFiliere,
  deleteFiliere,
  listSemestres,
  createSemestre,
  updateSemestre,
  deleteSemestre,
  listModules,
  createModule,
  updateModule,
  deleteModule,
} = require('../controllers/admin/academics.controller');
const {
  listInscriptions,
  createInscription,
  updateInscription,
  deleteInscription,
  listNotes,
  listHistoriqueNotes,
  saveNote,
  updateNote,
  deleteNote,
  listResultats,
  genererResultats,
  togglePublishResultat,
} = require('../controllers/admin/scolarite.controller');

const router = express.Router();

// Protect all /api/admin/* endpoints
router.use(requireAuth, requirePasswordChanged, requireRole('ADMIN'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Etudiants
router.get('/etudiants', listEtudiants);
router.get('/etudiants/:id', getEtudiantById);
router.post('/etudiants', createEtudiant);
router.put('/etudiants/:id', updateEtudiant);
router.delete('/etudiants/:id', deleteEtudiant);

// Filieres
router.get('/filieres', listFilieres);
router.post('/filieres', createFiliere);
router.put('/filieres/:id', updateFiliere);
router.delete('/filieres/:id', deleteFiliere);

// Semestres
router.get('/semestres', listSemestres);
router.post('/semestres', createSemestre);
router.put('/semestres/:id', updateSemestre);
router.delete('/semestres/:id', deleteSemestre);

// Modules
router.get('/modules', listModules);
router.post('/modules', createModule);
router.put('/modules/:id', updateModule);
router.delete('/modules/:id', deleteModule);

// Inscriptions
router.get('/inscriptions', listInscriptions);
router.post('/inscriptions', createInscription);
router.put('/inscriptions/:id', updateInscription);
router.delete('/inscriptions/:id', deleteInscription);

// Notes & Historique
router.get('/notes', listNotes);
router.get('/notes/historique', listHistoriqueNotes);
router.post('/notes', saveNote);
router.put('/notes/:id', updateNote);
router.delete('/notes/:id', deleteNote);

// Resultats & Publication
router.get('/resultats', listResultats);
router.post('/resultats/generer', genererResultats);
router.patch('/resultats/:id/publish', togglePublishResultat);

module.exports = router;
```

## `backend/routes/auth.routes.js`

```javascript
const express = require('express');
const { login, me, changePassword } = require('../controllers/auth.controller');
const {
  requireAuth,
  requirePasswordChanged,
  requireRole,
} = require('../middleware/auth');

const router = express.Router();

router.post('/login', login);
router.get('/me', requireAuth, me);
router.post('/change-password', requireAuth, changePassword);

// Protected verification endpoint to test ADMIN role + password-change enforcement
router.get(
  '/admin-check',
  requireAuth,
  requirePasswordChanged,
  requireRole('ADMIN'),
  (req, res) => {
    res.json({
      ok: true,
      message: 'Acces ADMIN autorise.',
      user: {
        idUser: req.user.idUser,
        username: req.user.username,
        role: req.user.role,
      },
    });
  }
);

module.exports = router;
```

## `backend/routes/etudiant.routes.js`

```javascript
const express = require('express');
const {
  requireAuth,
  requirePasswordChanged,
  requireRole,
} = require('../middleware/auth');
const {
  getStudentDashboard,
  getStudentProfil,
  getStudentInscriptions,
  getStudentModules,
  getStudentNotes,
  getStudentResultats,
} = require('../controllers/etudiant/etudiant.controller');

const router = express.Router();

// Protect all /api/etudiant/* endpoints
router.use(requireAuth, requirePasswordChanged, requireRole('ETUDIANT'));

router.get('/dashboard', getStudentDashboard);
router.get('/profil', getStudentProfil);
router.get('/inscriptions', getStudentInscriptions);
router.get('/modules', getStudentModules);
router.get('/notes', getStudentNotes);
router.get('/resultats', getStudentResultats);

module.exports = router;
```

## `backend/scripts/initAuthCredentials.js`

```javascript
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { initPool, closePool, getConnection } = require('../config/db');

const BCRYPT_ROUNDS = 12;
const OUTPUT_FILE = path.resolve(__dirname, '../.initial-credentials.json');
const TEMP_OUTPUT_FILE = path.resolve(__dirname, '../.initial-credentials.json.tmp');

const CREATE_TABLE_SQL = `
CREATE TABLE AUTH_CREDENTIALS (
    ID_CREDENTIAL   NUMBER GENERATED BY DEFAULT ON NULL AS IDENTITY PRIMARY KEY,
    ID_USER         NUMBER NOT NULL,
    PASSWORD_HASH   VARCHAR2(255) NOT NULL,
    MUST_CHANGE_PWD CHAR(1) DEFAULT 'N' NOT NULL,
    CREATED_AT      DATE DEFAULT SYSDATE NOT NULL,
    UPDATED_AT      DATE DEFAULT SYSDATE NOT NULL,
    CONSTRAINT UQ_AUTH_CRED_USER UNIQUE (ID_USER),
    CONSTRAINT CK_AUTH_MUST_CHANGE CHECK (MUST_CHANGE_PWD IN ('O', 'N')),
    CONSTRAINT FK_AUTH_CRED_USER FOREIGN KEY (ID_USER)
        REFERENCES UTILISATEURS (ID_USER)
        ON DELETE CASCADE
)`.trim();

const INSERT_CRED_SQL = `
INSERT INTO AUTH_CREDENTIALS (ID_USER, PASSWORD_HASH, MUST_CHANGE_PWD)
SELECT :idUser, :passwordHash, 'O'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM AUTH_CREDENTIALS WHERE ID_USER = :idUser
)`.trim();

/**
 * Generate a cryptographically secure random password with mixed character classes.
 */
function generateStrongPassword(length = 12) {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%!&*?';
  const all = upper + lower + digits + symbols;

  const chars = [
    upper[crypto.randomInt(upper.length)],
    lower[crypto.randomInt(lower.length)],
    digits[crypto.randomInt(digits.length)],
    symbols[crypto.randomInt(symbols.length)],
  ];

  for (let i = chars.length; i < length; i += 1) {
    chars.push(all[crypto.randomInt(all.length)]);
  }

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

/**
 * Write credentials file atomically and verify it parses cleanly before DB commit.
 */
function writeAndVerifyCredentialsFile(newlyGenerated) {
  let existingUsers = [];
  if (fs.existsSync(OUTPUT_FILE)) {
    const rawExisting = fs.readFileSync(OUTPUT_FILE, 'utf8');
    const parsedExisting = JSON.parse(rawExisting);
    if (Array.isArray(parsedExisting.users)) {
      existingUsers = parsedExisting.users;
    }
  }

  const existingIds = new Set(existingUsers.map((u) => u.idUser));
  const mergedUsers = [
    ...existingUsers,
    ...newlyGenerated.filter((u) => !existingIds.has(u.idUser)),
  ];

  const payload = {
    warning:
      'CONFIDENTIEL - Mots de passe temporaires a usage unique. Ne supprimez ce fichier qu apres confirmation des tests de connexion.',
    generatedAt: new Date().toISOString(),
    users: mergedUsers,
  };

  const serialized = JSON.stringify(payload, null, 2);
  fs.writeFileSync(TEMP_OUTPUT_FILE, serialized, { encoding: 'utf8' });

  // Read back and verify every newly generated entry is intact
  const verified = JSON.parse(fs.readFileSync(TEMP_OUTPUT_FILE, 'utf8'));
  if (!Array.isArray(verified.users)) {
    throw new Error('Verification du fichier temporaire echouee : structure invalide.');
  }

  const verifiedMap = new Map(verified.users.map((u) => [u.idUser, u]));
  for (const entry of newlyGenerated) {
    const found = verifiedMap.get(entry.idUser);
    if (!found || found.temporaryPassword !== entry.temporaryPassword) {
      throw new Error(`Verification echouee pour ID_USER=${entry.idUser}.`);
    }
  }

  fs.renameSync(TEMP_OUTPUT_FILE, OUTPUT_FILE);
}

async function run() {
  let connection;
  try {
    await initPool();
    connection = await getConnection();

    // 1. Verify AUTH_CREDENTIALS does not already exist
    const tableCheck = await connection.execute(
      `SELECT COUNT(*) AS CNT FROM USER_TABLES WHERE TABLE_NAME = 'AUTH_CREDENTIALS'`
    );
    const exists = tableCheck.rows[0].CNT > 0;

    if (!exists) {
      await connection.execute(CREATE_TABLE_SQL);
      console.log('Table AUTH_CREDENTIALS creee avec succes.');
    } else {
      console.log('La table AUTH_CREDENTIALS existe deja (aucune modification DDL).');
    }

    // 2. Read existing users without modifying UTILISATEURS
    const usersRes = await connection.execute(
      `SELECT ID_USER, USERNAME, CNE, ROLE, EMAIL
       FROM UTILISATEURS
       ORDER BY ID_USER`
    );

    const generated = [];

    // 3. Insert only users missing from AUTH_CREDENTIALS (inside uncommitted transaction)
    for (const user of usersRes.rows) {
      const credCheck = await connection.execute(
        `SELECT COUNT(*) AS CNT FROM AUTH_CREDENTIALS WHERE ID_USER = :idUser`,
        { idUser: user.ID_USER }
      );

      if (credCheck.rows[0].CNT > 0) {
        continue;
      }

      const pwdLength = user.ROLE === 'ADMIN' ? 16 : 12;
      const tempPassword = generateStrongPassword(pwdLength);
      const passwordHash = await bcrypt.hash(tempPassword, BCRYPT_ROUNDS);

      const insertRes = await connection.execute(
        INSERT_CRED_SQL,
        {
          idUser: user.ID_USER,
          passwordHash,
        },
        { autoCommit: false }
      );

      if (insertRes.rowsAffected === 1) {
        generated.push({
          idUser: user.ID_USER,
          username: user.USERNAME,
          cne: user.CNE || null,
          role: user.ROLE,
          loginIdentifier: user.ROLE === 'ADMIN' ? user.USERNAME : user.EMAIL,
          temporaryPassword: tempPassword,
          mustChangePassword: true,
        });
      }
    }

    // 4. Write & verify .initial-credentials.json BEFORE committing the DB transaction
    if (generated.length > 0) {
      writeAndVerifyCredentialsFile(generated);
      await connection.commit();
      console.log(
        `${generated.length} identifiants initialises et valides dans AUTH_CREDENTIALS et .initial-credentials.json.`
      );
    } else {
      await connection.rollback();
      console.log('Tous les utilisateurs possedent deja des identifiants. Aucune modification effectuee.');
    }
  } catch (err) {
    if (fs.existsSync(TEMP_OUTPUT_FILE)) {
      try {
        fs.unlinkSync(TEMP_OUTPUT_FILE);
      } catch (_) {
        // Ignore cleanup failure
      }
    }
    if (connection) {
      try {
        await connection.rollback();
        console.error('Transaction annulee (ROLLBACK) suite a une erreur.');
      } catch (_) {
        // Ignore rollback failure
      }
    }
    console.error('Erreur lors de l initialisation :', err.message);
    process.exitCode = 1;
  } finally {
    if (connection) {
      await connection.close();
    }
    await closePool();
  }
}

run();
```

## `backend/scripts/rotateAdminTempPassword.js`

```javascript
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { initPool, closePool, getConnection } = require('../config/db');

const BCRYPT_ROUNDS = 12;
const CRED_FILE = path.resolve(__dirname, '../.initial-credentials.json');
const TEMP_FILE = path.resolve(__dirname, '../.initial-credentials.json.tmp');

function generateStrongPassword(length = 16) {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%!&*?';
  const all = upper + lower + digits + symbols;

  const chars = [
    upper[crypto.randomInt(upper.length)],
    lower[crypto.randomInt(lower.length)],
    digits[crypto.randomInt(digits.length)],
    symbols[crypto.randomInt(symbols.length)],
  ];

  for (let i = chars.length; i < length; i += 1) {
    chars.push(all[crypto.randomInt(all.length)]);
  }

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

async function rotateAdminTempPassword() {
  let connection;
  try {
    await initPool();
    connection = await getConnection();

    const adminRes = await connection.execute(
      `SELECT u.ID_USER, u.USERNAME, u.ROLE
       FROM UTILISATEURS u
       WHERE u.ROLE = 'ADMIN' AND UPPER(u.USERNAME) = 'ADMIN'`
    );

    if (adminRes.rows.length !== 1) {
      throw new Error('Compte ADMIN introuvable dans UTILISATEURS.');
    }

    const admin = adminRes.rows[0];
    const newTempPassword = generateStrongPassword(16);
    const newHash = await bcrypt.hash(newTempPassword, BCRYPT_ROUNDS);

    const updateRes = await connection.execute(
      `UPDATE AUTH_CREDENTIALS
       SET PASSWORD_HASH = :passwordHash,
           MUST_CHANGE_PWD = 'O',
           UPDATED_AT = SYSDATE
       WHERE ID_USER = :idUser`,
      {
        passwordHash: newHash,
        idUser: admin.ID_USER,
      },
      { autoCommit: false }
    );

    if (updateRes.rowsAffected !== 1) {
      throw new Error('Aucune ligne mise a jour dans AUTH_CREDENTIALS pour ADMIN.');
    }

    if (!fs.existsSync(CRED_FILE)) {
      throw new Error('Le fichier .initial-credentials.json est introuvable.');
    }

    const parsed = JSON.parse(fs.readFileSync(CRED_FILE, 'utf8'));
    if (!Array.isArray(parsed.users)) {
      throw new Error('Format invalide dans .initial-credentials.json.');
    }

    let updatedFileEntry = false;
    parsed.generatedAt = new Date().toISOString();
    parsed.users = parsed.users.map((entry) => {
      if (entry.idUser === admin.ID_USER) {
        updatedFileEntry = true;
        return {
          ...entry,
          temporaryPassword: newTempPassword,
          mustChangePassword: true,
        };
      }
      return entry;
    });

    if (!updatedFileEntry) {
      parsed.users.unshift({
        idUser: admin.ID_USER,
        username: admin.USERNAME,
        cne: null,
        role: admin.ROLE,
        loginIdentifier: admin.USERNAME,
        temporaryPassword: newTempPassword,
        mustChangePassword: true,
      });
    }

    fs.writeFileSync(TEMP_FILE, JSON.stringify(parsed, null, 2), { encoding: 'utf8' });
    const verifyParsed = JSON.parse(fs.readFileSync(TEMP_FILE, 'utf8'));
    const verifyAdmin = verifyParsed.users.find((u) => u.idUser === admin.ID_USER);
    if (!verifyAdmin || verifyAdmin.temporaryPassword !== newTempPassword) {
      throw new Error('Verification du fichier .initial-credentials.json echouee.');
    }

    fs.renameSync(TEMP_FILE, CRED_FILE);
    await connection.commit();

    console.log(
      'Nouveau mot de passe temporaire ADMIN genere, hashe dans AUTH_CREDENTIALS et sauvegarde dans .initial-credentials.json.'
    );
  } catch (err) {
    if (fs.existsSync(TEMP_FILE)) {
      try {
        fs.unlinkSync(TEMP_FILE);
      } catch (_) {
        // Ignore
      }
    }
    if (connection) {
      try {
        await connection.rollback();
      } catch (_) {
        // Ignore
      }
    }
    console.error('Erreur lors de la rotation du mot de passe ADMIN :', err.message);
    process.exitCode = 1;
  } finally {
    if (connection) {
      await connection.close();
    }
    await closePool();
  }
}

rotateAdminTempPassword();
```

## `backend/scripts/testDb.js`

```javascript
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { initPool, closePool, executeQuery } = require('../config/db');

async function testConnection() {
  try {
    console.log('Initialisation du pool Oracle...');
    await initPool();

    const infoResult = await executeQuery(
      `SELECT
         USER AS CURRENT_USER,
         SYS_CONTEXT('USERENV', 'CON_NAME') AS PDB_NAME,
         TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS SERVER_TIME
       FROM DUAL`
    );

    console.log('Connexion Oracle reussie :', infoResult.rows[0]);

    const tablesResult = await executeQuery(
      `SELECT TABLE_NAME
       FROM USER_TABLES
       ORDER BY TABLE_NAME`
    );

    console.log(
      'Tables detectees :',
      tablesResult.rows.map((r) => r.TABLE_NAME).join(', ')
    );
  } catch (err) {
    console.error('Erreur de connexion Oracle :', err.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}

testConnection();
```

## `backend/server.js`

```javascript
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const { initPool, closePool, executeQuery } = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const etudiantRoutes = require('./routes/etudiant.routes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// Read-only health check endpoint to verify API + Oracle DB connectivity
app.get('/api/health', async (req, res) => {
  try {
    const result = await executeQuery(
      `SELECT
         'OK' AS STATUS,
         USER AS DB_USER,
         SYS_CONTEXT('USERENV', 'CON_NAME') AS PDB_NAME
       FROM DUAL`
    );
    res.json({
      ok: true,
      api: 'Gestion de Scolarite API',
      database: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      message: 'Impossible de se connecter a la base Oracle.',
    });
  }
});

// Application routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/etudiant', etudiantRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    message: 'Route introuvable.',
  });
});

// Global error handler (never expose passwords or internal stack traces)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      ok: false,
      message: 'Corps JSON invalide.',
    });
  }
  return res.status(500).json({
    ok: false,
    message: 'Erreur interne du serveur.',
  });
});

async function startServer() {
  try {
    await initPool();
    console.log('Pool de connexions Oracle pret.');

    const server = app.listen(PORT, () => {
      console.log(`Serveur backend demarre sur http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      console.log('Arret du serveur...');
      server.close(async () => {
        await closePool();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Echec du demarrage du serveur :', err.message);
    process.exit(1);
  }
}

startServer();
```

## `backend/utils/oracleErrors.js`

```javascript
/**
 * Map Oracle database errors to safe, user-friendly French HTTP responses
 * without exposing raw SQL or internal database details.
 */
function handleOracleError(res, err, fallbackMessage = 'Erreur lors de l operation.') {
  const errorNum = err && typeof err.errorNum === 'number' ? err.errorNum : null;

  if (errorNum === 1) {
    return res.status(409).json({
      ok: false,
      message: 'Un enregistrement avec ces valeurs uniques existe deja.',
    });
  }

  if (errorNum === 2291) {
    return res.status(400).json({
      ok: false,
      message: 'Reference invalide : l element parent associe est introuvable.',
    });
  }

  if (errorNum === 2292) {
    return res.status(409).json({
      ok: false,
      message:
        'Suppression impossible : cet element est utilise par d autres enregistrements.',
    });
  }

  if (errorNum === 2290) {
    return res.status(400).json({
      ok: false,
      message: 'Les donnees ne respectent pas les regles de validation.',
    });
  }

  if (errorNum && errorNum >= 20000 && errorNum <= 20999) {
    const cleanMsg = String(err.message || '')
      .split('\n')[0]
      .replace(/^ORA-\d+:\s*/, '')
      .trim();
    return res.status(400).json({
      ok: false,
      message: cleanMsg || 'Regle metier Oracle non respectee.',
    });
  }

  return res.status(500).json({
    ok: false,
    message: fallbackMessage,
  });
}

module.exports = { handleOracleError };
```

## `backend/utils/validators.js`

```javascript
function parsePositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}

function cleanStr(value, maxLen) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (maxLen && trimmed.length > maxLen) {
    return trimmed.slice(0, maxLen);
  }
  return trimmed;
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidIsoDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    return false;
  }
  const d = new Date(`${dateStr.trim()}T00:00:00Z`);
  return !Number.isNaN(d.getTime());
}

function isValidAnneeUniv(annee) {
  return typeof annee === 'string' && /^\d{4}\/\d{4}$/.test(annee.trim());
}

module.exports = {
  parsePositiveInt,
  cleanStr,
  isValidEmail,
  isValidIsoDate,
  isValidAnneeUniv,
};
```

## `documentation/GUIDE_DE_TEST.md`

````markdown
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
````

## `documentation/sql/01_sequences.sql`

```sql
CREATE SEQUENCE  "SCOLARITE"."SEQ_ETUDIANTS"  MINVALUE 1 MAXVALUE 9999999999999999999999999999 INCREMENT BY 1 START WITH 21 NOCACHE  NOORDER  NOCYCLE  NOKEEP  NOSCALE  GLOBAL ;

CREATE SEQUENCE  "SCOLARITE"."SEQ_FILIERES"  MINVALUE 1 MAXVALUE 9999999999999999999999999999 INCREMENT BY 1 START WITH 5 NOCACHE  NOORDER  NOCYCLE  NOKEEP  NOSCALE  GLOBAL ;

CREATE SEQUENCE  "SCOLARITE"."SEQ_HISTORIQUE"  MINVALUE 1 MAXVALUE 9999999999999999999999999999 INCREMENT BY 1 START WITH 2 NOCACHE  NOORDER  NOCYCLE  NOKEEP  NOSCALE  GLOBAL ;

CREATE SEQUENCE  "SCOLARITE"."SEQ_INSCRIPTIONS"  MINVALUE 1 MAXVALUE 9999999999999999999999999999 INCREMENT BY 1 START WITH 21 NOCACHE  NOORDER  NOCYCLE  NOKEEP  NOSCALE  GLOBAL ;

CREATE SEQUENCE  "SCOLARITE"."SEQ_MODULES"  MINVALUE 1 MAXVALUE 9999999999999999999999999999 INCREMENT BY 1 START WITH 44 NOCACHE  NOORDER  NOCYCLE  NOKEEP  NOSCALE  GLOBAL ;

CREATE SEQUENCE  "SCOLARITE"."SEQ_NOTES"  MINVALUE 1 MAXVALUE 9999999999999999999999999999 INCREMENT BY 1 START WITH 254 NOCACHE  NOORDER  NOCYCLE  NOKEEP  NOSCALE  GLOBAL ;

CREATE SEQUENCE  "SCOLARITE"."SEQ_RESULTATS"  MINVALUE 1 MAXVALUE 9999999999999999999999999999 INCREMENT BY 1 START WITH 20 NOCACHE  NOORDER  NOCYCLE  NOKEEP  NOSCALE  GLOBAL ;

CREATE SEQUENCE  "SCOLARITE"."SEQ_SEMESTRES"  MINVALUE 1 MAXVALUE 9999999999999999999999999999 INCREMENT BY 1 START WITH 4 NOCACHE  NOORDER  NOCYCLE  NOKEEP  NOSCALE  GLOBAL ;
```

## `documentation/sql/02_existing_tables.sql`

```sql
CREATE TABLE "SCOLARITE"."FILIERES" 
   (	"ID_FILIERE" NUMBER DEFAULT "SCOLARITE"."SEQ_FILIERES"."NEXTVAL", 
	"CODE_FILIERE" VARCHAR2(10) NOT NULL ENABLE, 
	"NOM_FILIERE" VARCHAR2(100) NOT NULL ENABLE, 
	"DESCRIPTION" VARCHAR2(300), 
	 CONSTRAINT "PK_FILIERES" PRIMARY KEY ("ID_FILIERE")
  USING INDEX  ENABLE, 
	 CONSTRAINT "UQ_FILIERES_CODE" UNIQUE ("CODE_FILIERE")
  USING INDEX  ENABLE
   ) ;

CREATE TABLE "SCOLARITE"."SEMESTRES" 
   (	"ID_SEMESTRE" NUMBER DEFAULT "SCOLARITE"."SEQ_SEMESTRES"."NEXTVAL", 
	"CODE_SEMESTRE" VARCHAR2(5) NOT NULL ENABLE, 
	"LIBELLE" VARCHAR2(50) NOT NULL ENABLE, 
	 CONSTRAINT "PK_SEMESTRES" PRIMARY KEY ("ID_SEMESTRE")
  USING INDEX  ENABLE, 
	 CONSTRAINT "UQ_SEMESTRES_CODE" UNIQUE ("CODE_SEMESTRE")
  USING INDEX  ENABLE
   ) ;

CREATE TABLE "SCOLARITE"."ETUDIANTS" 
   (	"ID_ETUDIANT" NUMBER DEFAULT "SCOLARITE"."SEQ_ETUDIANTS"."NEXTVAL", 
	"CNE" VARCHAR2(15) NOT NULL ENABLE, 
	"NOM" VARCHAR2(50) NOT NULL ENABLE, 
	"PRENOM" VARCHAR2(50) NOT NULL ENABLE, 
	"DATE_NAISSANCE" DATE NOT NULL ENABLE, 
	"EMAIL" VARCHAR2(100) NOT NULL ENABLE, 
	"TELEPHONE" VARCHAR2(20), 
	"DATE_CREATION" DATE DEFAULT SYSDATE NOT NULL ENABLE, 
	 CONSTRAINT "CK_ETUDIANTS_EMAIL" CHECK (email LIKE '%@%') ENABLE, 
	 CONSTRAINT "PK_ETUDIANTS" PRIMARY KEY ("ID_ETUDIANT")
  USING INDEX  ENABLE, 
	 CONSTRAINT "UQ_ETUDIANTS_CNE" UNIQUE ("CNE")
  USING INDEX  ENABLE, 
	 CONSTRAINT "UQ_ETUDIANTS_EMAIL" UNIQUE ("EMAIL")
  USING INDEX  ENABLE
   ) ;

CREATE TABLE "SCOLARITE"."MODULES" 
   (	"ID_MODULE" NUMBER DEFAULT "SCOLARITE"."SEQ_MODULES"."NEXTVAL", 
	"CODE_MODULE" VARCHAR2(10) NOT NULL ENABLE, 
	"NOM_MODULE" VARCHAR2(100) NOT NULL ENABLE, 
	"COEFFICIENT" NUMBER(3,1) DEFAULT 1 NOT NULL ENABLE, 
	"ID_FILIERE" NUMBER NOT NULL ENABLE, 
	"ID_SEMESTRE" NUMBER NOT NULL ENABLE, 
	 CONSTRAINT "CK_MODULES_COEF" CHECK (coefficient > 0) ENABLE, 
	 CONSTRAINT "PK_MODULES" PRIMARY KEY ("ID_MODULE")
  USING INDEX  ENABLE, 
	 CONSTRAINT "UQ_MODULES_CODE" UNIQUE ("CODE_MODULE")
  USING INDEX  ENABLE, 
	 CONSTRAINT "FK_MODULES_FIL" FOREIGN KEY ("ID_FILIERE")
	  REFERENCES "SCOLARITE"."FILIERES" ("ID_FILIERE") ENABLE, 
	 CONSTRAINT "FK_MODULES_SEM" FOREIGN KEY ("ID_SEMESTRE")
	  REFERENCES "SCOLARITE"."SEMESTRES" ("ID_SEMESTRE") ENABLE
   ) ;

CREATE TABLE "SCOLARITE"."INSCRIPTIONS" 
   (	"ID_INSCRIPTION" NUMBER DEFAULT "SCOLARITE"."SEQ_INSCRIPTIONS"."NEXTVAL", 
	"ID_ETUDIANT" NUMBER NOT NULL ENABLE, 
	"ID_FILIERE" NUMBER NOT NULL ENABLE, 
	"ANNEE_UNIV" VARCHAR2(9) NOT NULL ENABLE, 
	"DATE_INSCRIPTION" DATE DEFAULT SYSDATE NOT NULL ENABLE, 
	"STATUT" VARCHAR2(10) DEFAULT 'ACTIVE' NOT NULL ENABLE, 
	 CONSTRAINT "CK_INSC_ANNEE" CHECK (REGEXP_LIKE(annee_univ, '^[0-9]{4}/[0-9]{4}$')) ENABLE, 
	 CONSTRAINT "CK_INSC_STATUT" CHECK (statut IN ('ACTIVE','ANNULEE')) ENABLE, 
	 CONSTRAINT "PK_INSCRIPTIONS" PRIMARY KEY ("ID_INSCRIPTION")
  USING INDEX  ENABLE, 
	 CONSTRAINT "UQ_INSC_ETU_ANNEE" UNIQUE ("ID_ETUDIANT", "ANNEE_UNIV")
  USING INDEX  ENABLE, 
	 CONSTRAINT "FK_INSC_ETUDIANT" FOREIGN KEY ("ID_ETUDIANT")
	  REFERENCES "SCOLARITE"."ETUDIANTS" ("ID_ETUDIANT") ENABLE, 
	 CONSTRAINT "FK_INSC_FILIERE" FOREIGN KEY ("ID_FILIERE")
	  REFERENCES "SCOLARITE"."FILIERES" ("ID_FILIERE") ENABLE
   ) ;

CREATE TABLE "SCOLARITE"."NOTES" 
   (	"ID_NOTE" NUMBER DEFAULT "SCOLARITE"."SEQ_NOTES"."NEXTVAL", 
	"ID_INSCRIPTION" NUMBER NOT NULL ENABLE, 
	"ID_MODULE" NUMBER NOT NULL ENABLE, 
	"SESSION_EVAL" VARCHAR2(10) NOT NULL ENABLE, 
	"VALEUR_NOTE" NUMBER(4,2) NOT NULL ENABLE, 
	"DATE_SAISIE" DATE DEFAULT SYSDATE NOT NULL ENABLE, 
	 CONSTRAINT "CK_NOTES_SESSION" CHECK (session_eval IN ('NORMALE','RATTRAPAGE')) ENABLE, 
	 CONSTRAINT "CK_NOTES_VALEUR" CHECK (valeur_note BETWEEN 0 AND 20) ENABLE, 
	 CONSTRAINT "PK_NOTES" PRIMARY KEY ("ID_NOTE")
  USING INDEX  ENABLE, 
	 CONSTRAINT "UQ_NOTES_UNIQUE" UNIQUE ("ID_INSCRIPTION", "ID_MODULE", "SESSION_EVAL")
  USING INDEX  ENABLE, 
	 CONSTRAINT "FK_NOTES_INSC" FOREIGN KEY ("ID_INSCRIPTION")
	  REFERENCES "SCOLARITE"."INSCRIPTIONS" ("ID_INSCRIPTION") ENABLE, 
	 CONSTRAINT "FK_NOTES_MODULE" FOREIGN KEY ("ID_MODULE")
	  REFERENCES "SCOLARITE"."MODULES" ("ID_MODULE") ENABLE
   ) ;

CREATE TABLE "SCOLARITE"."HISTORIQUE_NOTES" 
   (	"ID_HISTORIQUE" NUMBER DEFAULT "SCOLARITE"."SEQ_HISTORIQUE"."NEXTVAL", 
	"ID_NOTE" NUMBER NOT NULL ENABLE, 
	"ANCIENNE_VALEUR" NUMBER(4,2), 
	"NOUVELLE_VALEUR" NUMBER(4,2), 
	"OPERATION" VARCHAR2(10) NOT NULL ENABLE, 
	"UTILISATEUR" VARCHAR2(50) DEFAULT USER NOT NULL ENABLE, 
	"DATE_MODIF" DATE DEFAULT SYSDATE NOT NULL ENABLE, 
	 CONSTRAINT "CK_HISTO_OPERATION" CHECK (operation IN ('INSERT','UPDATE','DELETE')) ENABLE, 
	 CONSTRAINT "PK_HISTORIQUE" PRIMARY KEY ("ID_HISTORIQUE")
  USING INDEX  ENABLE
   ) ;

CREATE TABLE "SCOLARITE"."RESULTATS" 
   (	"ID_RESULTAT" NUMBER DEFAULT "SCOLARITE"."SEQ_RESULTATS"."NEXTVAL", 
	"ID_INSCRIPTION" NUMBER NOT NULL ENABLE, 
	"MOYENNE" NUMBER(5,2), 
	"NB_MODULES_VALIDES" NUMBER(2,0) DEFAULT 0 NOT NULL ENABLE, 
	"DECISION" VARCHAR2(10), 
	"RANG" NUMBER(4,0), 
	"PUBLIE" CHAR(1) DEFAULT 'N' NOT NULL ENABLE, 
	"DATE_CALCUL" DATE DEFAULT SYSDATE NOT NULL ENABLE, 
	 CONSTRAINT "CK_RES_MOYENNE" CHECK (moyenne BETWEEN 0 AND 20) ENABLE, 
	 CONSTRAINT "CK_RES_DECISION" CHECK (decision IN ('ADMIS','RATTRAPAGE','AJOURNE')) ENABLE, 
	 CONSTRAINT "CK_RES_PUBLIE" CHECK (publie IN ('O','N')) ENABLE, 
	 CONSTRAINT "PK_RESULTATS" PRIMARY KEY ("ID_RESULTAT")
  USING INDEX  ENABLE, 
	 CONSTRAINT "UQ_RES_INSC" UNIQUE ("ID_INSCRIPTION")
  USING INDEX  ENABLE, 
	 CONSTRAINT "FK_RES_INSC" FOREIGN KEY ("ID_INSCRIPTION")
	  REFERENCES "SCOLARITE"."INSCRIPTIONS" ("ID_INSCRIPTION") ENABLE
   ) ;

CREATE TABLE "SCOLARITE"."UTILISATEURS" 
   (	"ID_USER" NUMBER GENERATED ALWAYS AS IDENTITY MINVALUE 1 MAXVALUE 9999999999999999999999999999 INCREMENT BY 1 START WITH 1 CACHE 20 NOORDER  NOCYCLE  NOKEEP  NOSCALE  NOT NULL ENABLE, 
	"USERNAME" VARCHAR2(100) NOT NULL ENABLE, 
	"CNE" VARCHAR2(50), 
	"ROLE" VARCHAR2(20) NOT NULL ENABLE, 
	"DATE_CREATION" DATE DEFAULT SYSDATE, 
	"EMAIL" VARCHAR2(255), 
	 CONSTRAINT "CK_USER_ROLE" CHECK (ROLE IN ('ADMIN', 'ETUDIANT')) ENABLE, 
	 PRIMARY KEY ("ID_USER")
  USING INDEX  ENABLE, 
	 UNIQUE ("USERNAME")
  USING INDEX  ENABLE, 
	 UNIQUE ("CNE")
  USING INDEX  ENABLE, 
	 CONSTRAINT "FK_USER_ETUDIANT" FOREIGN KEY ("CNE")
	  REFERENCES "SCOLARITE"."ETUDIANTS" ("CNE") ENABLE
   ) ;
```

## `documentation/sql/03_auth_credentials.sql`

```sql
CREATE TABLE "SCOLARITE"."AUTH_CREDENTIALS" 
   (	"ID_CREDENTIAL" NUMBER GENERATED BY DEFAULT ON NULL AS IDENTITY MINVALUE 1 MAXVALUE 9999999999999999999999999999 INCREMENT BY 1 START WITH 1 CACHE 20 NOORDER  NOCYCLE  NOKEEP  NOSCALE  NOT NULL ENABLE, 
	"ID_USER" NUMBER NOT NULL ENABLE, 
	"PASSWORD_HASH" VARCHAR2(255) NOT NULL ENABLE, 
	"MUST_CHANGE_PWD" CHAR(1) DEFAULT 'N' NOT NULL ENABLE, 
	"CREATED_AT" DATE DEFAULT SYSDATE NOT NULL ENABLE, 
	"UPDATED_AT" DATE DEFAULT SYSDATE NOT NULL ENABLE, 
	 CONSTRAINT "CK_AUTH_MUST_CHANGE" CHECK (MUST_CHANGE_PWD IN ('O', 'N')) ENABLE, 
	 PRIMARY KEY ("ID_CREDENTIAL")
  USING INDEX  ENABLE, 
	 CONSTRAINT "UQ_AUTH_CRED_USER" UNIQUE ("ID_USER")
  USING INDEX  ENABLE, 
	 CONSTRAINT "FK_AUTH_CRED_USER" FOREIGN KEY ("ID_USER")
	  REFERENCES "SCOLARITE"."UTILISATEURS" ("ID_USER") ON DELETE CASCADE ENABLE
   ) ;
```

## `documentation/sql/04_views.sql`

```sql
CREATE OR REPLACE FORCE EDITIONABLE VIEW "SCOLARITE"."V_ETUDIANTS_TOUT_VALIDE" ("ID_ETUDIANT", "NOM", "PRENOM", "CODE_FILIERE", "NOM_FILIERE", "ANNEE_UNIV") AS 
  SELECT
    e.ID_ETUDIANT,
    e.NOM,
    e.PRENOM,
    f.CODE_FILIERE,
    f.NOM_FILIERE,
    i.ANNEE_UNIV
FROM ETUDIANTS e
JOIN INSCRIPTIONS i
    ON i.ID_ETUDIANT = e.ID_ETUDIANT
JOIN FILIERES f
    ON f.ID_FILIERE = i.ID_FILIERE
WHERE NOT EXISTS (
    SELECT 1
    FROM MODULES m
    WHERE m.ID_FILIERE = i.ID_FILIERE
      AND NOT EXISTS (
          SELECT 1
          FROM NOTES n
          WHERE n.ID_INSCRIPTION = i.ID_INSCRIPTION
            AND n.ID_MODULE = m.ID_MODULE
            AND n.SESSION_EVAL = 'NORMALE'
            AND n.VALEUR_NOTE >= 10
      )
);

CREATE OR REPLACE FORCE EDITIONABLE VIEW "SCOLARITE"."V_HISTORIQUE_NOTES" ("ID_NOTE", "ANCIENNE_VALEUR", "NOUVELLE_VALEUR", "OPERATION", "UTILISATEUR", "DATE_MODIF") AS 
  SELECT
    h.id_note,
    h.ancienne_valeur,
    h.nouvelle_valeur,
    h.operation,
    h.utilisateur,
    h.date_modif
FROM historique_notes h;

CREATE OR REPLACE FORCE EDITIONABLE VIEW "SCOLARITE"."V_RESULTATS_ETUDIANTS" ("ID_ETUDIANT", "NOM", "PRENOM", "CODE_FILIERE", "NOM_FILIERE", "ANNEE_UNIV", "MOYENNE", "NB_MODULES_VALIDES", "DECISION", "RANG", "PUBLIE", "DATE_CALCUL") AS 
  SELECT
    e.id_etudiant,
    e.nom,
    e.prenom,
    f.code_filiere,
    f.nom_filiere,
    i.annee_univ,
    r.moyenne,
    r.nb_modules_valides,
    r.decision,
    r.rang,
    r.publie,
    r.date_calcul
FROM etudiants e
JOIN inscriptions i
    ON i.id_etudiant = e.id_etudiant
JOIN filieres f
    ON f.id_filiere = i.id_filiere
JOIN resultats r
    ON r.id_inscription = i.id_inscription;

CREATE OR REPLACE FORCE EDITIONABLE VIEW "SCOLARITE"."V_TAUX_REUSSITE" ("ID_FILIERE", "CODE_FILIERE", "NOM_FILIERE", "TOTAL_ETUDIANTS", "TOTAL_ADMIS", "TOTAL_AJOURNES", "TAUX_REUSSITE") AS 
  SELECT
    f.id_filiere,
    f.code_filiere,
    f.nom_filiere,
    COUNT(r.id_resultat) AS total_etudiants,
    SUM(CASE WHEN r.decision = 'ADMIS' THEN 1 ELSE 0 END)
        AS total_admis,
    SUM(CASE WHEN r.decision = 'AJOURNE' THEN 1 ELSE 0 END)
        AS total_ajournes,
    ROUND(
        100 * SUM(CASE WHEN r.decision = 'ADMIS' THEN 1 ELSE 0 END)
        / NULLIF(COUNT(r.id_resultat), 0),
        2
    ) AS taux_reussite
FROM filieres f
LEFT JOIN inscriptions i
    ON i.id_filiere = f.id_filiere
LEFT JOIN resultats r
    ON r.id_inscription = i.id_inscription
GROUP BY f.id_filiere, f.code_filiere, f.nom_filiere;
```

## `documentation/sql/05_triggers.sql`

```sql
CREATE OR REPLACE EDITIONABLE TRIGGER "SCOLARITE"."TRG_HISTORIQUE_NOTE" 
AFTER UPDATE OF valeur_note
ON notes
FOR EACH ROW
BEGIN
    IF :OLD.valeur_note <> :NEW.valeur_note THEN
        INSERT INTO historique_notes (
            id_note,
            ancienne_valeur,
            nouvelle_valeur,
            operation,
            utilisateur,
            date_modif
        )
        VALUES (
            :OLD.id_note,
            :OLD.valeur_note,
            :NEW.valeur_note,
            'UPDATE',
            USER,
            SYSDATE
        );
    END IF;
END;

/
ALTER TRIGGER "SCOLARITE"."TRG_HISTORIQUE_NOTE" ENABLE;

CREATE OR REPLACE EDITIONABLE TRIGGER "SCOLARITE"."TRG_VALIDER_NOTE" 
BEFORE INSERT OR UPDATE OF valeur_note
ON notes
FOR EACH ROW
BEGIN
    IF :NEW.valeur_note IS NULL
       OR :NEW.valeur_note < 0
       OR :NEW.valeur_note > 20 THEN

        RAISE_APPLICATION_ERROR(
            -20001,
            'Erreur : la note doit etre entre 0 et 20'
        );

    END IF;
END;

/
ALTER TRIGGER "SCOLARITE"."TRG_VALIDER_NOTE" ENABLE;
```

## `documentation/sql/06_functions_procedures.sql`

```sql
CREATE OR REPLACE EDITIONABLE FUNCTION "SCOLARITE"."CALCULER_MOYENNE" (
    p_id_inscription NUMBER
)
RETURN NUMBER
IS
    v_moyenne NUMBER;
BEGIN
    SELECT ROUND(
        SUM(n.valeur_note * m.coefficient) /
        NULLIF(SUM(m.coefficient), 0), 2
    )
    INTO v_moyenne
    FROM notes n
    JOIN modules m ON m.id_module = n.id_module
    WHERE n.id_inscription = p_id_inscription
      AND n.session_eval = 'NORMALE';

    RETURN NVL(v_moyenne, 0);
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."AFFICHER_CLASSEMENT" 
IS
    CURSOR c_classement IS
        SELECT
            r.ID_RESULTAT,
            e.NOM,
            e.PRENOM,
            f.CODE_FILIERE,
            r.MOYENNE,
            DENSE_RANK() OVER (
                PARTITION BY i.ID_FILIERE
                ORDER BY r.MOYENNE DESC
            ) AS NO_RANG
        FROM RESULTATS r
        JOIN INSCRIPTIONS i
            ON i.ID_INSCRIPTION = r.ID_INSCRIPTION
        JOIN ETUDIANTS e
            ON e.ID_ETUDIANT = i.ID_ETUDIANT
        JOIN FILIERES f
            ON f.ID_FILIERE = i.ID_FILIERE
        ORDER BY f.CODE_FILIERE, NO_RANG;

BEGIN
    FOR r IN c_classement LOOP

        UPDATE RESULTATS
        SET RANG = r.NO_RANG
        WHERE ID_RESULTAT = r.ID_RESULTAT;

        DBMS_OUTPUT.PUT_LINE(
            r.CODE_FILIERE || ' | ' ||
            r.NOM || ' ' || r.PRENOM ||
            ' | Moyenne: ' || r.MOYENNE ||
            ' | Rang: ' || r.NO_RANG
        );

    END LOOP;

    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Classement termine.');

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."AFFICHER_ETUDIANTS_FILIERE" (
    p_code_filiere IN filieres.code_filiere%TYPE
)
IS
    CURSOR c_etudiants IS
        SELECT e.*
        FROM etudiants e
        JOIN inscriptions i
            ON i.id_etudiant = e.id_etudiant
        JOIN filieres f
            ON f.id_filiere = i.id_filiere
        WHERE f.code_filiere = p_code_filiere;

    v_etudiant etudiants%ROWTYPE;

BEGIN
    OPEN c_etudiants;

    LOOP
        FETCH c_etudiants INTO v_etudiant;
        EXIT WHEN c_etudiants%NOTFOUND;

        DBMS_OUTPUT.PUT_LINE(
            'ID: ' || v_etudiant.id_etudiant ||
            ' | Nom: ' || v_etudiant.nom ||
            ' | Prenom: ' || v_etudiant.prenom
        );
    END LOOP;

    CLOSE c_etudiants;

EXCEPTION
    WHEN OTHERS THEN
        IF c_etudiants%ISOPEN THEN
            CLOSE c_etudiants;
        END IF;
        RAISE;
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."ENREGISTRER_NOTE" (
    p_id_inscription IN NUMBER,
    p_id_module      IN NUMBER,
    p_session_eval   IN VARCHAR2,
    p_valeur_note    IN NUMBER
)
IS
    e_note_invalide EXCEPTION;
    v_id_note notes.id_note%TYPE;
BEGIN
    -- Verification de la note
    IF p_valeur_note IS NULL
       OR p_valeur_note < 0
       OR p_valeur_note > 20 THEN
        RAISE e_note_invalide;
    END IF;

    -- Une seule session : NORMALE
    IF p_session_eval IS NULL
       OR UPPER(TRIM(p_session_eval)) <> 'NORMALE' THEN
        RAISE e_note_invalide;
    END IF;

    BEGIN
        SELECT id_note
        INTO v_id_note
        FROM notes
        WHERE id_inscription = p_id_inscription
          AND id_module = p_id_module
          AND session_eval = 'NORMALE'
        FOR UPDATE;

        UPDATE notes
        SET valeur_note = p_valeur_note
        WHERE id_note = v_id_note;

        DBMS_OUTPUT.PUT_LINE('Note mise a jour');

    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            INSERT INTO notes (
                id_note,
                id_inscription,
                id_module,
                session_eval,
                valeur_note
            )
            VALUES (
                SEQ_NOTES.NEXTVAL,
                p_id_inscription,
                p_id_module,
                'NORMALE',
                p_valeur_note
            );

            DBMS_OUTPUT.PUT_LINE('Note enregistree');
    END;

    COMMIT;

EXCEPTION
    WHEN e_note_invalide THEN
        ROLLBACK;
        RAISE_APPLICATION_ERROR(
            -20021,
            'Note invalide : la note doit etre entre 0 et 20 et la session doit etre NORMALE.'
        );

    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."GENERER_RESULTATS" 
IS
    CURSOR c_inscriptions IS
        SELECT i.ID_INSCRIPTION
        FROM INSCRIPTIONS i
        WHERE EXISTS (
            SELECT 1
            FROM NOTES n
            WHERE n.ID_INSCRIPTION = i.ID_INSCRIPTION
              AND n.SESSION_EVAL = 'NORMALE'
        );

    v_moyenne NUMBER;
    v_nb_modules NUMBER;
    v_decision VARCHAR2(10);

BEGIN
    FOR r IN c_inscriptions LOOP

        v_moyenne := CALCULER_MOYENNE(r.ID_INSCRIPTION);

        SELECT COUNT(DISTINCT n.ID_MODULE)
        INTO v_nb_modules
        FROM NOTES n
        WHERE n.ID_INSCRIPTION = r.ID_INSCRIPTION
          AND n.SESSION_EVAL = 'NORMALE'
          AND n.VALEUR_NOTE >= 10;

        IF v_moyenne >= 10 THEN
            v_decision := 'ADMIS';
        ELSIF v_moyenne >= 5 THEN
            v_decision := 'RATTRAPAGE';
        ELSE
            v_decision := 'AJOURNE';
        END IF;

        UPDATE RESULTATS
        SET MOYENNE = v_moyenne,
            NB_MODULES_VALIDES = v_nb_modules,
            DECISION = v_decision,
            DATE_CALCUL = SYSDATE
        WHERE ID_INSCRIPTION = r.ID_INSCRIPTION;

        IF SQL%ROWCOUNT = 0 THEN
            INSERT INTO RESULTATS (
                ID_INSCRIPTION,
                MOYENNE,
                NB_MODULES_VALIDES,
                DECISION,
                PUBLIE,
                DATE_CALCUL
            )
            VALUES (
                r.ID_INSCRIPTION,
                v_moyenne,
                v_nb_modules,
                v_decision,
                'N',
                SYSDATE
            );
        END IF;

    END LOOP;

    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Generation des resultats terminee.');

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."GENERER_RESULTATS_ANNEE" (
    p_annee IN VARCHAR2
)
IS
    CURSOR c_inscriptions IS
        SELECT i.ID_INSCRIPTION
        FROM INSCRIPTIONS i
        WHERE i.ANNEE_UNIV = p_annee
          AND EXISTS (
              SELECT 1
              FROM NOTES n
              WHERE n.ID_INSCRIPTION = i.ID_INSCRIPTION
                AND n.SESSION_EVAL = 'NORMALE'
          );

    v_moyenne NUMBER;
    v_nb_modules NUMBER;
    v_decision VARCHAR2(20);

BEGIN
    IF p_annee IS NULL THEN
        RAISE_APPLICATION_ERROR(
            -20031,
            'Veuillez saisir une annee universitaire.'
        );
    END IF;

    FOR r IN c_inscriptions LOOP

        v_moyenne := CALCULER_MOYENNE(r.ID_INSCRIPTION);

        SELECT COUNT(DISTINCT ID_MODULE)
        INTO v_nb_modules
        FROM NOTES
        WHERE ID_INSCRIPTION = r.ID_INSCRIPTION
          AND SESSION_EVAL = 'NORMALE'
          AND VALEUR_NOTE >= 10;

        IF v_moyenne >= 10 THEN
            v_decision := 'ADMIS';
        ELSIF v_moyenne >= 5 THEN
            v_decision := 'RATTRAPAGE';
        ELSE
            v_decision := 'AJOURNE';
        END IF;

        UPDATE RESULTATS
        SET MOYENNE = v_moyenne,
            NB_MODULES_VALIDES = v_nb_modules,
            DECISION = v_decision,
            DATE_CALCUL = SYSDATE
        WHERE ID_INSCRIPTION = r.ID_INSCRIPTION;

        IF SQL%ROWCOUNT = 0 THEN
            INSERT INTO RESULTATS (
                ID_INSCRIPTION,
                MOYENNE,
                NB_MODULES_VALIDES,
                DECISION,
                PUBLIE,
                DATE_CALCUL
            )
            VALUES (
                r.ID_INSCRIPTION,
                v_moyenne,
                v_nb_modules,
                v_decision,
                'N',
                SYSDATE
            );
        END IF;

    END LOOP;

    COMMIT;

    DBMS_OUTPUT.PUT_LINE(
        'Resultats generes pour l''annee : ' || p_annee
    );

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END;
/

CREATE OR REPLACE EDITIONABLE PROCEDURE "SCOLARITE"."INSCRIRE_ETUDIANT" (
    p_id_etudiant IN NUMBER,
    p_code_filiere IN VARCHAR2,
    p_annee IN VARCHAR2
)
IS
    e_inscription_invalide EXCEPTION;

    v_id_etu etudiants.id_etudiant%TYPE;
    v_id_fil filieres.id_filiere%TYPE;
    v_count NUMBER;

BEGIN
    IF p_id_etudiant IS NULL
       OR p_code_filiere IS NULL
       OR p_annee IS NULL THEN
        RAISE e_inscription_invalide;
    END IF;

    SELECT id_etudiant
    INTO v_id_etu
    FROM etudiants
    WHERE id_etudiant = p_id_etudiant;

    SELECT id_filiere
    INTO v_id_fil
    FROM filieres
    WHERE code_filiere = p_code_filiere;

    SELECT COUNT(*)
    INTO v_count
    FROM inscriptions
    WHERE id_etudiant = p_id_etudiant
      AND annee_univ = p_annee;

    IF v_count > 0 THEN
        RAISE e_inscription_invalide;
    END IF;

    INSERT INTO inscriptions (
        id_etudiant, id_filiere, annee_univ
    )
    VALUES (
        v_id_etu, v_id_fil, p_annee
    );

    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Inscription reussie');

EXCEPTION
    WHEN e_inscription_invalide THEN
        ROLLBACK;
        RAISE_APPLICATION_ERROR(
            -20013,
            'Inscription invalide : donnees manquantes ou etudiant deja inscrit.'
        );

    WHEN NO_DATA_FOUND THEN
        ROLLBACK;
        RAISE_APPLICATION_ERROR(
            -20012,
            'Etudiant ou filiere introuvable.'
        );

    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END;
/
```

## `documentation/sql/07_packages.sql`

```sql
CREATE OR REPLACE EDITIONABLE PACKAGE "SCOLARITE"."PKG_GESTION_SCOLARITE" AS

    PROCEDURE INSCRIRE_ETUDIANT(
        p_id_etudiant NUMBER,
        p_code_filiere VARCHAR2,
        p_annee VARCHAR2
    );

    PROCEDURE ENREGISTRER_NOTE(
        p_id_inscription NUMBER,
        p_id_module NUMBER,
        p_session_eval VARCHAR2,
        p_valeur_note NUMBER
    );

    PROCEDURE GENERER_RESULTATS;

    -- PROCEDURE NOUVELLE
    PROCEDURE GENERER_RESULTATS_ANNEE(
        p_annee IN VARCHAR2
    );

    PROCEDURE AFFICHER_CLASSEMENT;

    FUNCTION CALCULER_MOYENNE(
        p_id_inscription NUMBER
    ) RETURN NUMBER;

END PKG_GESTION_SCOLARITE;
/
CREATE OR REPLACE EDITIONABLE PACKAGE BODY "SCOLARITE"."PKG_GESTION_SCOLARITE" AS

    PROCEDURE INSCRIRE_ETUDIANT(
        p_id_etudiant NUMBER,
        p_code_filiere VARCHAR2,
        p_annee VARCHAR2
    )
    IS
    BEGIN
        SCOLARITE.INSCRIRE_ETUDIANT(
            p_id_etudiant,
            p_code_filiere,
            p_annee
        );
    END;


    PROCEDURE ENREGISTRER_NOTE(
        p_id_inscription NUMBER,
        p_id_module NUMBER,
        p_session_eval VARCHAR2,
        p_valeur_note NUMBER
    )
    IS
    BEGIN
        SCOLARITE.ENREGISTRER_NOTE(
            p_id_inscription,
            p_id_module,
            p_session_eval,
            p_valeur_note
        );
    END;


    PROCEDURE GENERER_RESULTATS
    IS
    BEGIN
        SCOLARITE.GENERER_RESULTATS;
    END;


    -- NOUVELLE PROCEDURE
    PROCEDURE GENERER_RESULTATS_ANNEE(
        p_annee IN VARCHAR2
    )
    IS
    BEGIN
        SCOLARITE.GENERER_RESULTATS_ANNEE(p_annee);
    END;


    PROCEDURE AFFICHER_CLASSEMENT
    IS
    BEGIN
        SCOLARITE.AFFICHER_CLASSEMENT;
    END;


    FUNCTION CALCULER_MOYENNE(
        p_id_inscription NUMBER
    ) RETURN NUMBER
    IS
    BEGIN
        RETURN SCOLARITE.CALCULER_MOYENNE(p_id_inscription);
    END;

END PKG_GESTION_SCOLARITE;
/
```

## `frontend/index.html`

```html
<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Gestion de Scolarité — Portail Universitaire</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

## `frontend/package.json`

```json
{
  "name": "gestion-scolarite-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.468.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.28.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^6.0.3"
  }
}
```

## `frontend/src/api/client.js`

```javascript
const TOKEN_KEY = 'gs_auth_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const err = new Error(
      (data && data.message) || 'Une erreur est survenue lors de la requete.'
    );
    err.status = response.status;
    err.code = data && data.code ? data.code : null;
    throw err;
  }

  return data;
}
```

## `frontend/src/App.jsx`

```javascript
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { EtudiantsPage } from './pages/admin/EtudiantsPage';
import { FilieresPage } from './pages/admin/FilieresPage';
import { SemestresPage } from './pages/admin/SemestresPage';
import { ModulesPage } from './pages/admin/ModulesPage';
import { InscriptionsPage } from './pages/admin/InscriptionsPage';
import { NotesPage } from './pages/admin/NotesPage';
import { ResultatsPage } from './pages/admin/ResultatsPage';

import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { StudentProfilPage } from './pages/student/StudentProfilPage';
import { StudentInscriptionsPage } from './pages/student/StudentInscriptionsPage';
import { StudentModulesPage } from './pages/student/StudentModulesPage';
import { StudentNotesPage } from './pages/student/StudentNotesPage';
import { StudentResultatsPage } from './pages/student/StudentResultatsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/changer-mot-de-passe"
            element={
              <ProtectedRoute allowMustChange>
                <ChangePasswordPage />
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/etudiants"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <EtudiantsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/filieres"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <FilieresPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/semestres"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <SemestresPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/modules"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <ModulesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/inscriptions"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <InscriptionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/notes"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <NotesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/resultats"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <ResultatsPage />
              </ProtectedRoute>
            }
          />

          {/* Student routes */}
          <Route
            path="/etudiant"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/etudiant/profil"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentProfilPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/etudiant/inscriptions"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentInscriptionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/etudiant/modules"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentModulesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/etudiant/notes"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentNotesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/etudiant/resultats"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentResultatsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

## `frontend/src/components/Layout.jsx`

```javascript
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CalendarRange,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/etudiants', label: 'Étudiants', icon: Users },
  { to: '/admin/filieres', label: 'Filières', icon: Layers },
  { to: '/admin/semestres', label: 'Semestres', icon: CalendarRange },
  { to: '/admin/modules', label: 'Modules', icon: BookOpen },
  { to: '/admin/inscriptions', label: 'Inscriptions', icon: ClipboardCheck },
  { to: '/admin/notes', label: 'Notes & Historique', icon: FileSpreadsheet },
  { to: '/admin/resultats', label: 'Résultats', icon: Award },
];

const STUDENT_LINKS = [
  { to: '/etudiant', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/etudiant/profil', label: 'Mon profil', icon: User },
  { to: '/etudiant/inscriptions', label: 'Mes inscriptions', icon: ClipboardCheck },
  { to: '/etudiant/modules', label: 'Mes modules', icon: BookOpen },
  { to: '/etudiant/notes', label: 'Mes notes', icon: FileSpreadsheet },
  { to: '/etudiant/resultats', label: 'Mes résultats', icon: Award },
];

export function Layout({ title, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = user?.role === 'ADMIN' ? ADMIN_LINKS : STUDENT_LINKS;

  const displayName =
    user?.nom && user?.prenom
      ? `${user.prenom} ${user.nom}`
      : user?.username || 'Utilisateur';

  const initials =
    user?.nom && user?.prenom
      ? `${user.prenom[0]}${user.nom[0]}`.toUpperCase()
      : (user?.username || 'U').slice(0, 2).toUpperCase();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-title">
            <div className="sidebar-logo">
              <GraduationCap size={20} color="#0b2545" />
            </div>
            <div>
              <h2>Scolarité</h2>
              <span>Portail Universitaire</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">
            {user?.role === 'ADMIN' ? 'Administration' : 'Espace Étudiant'}
          </div>

          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="sidebar-section-label" style={{ marginTop: '0.75rem' }}>
            Sécurité
          </div>
          <NavLink
            to="/changer-mot-de-passe"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <KeyRound size={18} />
            <span>Mot de passe</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{initials}</div>
            <div className="user-chip-info">
              <div className="user-chip-name">{displayName}</div>
              <div className="user-chip-role">
                {user?.role === 'ADMIN' ? 'Administrateur' : user?.email || user?.cne}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost-danger btn-sm"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="topbar-title">{title}</h1>
          </div>
          <div className="topbar-right">
            <span className="badge badge-info">
              {user?.role === 'ADMIN' ? 'Espace Administrateur' : `CNE : ${user?.cne}`}
            </span>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
```

## `frontend/src/components/Modal.jsx`

```javascript
import { X } from 'lucide-react';

export function Modal({ open, title, onClose, children, size = 'md' }) {
  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`modal-box ${size === 'lg' ? 'modal-lg' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>{title}</h3>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  title = 'Confirmer la suppression',
  message,
  confirmLabel = 'Supprimer',
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <div className="modal-body">
        <p style={{ color: 'var(--text-muted)' }}>{message}</p>
      </div>
      <div className="modal-footer">
        <button
          type="button"
          className="btn btn-outline"
          onClick={onClose}
          disabled={loading}
        >
          Annuler
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? 'Traitement...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
```

## `frontend/src/components/ProtectedRoute.jsx`

```javascript
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, allowedRole, allowMustChange = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p>Vérification de votre session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.mustChangePassword && !allowMustChange) {
    return <Navigate to="/changer-mot-de-passe" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === 'ADMIN' ? '/admin' : '/etudiant'}
        replace
      />
    );
  }

  return children;
}
```

## `frontend/src/components/StatCard.jsx`

```javascript
export function StatCard({ label, value, sub, icon: Icon, tone = 'blue' }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {sub ? <div className="stat-sub">{sub}</div> : null}
      </div>
      {Icon ? (
        <div className={`stat-icon ${tone}`}>
          <Icon size={20} />
        </div>
      ) : null}
    </div>
  );
}
```

## `frontend/src/components/StatusBadge.jsx`

```javascript
export function DecisionBadge({ decision }) {
  if (decision === 'ADMIS') {
    return <span className="badge badge-success">Admis</span>;
  }
  if (decision === 'RATTRAPAGE') {
    return <span className="badge badge-warning">Rattrapage</span>;
  }
  if (decision === 'AJOURNE') {
    return <span className="badge badge-danger">Ajourné</span>;
  }
  return <span className="badge badge-neutral">{decision || '—'}</span>;
}

export function PublieBadge({ publie }) {
  return publie === 'O' ? (
    <span className="badge badge-success">Publié</span>
  ) : (
    <span className="badge badge-neutral">Masqué</span>
  );
}

export function StatutBadge({ statut }) {
  return statut === 'ACTIVE' ? (
    <span className="badge badge-success">Active</span>
  ) : (
    <span className="badge badge-danger">Annulée</span>
  );
}

export function SessionBadge({ session }) {
  return session === 'NORMALE' ? (
    <span className="badge badge-info">Normale</span>
  ) : (
    <span className="badge badge-warning">Rattrapage</span>
  );
}
```

## `frontend/src/context/AuthContext.jsx`

```javascript
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  async function login(identifier, password) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    setStoredToken(data.token);
    setUser(data.user);
    return data;
  }

  async function changePassword(currentPassword, newPassword) {
    const data = await apiRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    setStoredToken(data.token);
    setUser(data.user);
    return data;
  }

  function logout() {
    setStoredToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        changePassword,
        refreshUser: loadCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
```

## `frontend/src/main.jsx`

```javascript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

## `frontend/src/pages/admin/AdminDashboardPage.jsx`

```javascript
import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  Layers,
  TrendingUp,
} from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { StatCard } from '../../components/StatCard';

function DecisionDonut({ admis, rattrapage, ajourne }) {
  const total = admis + rattrapage + ajourne;
  if (total === 0) {
    return (
      <div className="state-box" style={{ padding: '1.5rem' }}>
        Aucun résultat calculé pour afficher la répartition.
      </div>
    );
  }

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const pctAdmis = admis / total;
  const pctRatt = rattrapage / total;
  const pctAjour = ajourne / total;

  const lenAdmis = pctAdmis * circumference;
  const lenRatt = pctRatt * circumference;
  const lenAjour = pctAjour * circumference;

  return (
    <div className="donut-wrap">
      <svg width="150" height="150" viewBox="0 0 150 150" aria-label="Répartition des décisions">
        <circle
          cx="75"
          cy="75"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="18"
        />
        {admis > 0 ? (
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#16a34a"
            strokeWidth="18"
            strokeDasharray={`${lenAdmis} ${circumference}`}
            strokeDashoffset={0}
            transform="rotate(-90 75 75)"
          />
        ) : null}
        {rattrapage > 0 ? (
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#d97706"
            strokeWidth="18"
            strokeDasharray={`${lenRatt} ${circumference}`}
            strokeDashoffset={-lenAdmis}
            transform="rotate(-90 75 75)"
          />
        ) : null}
        {ajourne > 0 ? (
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#dc2626"
            strokeWidth="18"
            strokeDasharray={`${lenAjour} ${circumference}`}
            strokeDashoffset={-(lenAdmis + lenRatt)}
            transform="rotate(-90 75 75)"
          />
        ) : null}
        <text
          x="75"
          y="72"
          textAnchor="middle"
          fontSize="20"
          fontWeight="700"
          fill="#0f172a"
        >
          {total}
        </text>
        <text x="75" y="90" textAnchor="middle" fontSize="11" fill="#64748b">
          Résultats
        </text>
      </svg>

      <div className="donut-legend">
        <div className="legend-item">
          <span className="legend-label">
            <span className="legend-dot" style={{ background: '#16a34a' }} />
            Admis
          </span>
          <strong>
            {admis} ({Math.round(pctAdmis * 100)}%)
          </strong>
        </div>
        <div className="legend-item">
          <span className="legend-label">
            <span className="legend-dot" style={{ background: '#d97706' }} />
            Rattrapage
          </span>
          <strong>
            {rattrapage} ({Math.round(pctRatt * 100)}%)
          </strong>
        </div>
        <div className="legend-item">
          <span className="legend-label">
            <span className="legend-dot" style={{ background: '#dc2626' }} />
            Ajourné
          </span>
          <strong>
            {ajourne} ({Math.round(pctAjour * 100)}%)
          </strong>
        </div>
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/admin/dashboard');
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats;
  const globalSuccessRate =
    stats && stats.TOTAL_RESULTATS > 0
      ? ((stats.TOTAL_ADMIS / stats.TOTAL_RESULTATS) * 100).toFixed(1)
      : '0.0';

  return (
    <Layout title="Tableau de bord Administrateur">
      {error ? <div className="alert alert-error">{error}</div> : null}

      {loading ? (
        <div className="card">
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des statistiques académiques...</p>
          </div>
        </div>
      ) : stats ? (
        <>
          <div className="stats-grid">
            <StatCard
              label="Total Étudiants"
              value={stats.TOTAL_ETUDIANTS}
              sub={`${stats.INSCRIPTIONS_ACTIVES} inscriptions actives`}
              icon={GraduationCap}
              tone="blue"
            />
            <StatCard
              label="Filières"
              value={stats.TOTAL_FILIERES}
              sub={`${stats.TOTAL_SEMESTRES} semestres configurés`}
              icon={Layers}
              tone="teal"
            />
            <StatCard
              label="Modules"
              value={stats.TOTAL_MODULES}
              sub={`${stats.TOTAL_NOTES} notes enregistrées`}
              icon={BookOpen}
              tone="amber"
            />
            <StatCard
              label="Inscriptions"
              value={stats.TOTAL_INSCRIPTIONS}
              sub={`${stats.INSCRIPTIONS_ACTIVES} actives`}
              icon={ClipboardCheck}
              tone="blue"
            />
            <StatCard
              label="Taux de réussite global"
              value={`${globalSuccessRate}%`}
              sub={`${stats.TOTAL_ADMIS} admis sur ${stats.TOTAL_RESULTATS}`}
              icon={TrendingUp}
              tone="green"
            />
            <StatCard
              label="Résultats publiés"
              value={`${stats.RESULTATS_PUBLIES} / ${stats.TOTAL_RESULTATS}`}
              sub={`${stats.RESULTATS_NON_PUBLIES} en attente de publication`}
              icon={Award}
              tone="teal"
            />
          </div>

          <div className="charts-grid">
            <div className="card">
              <div className="card-header">
                <h3>Taux de réussite par filière</h3>
              </div>
              <div className="card-body">
                {data.tauxReussite.length === 0 ? (
                  <div className="state-box" style={{ padding: '1.25rem' }}>
                    Aucune donnée de filière disponible.
                  </div>
                ) : (
                  <div className="bar-chart-list">
                    {data.tauxReussite.map((row) => (
                      <div key={row.ID_FILIERE}>
                        <div className="bar-row-head">
                          <span>
                            <strong>{row.CODE_FILIERE}</strong> — {row.NOM_FILIERE}
                          </span>
                          <span>
                            <strong>{row.TAUX_REUSSITE}%</strong> ({row.TOTAL_ADMIS}/
                            {row.TOTAL_ETUDIANTS} admis)
                          </span>
                        </div>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{ width: `${Math.min(100, row.TAUX_REUSSITE)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>Répartition des décisions</h3>
              </div>
              <div className="card-body">
                <DecisionDonut
                  admis={stats.TOTAL_ADMIS}
                  rattrapage={stats.TOTAL_RATTRAPAGE}
                  ajourne={stats.TOTAL_AJOURNES}
                />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Historique récent des modifications de notes</h3>
            </div>
            {data.recentHistorique.length === 0 ? (
              <div className="state-box">Aucune modification récente enregistrée.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Opération</th>
                      <th>Étudiant</th>
                      <th>Module</th>
                      <th>Ancienne note</th>
                      <th>Nouvelle note</th>
                      <th>Utilisateur DB</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentHistorique.map((h) => (
                      <tr key={h.ID_HISTORIQUE}>
                        <td>{h.DATE_MODIF}</td>
                        <td>
                          <span className="badge badge-info">{h.OPERATION}</span>
                        </td>
                        <td>
                          {h.ETUDIANT_NOM ? `${h.ETUDIANT_NOM} (${h.CNE})` : `Note #${h.ID_NOTE}`}
                        </td>
                        <td>{h.CODE_MODULE ? `${h.CODE_MODULE} — ${h.NOM_MODULE}` : '—'}</td>
                        <td>{h.ANCIENNE_VALEUR ?? '—'}</td>
                        <td>
                          <strong>{h.NOUVELLE_VALEUR ?? '—'}</strong>
                        </td>
                        <td>{h.UTILISATEUR}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </Layout>
  );
}
```

## `frontend/src/pages/admin/EtudiantsPage.jsx`

```javascript
import { useCallback, useEffect, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';
import { DecisionBadge, PublieBadge, SessionBadge, StatutBadge } from '../../components/StatusBadge';

const EMPTY_FORM = {
  cne: '',
  nom: '',
  prenom: '',
  dateNaissance: '',
  email: '',
  telephone: '',
};

export function EtudiantsPage() {
  const [etudiants, setEtudiants] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEtudiants = useCallback(async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const qs = query.trim() ? `?search=${encodeURIComponent(query.trim())}` : '';
      const res = await apiRequest(`/admin/etudiants${qs}`);
      setEtudiants(res.etudiants);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadEtudiants(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, loadEtudiants]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormModalOpen(true);
  }

  function openEdit(etu) {
    setEditingId(etu.ID_ETUDIANT);
    setForm({
      cne: etu.CNE || '',
      nom: etu.NOM || '',
      prenom: etu.PRENOM || '',
      dateNaissance: etu.DATE_NAISSANCE || '',
      email: etu.EMAIL || '',
      telephone: etu.TELEPHONE || '',
    });
    setFormError('');
    setFormModalOpen(true);
  }

  async function openDetail(id) {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailData(null);
    try {
      const res = await apiRequest(`/admin/etudiants/${id}`);
      setDetailData(res);
    } catch (err) {
      setError(err.message);
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editingId) {
        const res = await apiRequest(`/admin/etudiants/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      } else {
        const res = await apiRequest('/admin/etudiants', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      }
      setFormModalOpen(false);
      await loadEtudiants(search);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      const res = await apiRequest(`/admin/etudiants/${deleteTarget.ID_ETUDIANT}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadEtudiants(search);
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Étudiants">
      <div className="page-header">
        <div>
          <h2>Étudiants</h2>
          <p>Consultez, ajoutez, modifiez et suivez les dossiers étudiants.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          <span>Nouvel étudiant</span>
        </button>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? (
        <div className="alert alert-success">
          <span>{success}</span>
          <button type="button" className="icon-btn" onClick={() => setSuccess('')}>
            ×
          </button>
        </div>
      ) : null}

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <div className="search-box">
              <Search size={16} />
              <input
                type="text"
                placeholder="Rechercher par CNE, nom, prénom ou email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              {etudiants.length} étudiant(s)
            </span>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des étudiants...</p>
          </div>
        ) : etudiants.length === 0 ? (
          <div className="state-box">Aucun étudiant trouvé.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>CNE</th>
                  <th>Nom & Prénom</th>
                  <th>Email</th>
                  <th>Naissance</th>
                  <th>Téléphone</th>
                  <th>Inscriptions</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {etudiants.map((etu) => (
                  <tr key={etu.ID_ETUDIANT}>
                    <td>
                      <strong>{etu.CNE}</strong>
                    </td>
                    <td>
                      {etu.NOM} {etu.PRENOM}
                    </td>
                    <td>{etu.EMAIL}</td>
                    <td>{etu.DATE_NAISSANCE}</td>
                    <td>{etu.TELEPHONE || '—'}</td>
                    <td>
                      <span className="badge badge-info">{etu.NB_INSCRIPTIONS}</span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Voir la fiche complète"
                          onClick={() => openDetail(etu.ID_ETUDIANT)}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Modifier"
                          onClick={() => openEdit(etu)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Supprimer"
                          onClick={() => setDeleteTarget(etu)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={formModalOpen}
        title={editingId ? 'Modifier un étudiant' : 'Ajouter un étudiant'}
        onClose={() => setFormModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-grid-2">
              <div className="form-group">
                <label>CNE *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.cne}
                  onChange={(e) => setForm({ ...form, cne: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Date de naissance *</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.dateNaissance}
                  onChange={(e) => setForm({ ...form, dateNaissance: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Nom *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.nom}
                  onChange={(e) => setForm({ ...form, nom: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Prénom *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.prenom}
                  onChange={(e) => setForm({ ...form, prenom: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.telephone}
                  onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setFormModalOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Student Full Profile Modal */}
      <Modal
        open={detailOpen}
        title="Fiche détaillée de l'étudiant"
        onClose={() => setDetailOpen(false)}
        size="lg"
      >
        <div className="modal-body">
          {detailLoading ? (
            <div className="state-box">
              <div className="spinner" />
              <p>Chargement du dossier...</p>
            </div>
          ) : detailData ? (
            <>
              <div className="info-grid" style={{ marginBottom: '1.25rem' }}>
                <div className="info-item">
                  <div className="info-item-label">CNE</div>
                  <div className="info-item-value">{detailData.etudiant.CNE}</div>
                </div>
                <div className="info-item">
                  <div className="info-item-label">Nom complet</div>
                  <div className="info-item-value">
                    {detailData.etudiant.NOM} {detailData.etudiant.PRENOM}
                  </div>
                </div>
                <div className="info-item">
                  <div className="info-item-label">Email</div>
                  <div className="info-item-value">{detailData.etudiant.EMAIL}</div>
                </div>
                <div className="info-item">
                  <div className="info-item-label">Date de naissance</div>
                  <div className="info-item-value">{detailData.etudiant.DATE_NAISSANCE}</div>
                </div>
              </div>

              <h4 style={{ marginBottom: '0.6rem' }}>Inscriptions & Résultats</h4>
              {detailData.inscriptions.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Aucune inscription.
                </p>
              ) : (
                <div className="table-wrap" style={{ marginBottom: '1.25rem' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Année</th>
                        <th>Filière</th>
                        <th>Statut</th>
                        <th>Moyenne</th>
                        <th>Décision</th>
                        <th>Publication</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailData.inscriptions.map((i) => (
                        <tr key={i.ID_INSCRIPTION}>
                          <td>{i.ANNEE_UNIV}</td>
                          <td>
                            {i.CODE_FILIERE} — {i.NOM_FILIERE}
                          </td>
                          <td>
                            <StatutBadge statut={i.STATUT} />
                          </td>
                          <td>{i.MOYENNE !== null ? `${i.MOYENNE} / 20` : '—'}</td>
                          <td>
                            {i.DECISION ? <DecisionBadge decision={i.DECISION} /> : '—'}
                          </td>
                          <td>{i.PUBLIE ? <PublieBadge publie={i.PUBLIE} /> : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <h4 style={{ marginBottom: '0.6rem' }}>
                Notes ({detailData.notes.length})
              </h4>
              {detailData.notes.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>Aucune note saisie.</p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Sem.</th>
                        <th>Module</th>
                        <th>Coef.</th>
                        <th>Session</th>
                        <th>Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailData.notes.map((n) => (
                        <tr key={n.ID_NOTE}>
                          <td>{n.CODE_SEMESTRE}</td>
                          <td>
                            {n.CODE_MODULE} — {n.NOM_MODULE}
                          </td>
                          <td>{n.COEFFICIENT}</td>
                          <td>
                            <SessionBadge session={n.SESSION_EVAL} />
                          </td>
                          <td>
                            <strong>{n.VALEUR_NOTE} / 20</strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : null}
        </div>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        message={
          deleteTarget
            ? `Voulez-vous vraiment supprimer l'étudiant ${deleteTarget.NOM} ${deleteTarget.PRENOM} (${deleteTarget.CNE}) ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
```

## `frontend/src/pages/admin/FilieresPage.jsx`

```javascript
import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';

const EMPTY_FORM = { codeFiliere: '', nomFiliere: '', description: '' };

export function FilieresPage() {
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadFilieres = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/filieres');
      setFilieres(res.filieres);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFilieres();
  }, [loadFilieres]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(fil) {
    setEditingId(fil.ID_FILIERE);
    setForm({
      codeFiliere: fil.CODE_FILIERE || '',
      nomFiliere: fil.NOM_FILIERE || '',
      description: fil.DESCRIPTION || '',
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editingId) {
        const res = await apiRequest(`/admin/filieres/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      } else {
        const res = await apiRequest('/admin/filieres', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      }
      setModalOpen(false);
      await loadFilieres();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      const res = await apiRequest(`/admin/filieres/${deleteTarget.ID_FILIERE}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadFilieres();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Filières">
      <div className="page-header">
        <div>
          <h2>Filières académiques</h2>
          <p>Gérez les programmes d&apos;études et leurs capacités.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          <span>Nouvelle filière</span>
        </button>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? (
        <div className="alert alert-success">
          <span>{success}</span>
          <button type="button" className="icon-btn" onClick={() => setSuccess('')}>
            ×
          </button>
        </div>
      ) : null}

      <div className="card">
        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des filières...</p>
          </div>
        ) : filieres.length === 0 ? (
          <div className="state-box">Aucune filière enregistrée.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Intitulé</th>
                  <th>Description</th>
                  <th>Modules</th>
                  <th>Étudiants actifs</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filieres.map((f) => (
                  <tr key={f.ID_FILIERE}>
                    <td>
                      <strong>{f.CODE_FILIERE}</strong>
                    </td>
                    <td>{f.NOM_FILIERE}</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {f.DESCRIPTION || '—'}
                    </td>
                    <td>
                      <span className="badge badge-info">{f.NB_MODULES}</span>
                    </td>
                    <td>
                      <span className="badge badge-success">{f.NB_ETUDIANTS_ACTIFS}</span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Modifier"
                          onClick={() => openEdit(f)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Supprimer"
                          onClick={() => setDeleteTarget(f)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editingId ? 'Modifier une filière' : 'Ajouter une filière'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-group">
              <label>Code filière * (max 10 caractères)</label>
              <input
                type="text"
                className="form-control"
                value={form.codeFiliere}
                onChange={(e) => setForm({ ...form, codeFiliere: e.target.value })}
                maxLength={10}
                required
              />
            </div>
            <div className="form-group">
              <label>Nom de la filière *</label>
              <input
                type="text"
                className="form-control"
                value={form.nomFiliere}
                onChange={(e) => setForm({ ...form, nomFiliere: e.target.value })}
                maxLength={100}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                rows={3}
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                maxLength={300}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setModalOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        message={
          deleteTarget
            ? `Supprimer la filière ${deleteTarget.CODE_FILIERE} — ${deleteTarget.NOM_FILIERE} ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
```

## `frontend/src/pages/admin/InscriptionsPage.jsx`

```javascript
import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';
import { StatutBadge } from '../../components/StatusBadge';

const EMPTY_FORM = {
  idEtudiant: '',
  idFiliere: '',
  anneeUniv: '2026/2027',
  statut: 'ACTIVE',
};

export function InscriptionsPage() {
  const [inscriptions, setInscriptions] = useState([]);
  const [etudiants, setEtudiants] = useState([]);
  const [filieres, setFilieres] = useState([]);

  const [search, setSearch] = useState('');
  const [filterFiliere, setFilterFiliere] = useState('');
  const [filterStatut, setFilterStatut] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([apiRequest('/admin/etudiants'), apiRequest('/admin/filieres')])
      .then(([etuRes, filRes]) => {
        setEtudiants(etuRes.etudiants);
        setFilieres(filRes.filieres);
      })
      .catch((err) => setError(err.message));
  }, []);

  const loadInscriptions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (filterFiliere) params.set('idFiliere', filterFiliere);
      if (filterStatut) params.set('statut', filterStatut);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiRequest(`/admin/inscriptions${qs}`);
      setInscriptions(res.inscriptions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, filterFiliere, filterStatut]);

  useEffect(() => {
    const timer = setTimeout(loadInscriptions, 200);
    return () => clearTimeout(timer);
  }, [loadInscriptions]);

  function openCreate() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      idEtudiant: etudiants[0]?.ID_ETUDIANT ? String(etudiants[0].ID_ETUDIANT) : '',
      idFiliere: filieres[0]?.ID_FILIERE ? String(filieres[0].ID_FILIERE) : '',
    });
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(insc) {
    setEditingId(insc.ID_INSCRIPTION);
    setForm({
      idEtudiant: String(insc.ID_ETUDIANT),
      idFiliere: String(insc.ID_FILIERE),
      anneeUniv: insc.ANNEE_UNIV,
      statut: insc.STATUT,
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        idEtudiant: Number(form.idEtudiant),
        idFiliere: Number(form.idFiliere),
        anneeUniv: form.anneeUniv.trim(),
        statut: form.statut,
      };
      if (editingId) {
        const res = await apiRequest(`/admin/inscriptions/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSuccess(res.message);
      } else {
        const res = await apiRequest('/admin/inscriptions', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSuccess(res.message);
      }
      setModalOpen(false);
      await loadInscriptions();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      const res = await apiRequest(`/admin/inscriptions/${deleteTarget.ID_INSCRIPTION}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadInscriptions();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Inscriptions">
      <div className="page-header">
        <div>
          <h2>Inscriptions universitaires</h2>
          <p>Gérez les inscriptions des étudiants par filière et année universitaire.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          <span>Nouvelle inscription</span>
        </button>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? (
        <div className="alert alert-success">
          <span>{success}</span>
          <button type="button" className="icon-btn" onClick={() => setSuccess('')}>
            ×
          </button>
        </div>
      ) : null}

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <div className="search-box">
              <Search size={16} />
              <input
                type="text"
                placeholder="Rechercher par CNE ou nom d'étudiant..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '180px' }}
              value={filterFiliere}
              onChange={(e) => setFilterFiliere(e.target.value)}
            >
              <option value="">Toutes les filières</option>
              {filieres.map((f) => (
                <option key={f.ID_FILIERE} value={f.ID_FILIERE}>
                  {f.CODE_FILIERE} — {f.NOM_FILIERE}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '140px' }}
              value={filterStatut}
              onChange={(e) => setFilterStatut(e.target.value)}
            >
              <option value="">Tous statuts</option>
              <option value="ACTIVE">Active</option>
              <option value="ANNULEE">Annulée</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des inscriptions...</p>
          </div>
        ) : inscriptions.length === 0 ? (
          <div className="state-box">Aucune inscription trouvée.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>CNE</th>
                  <th>Étudiant</th>
                  <th>Filière</th>
                  <th>Année univ.</th>
                  <th>Date</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {inscriptions.map((insc) => (
                  <tr key={insc.ID_INSCRIPTION}>
                    <td>#{insc.ID_INSCRIPTION}</td>
                    <td>
                      <strong>{insc.CNE}</strong>
                    </td>
                    <td>
                      {insc.NOM} {insc.PRENOM}
                    </td>
                    <td>
                      <span className="badge badge-info">{insc.CODE_FILIERE}</span>{' '}
                      {insc.NOM_FILIERE}
                    </td>
                    <td>{insc.ANNEE_UNIV}</td>
                    <td>{insc.DATE_INSCRIPTION}</td>
                    <td>
                      <StatutBadge statut={insc.STATUT} />
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Modifier"
                          onClick={() => openEdit(insc)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Supprimer"
                          onClick={() => setDeleteTarget(insc)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editingId ? 'Modifier une inscription' : 'Nouvelle inscription'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-group">
              <label>Étudiant *</label>
              <select
                className="form-control"
                value={form.idEtudiant}
                onChange={(e) => setForm({ ...form, idEtudiant: e.target.value })}
                disabled={Boolean(editingId)}
                required
              >
                <option value="">Sélectionner un étudiant...</option>
                {etudiants.map((e) => (
                  <option key={e.ID_ETUDIANT} value={e.ID_ETUDIANT}>
                    {e.CNE} — {e.NOM} {e.PRENOM}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Filière *</label>
              <select
                className="form-control"
                value={form.idFiliere}
                onChange={(e) => setForm({ ...form, idFiliere: e.target.value })}
                required
              >
                <option value="">Sélectionner une filière...</option>
                {filieres.map((f) => (
                  <option key={f.ID_FILIERE} value={f.ID_FILIERE}>
                    {f.CODE_FILIERE} — {f.NOM_FILIERE}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Année universitaire * (YYYY/YYYY)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="2026/2027"
                  value={form.anneeUniv}
                  onChange={(e) => setForm({ ...form, anneeUniv: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Statut *</label>
                <select
                  className="form-control"
                  value={form.statut}
                  onChange={(e) => setForm({ ...form, statut: e.target.value })}
                  required
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="ANNULEE">ANNULEE</option>
                </select>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setModalOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        message={
          deleteTarget
            ? `Supprimer l'inscription #${deleteTarget.ID_INSCRIPTION} de ${deleteTarget.NOM} ${deleteTarget.PRENOM} ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
```

## `frontend/src/pages/admin/ModulesPage.jsx`

```javascript
import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';

const EMPTY_FORM = {
  codeModule: '',
  nomModule: '',
  coefficient: '1',
  idFiliere: '',
  idSemestre: '',
};

export function ModulesPage() {
  const [modules, setModules] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [semestres, setSemestres] = useState([]);

  const [search, setSearch] = useState('');
  const [filterFiliere, setFilterFiliere] = useState('');
  const [filterSemestre, setFilterSemestre] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([apiRequest('/admin/filieres'), apiRequest('/admin/semestres')])
      .then(([filRes, semRes]) => {
        setFilieres(filRes.filieres);
        setSemestres(semRes.semestres);
      })
      .catch((err) => setError(err.message));
  }, []);

  const loadModules = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (filterFiliere) params.set('idFiliere', filterFiliere);
      if (filterSemestre) params.set('idSemestre', filterSemestre);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiRequest(`/admin/modules${qs}`);
      setModules(res.modules);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, filterFiliere, filterSemestre]);

  useEffect(() => {
    const timer = setTimeout(loadModules, 200);
    return () => clearTimeout(timer);
  }, [loadModules]);

  function openCreate() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      idFiliere: filieres[0]?.ID_FILIERE ? String(filieres[0].ID_FILIERE) : '',
      idSemestre: semestres[0]?.ID_SEMESTRE ? String(semestres[0].ID_SEMESTRE) : '',
    });
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(mod) {
    setEditingId(mod.ID_MODULE);
    setForm({
      codeModule: mod.CODE_MODULE || '',
      nomModule: mod.NOM_MODULE || '',
      coefficient: String(mod.COEFFICIENT ?? 1),
      idFiliere: String(mod.ID_FILIERE),
      idSemestre: String(mod.ID_SEMESTRE),
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        coefficient: Number(form.coefficient),
        idFiliere: Number(form.idFiliere),
        idSemestre: Number(form.idSemestre),
      };
      if (editingId) {
        const res = await apiRequest(`/admin/modules/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSuccess(res.message);
      } else {
        const res = await apiRequest('/admin/modules', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSuccess(res.message);
      }
      setModalOpen(false);
      await loadModules();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      const res = await apiRequest(`/admin/modules/${deleteTarget.ID_MODULE}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadModules();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Modules">
      <div className="page-header">
        <div>
          <h2>Modules d&apos;enseignement</h2>
          <p>Associez chaque module à une filière, un semestre et un coefficient.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          <span>Nouveau module</span>
        </button>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? (
        <div className="alert alert-success">
          <span>{success}</span>
          <button type="button" className="icon-btn" onClick={() => setSuccess('')}>
            ×
          </button>
        </div>
      ) : null}

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <div className="search-box">
              <Search size={16} />
              <input
                type="text"
                placeholder="Rechercher par code ou nom..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '180px' }}
              value={filterFiliere}
              onChange={(e) => setFilterFiliere(e.target.value)}
            >
              <option value="">Toutes les filières</option>
              {filieres.map((f) => (
                <option key={f.ID_FILIERE} value={f.ID_FILIERE}>
                  {f.CODE_FILIERE} — {f.NOM_FILIERE}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '150px' }}
              value={filterSemestre}
              onChange={(e) => setFilterSemestre(e.target.value)}
            >
              <option value="">Tous les semestres</option>
              {semestres.map((s) => (
                <option key={s.ID_SEMESTRE} value={s.ID_SEMESTRE}>
                  {s.CODE_SEMESTRE} — {s.LIBELLE}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des modules...</p>
          </div>
        ) : modules.length === 0 ? (
          <div className="state-box">Aucun module trouvé.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Module</th>
                  <th>Filière</th>
                  <th>Semestre</th>
                  <th>Coefficient</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {modules.map((m) => (
                  <tr key={m.ID_MODULE}>
                    <td>
                      <strong>{m.CODE_MODULE}</strong>
                    </td>
                    <td>{m.NOM_MODULE}</td>
                    <td>
                      <span className="badge badge-info">{m.CODE_FILIERE}</span>
                    </td>
                    <td>{m.CODE_SEMESTRE}</td>
                    <td>{m.COEFFICIENT}</td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Modifier"
                          onClick={() => openEdit(m)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Supprimer"
                          onClick={() => setDeleteTarget(m)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editingId ? 'Modifier un module' : 'Ajouter un module'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-grid-2">
              <div className="form-group">
                <label>Code module *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.codeModule}
                  onChange={(e) => setForm({ ...form, codeModule: e.target.value })}
                  maxLength={10}
                  required
                />
              </div>
              <div className="form-group">
                <label>Coefficient *</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="99.9"
                  className="form-control"
                  value={form.coefficient}
                  onChange={(e) => setForm({ ...form, coefficient: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Nom du module *</label>
              <input
                type="text"
                className="form-control"
                value={form.nomModule}
                onChange={(e) => setForm({ ...form, nomModule: e.target.value })}
                maxLength={100}
                required
              />
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Filière *</label>
                <select
                  className="form-control"
                  value={form.idFiliere}
                  onChange={(e) => setForm({ ...form, idFiliere: e.target.value })}
                  required
                >
                  <option value="">Sélectionner...</option>
                  {filieres.map((f) => (
                    <option key={f.ID_FILIERE} value={f.ID_FILIERE}>
                      {f.CODE_FILIERE} — {f.NOM_FILIERE}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Semestre *</label>
                <select
                  className="form-control"
                  value={form.idSemestre}
                  onChange={(e) => setForm({ ...form, idSemestre: e.target.value })}
                  required
                >
                  <option value="">Sélectionner...</option>
                  {semestres.map((s) => (
                    <option key={s.ID_SEMESTRE} value={s.ID_SEMESTRE}>
                      {s.CODE_SEMESTRE} — {s.LIBELLE}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setModalOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        message={
          deleteTarget
            ? `Supprimer le module ${deleteTarget.CODE_MODULE} — ${deleteTarget.NOM_MODULE} ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
```

## `frontend/src/pages/admin/NotesPage.jsx`

```javascript
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';
import { SessionBadge } from '../../components/StatusBadge';

export function NotesPage() {
  const [tab, setTab] = useState('notes');

  const [notes, setNotes] = useState([]);
  const [historique, setHistorique] = useState([]);
  const [inscriptions, setInscriptions] = useState([]);
  const [modules, setModules] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [semestres, setSemestres] = useState([]);

  const [search, setSearch] = useState('');
  const [filterFiliere, setFilterFiliere] = useState('');
  const [filterSemestre, setFilterSemestre] = useState('');
  const [filterSession, setFilterSession] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    idInscription: '',
    idModule: '',
    sessionEval: 'NORMALE',
    valeurNote: '',
  });
  const [editTarget, setEditTarget] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([
      apiRequest('/admin/inscriptions'),
      apiRequest('/admin/modules'),
      apiRequest('/admin/filieres'),
      apiRequest('/admin/semestres'),
    ])
      .then(([inscRes, modRes, filRes, semRes]) => {
        setInscriptions(inscRes.inscriptions);
        setModules(modRes.modules);
        setFilieres(filRes.filieres);
        setSemestres(semRes.semestres);
      })
      .catch((err) => setError(err.message));
  }, []);

  const loadNotes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (filterFiliere) params.set('idFiliere', filterFiliere);
      if (filterSemestre) params.set('idSemestre', filterSemestre);
      if (filterSession) params.set('sessionEval', filterSession);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const [notesRes, histRes] = await Promise.all([
        apiRequest(`/admin/notes${qs}`),
        apiRequest('/admin/notes/historique'),
      ]);
      setNotes(notesRes.notes);
      setHistorique(histRes.historique);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, filterFiliere, filterSemestre, filterSession]);

  useEffect(() => {
    const timer = setTimeout(loadNotes, 200);
    return () => clearTimeout(timer);
  }, [loadNotes]);

  const selectedInscription = useMemo(
    () => inscriptions.find((i) => String(i.ID_INSCRIPTION) === String(addForm.idInscription)),
    [inscriptions, addForm.idInscription]
  );

  const availableModules = useMemo(() => {
    if (!selectedInscription) return [];
    return modules.filter((m) => m.ID_FILIERE === selectedInscription.ID_FILIERE);
  }, [modules, selectedInscription]);

  function openAddModal() {
    const firstInsc = inscriptions[0];
    const firstMod = firstInsc
      ? modules.find((m) => m.ID_FILIERE === firstInsc.ID_FILIERE)
      : null;
    setAddForm({
      idInscription: firstInsc ? String(firstInsc.ID_INSCRIPTION) : '',
      idModule: firstMod ? String(firstMod.ID_MODULE) : '',
      sessionEval: 'NORMALE',
      valeurNote: '',
    });
    setFormError('');
    setAddOpen(true);
  }

  function handleInscriptionChange(newInscId) {
    const insc = inscriptions.find((i) => String(i.ID_INSCRIPTION) === String(newInscId));
    const firstMod = insc ? modules.find((m) => m.ID_FILIERE === insc.ID_FILIERE) : null;
    setAddForm((prev) => ({
      ...prev,
      idInscription: newInscId,
      idModule: firstMod ? String(firstMod.ID_MODULE) : '',
    }));
  }

  async function handleSaveNote(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const res = await apiRequest('/admin/notes', {
        method: 'POST',
        body: JSON.stringify({
          idInscription: Number(addForm.idInscription),
          idModule: Number(addForm.idModule),
          sessionEval: addForm.sessionEval,
          valeurNote: Number(addForm.valeurNote),
        }),
      });
      setSuccess(res.message);
      setAddOpen(false);
      await loadNotes();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function openEditModal(note) {
    setEditTarget(note);
    setEditValue(String(note.VALEUR_NOTE));
    setFormError('');
  }

  async function handleUpdateNote(e) {
    e.preventDefault();
    if (!editTarget) return;
    setFormError('');
    setSaving(true);
    try {
      const res = await apiRequest(`/admin/notes/${editTarget.ID_NOTE}`, {
        method: 'PUT',
        body: JSON.stringify({ valeurNote: Number(editValue) }),
      });
      setSuccess(res.message);
      setEditTarget(null);
      await loadNotes();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      const res = await apiRequest(`/admin/notes/${deleteTarget.ID_NOTE}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadNotes();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Notes">
      <div className="page-header">
        <div>
          <h2>Notes & Historique</h2>
          <p>
            Saisissez et mettez à jour les notes (0 à 20). Toute modification est
            tracée automatiquement dans l&apos;historique Oracle.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} />
          <span>Saisir une note</span>
        </button>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? (
        <div className="alert alert-success">
          <span>{success}</span>
          <button type="button" className="icon-btn" onClick={() => setSuccess('')}>
            ×
          </button>
        </div>
      ) : null}

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'notes' ? 'active' : ''}`}
          onClick={() => setTab('notes')}
        >
          Notes enregistrées ({notes.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'historique' ? 'active' : ''}`}
          onClick={() => setTab('historique')}
        >
          Historique des modifications ({historique.length})
        </button>
      </div>

      {tab === 'notes' ? (
        <div className="card">
          <div className="card-body" style={{ paddingBottom: 0 }}>
            <div className="toolbar">
              <div className="search-box">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Rechercher étudiant (CNE, nom) ou module..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="form-control"
                style={{ width: 'auto', minWidth: '165px' }}
                value={filterFiliere}
                onChange={(e) => setFilterFiliere(e.target.value)}
              >
                <option value="">Toutes filières</option>
                {filieres.map((f) => (
                  <option key={f.ID_FILIERE} value={f.ID_FILIERE}>
                    {f.CODE_FILIERE}
                  </option>
                ))}
              </select>

              <select
                className="form-control"
                style={{ width: 'auto', minWidth: '140px' }}
                value={filterSemestre}
                onChange={(e) => setFilterSemestre(e.target.value)}
              >
                <option value="">Tous semestres</option>
                {semestres.map((s) => (
                  <option key={s.ID_SEMESTRE} value={s.ID_SEMESTRE}>
                    {s.CODE_SEMESTRE}
                  </option>
                ))}
              </select>

              <select
                className="form-control"
                style={{ width: 'auto', minWidth: '145px' }}
                value={filterSession}
                onChange={(e) => setFilterSession(e.target.value)}
              >
                <option value="">Toutes sessions</option>
                <option value="NORMALE">Normale</option>
                <option value="RATTRAPAGE">Rattrapage</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="state-box">
              <div className="spinner" />
              <p>Chargement des notes...</p>
            </div>
          ) : notes.length === 0 ? (
            <div className="state-box">Aucune note trouvée.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th>Filière</th>
                    <th>Sem.</th>
                    <th>Module</th>
                    <th>Session</th>
                    <th>Note / 20</th>
                    <th>Date saisie</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {notes.map((n) => (
                    <tr key={n.ID_NOTE}>
                      <td>
                        <strong>{n.CNE}</strong> — {n.NOM} {n.PRENOM}
                      </td>
                      <td>
                        <span className="badge badge-info">{n.CODE_FILIERE}</span>
                      </td>
                      <td>{n.CODE_SEMESTRE}</td>
                      <td>
                        {n.CODE_MODULE} — {n.NOM_MODULE}
                      </td>
                      <td>
                        <SessionBadge session={n.SESSION_EVAL} />
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            n.VALEUR_NOTE >= 10 ? 'badge-success' : 'badge-danger'
                          }`}
                        >
                          {n.VALEUR_NOTE} / 20
                        </span>
                      </td>
                      <td>{n.DATE_SAISIE}</td>
                      <td>
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="icon-btn"
                            title="Modifier la note"
                            onClick={() => openEditModal(n)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger"
                            title="Supprimer la note"
                            onClick={() => setDeleteTarget(n)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          {historique.length === 0 ? (
            <div className="state-box">Aucun historique enregistré.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date modification</th>
                    <th>Opération</th>
                    <th>Étudiant</th>
                    <th>Module</th>
                    <th>Ancienne note</th>
                    <th>Nouvelle note</th>
                    <th>Utilisateur DB</th>
                  </tr>
                </thead>
                <tbody>
                  {historique.map((h) => (
                    <tr key={h.ID_HISTORIQUE}>
                      <td>{h.DATE_MODIF}</td>
                      <td>
                        <span className="badge badge-info">{h.OPERATION}</span>
                      </td>
                      <td>
                        {h.ETUDIANT_NOM ? `${h.ETUDIANT_NOM} (${h.CNE})` : `Note #${h.ID_NOTE}`}
                      </td>
                      <td>{h.CODE_MODULE ? `${h.CODE_MODULE} — ${h.NOM_MODULE}` : '—'}</td>
                      <td>{h.ANCIENNE_VALEUR ?? '—'}</td>
                      <td>
                        <strong>{h.NOUVELLE_VALEUR ?? '—'}</strong>
                      </td>
                      <td>{h.UTILISATEUR}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add/Upsert Grade Modal */}
      <Modal
        open={addOpen}
        title="Saisir une note"
        onClose={() => setAddOpen(false)}
      >
        <form onSubmit={handleSaveNote}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-group">
              <label>Inscription (Étudiant) *</label>
              <select
                className="form-control"
                value={addForm.idInscription}
                onChange={(e) => handleInscriptionChange(e.target.value)}
                required
              >
                <option value="">Sélectionner...</option>
                {inscriptions.map((i) => (
                  <option key={i.ID_INSCRIPTION} value={i.ID_INSCRIPTION}>
                    {i.CNE} — {i.NOM} {i.PRENOM} ({i.CODE_FILIERE} {i.ANNEE_UNIV})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Module *</label>
              <select
                className="form-control"
                value={addForm.idModule}
                onChange={(e) => setAddForm({ ...addForm, idModule: e.target.value })}
                required
              >
                <option value="">Sélectionner un module...</option>
                {availableModules.map((m) => (
                  <option key={m.ID_MODULE} value={m.ID_MODULE}>
                    [{m.CODE_SEMESTRE}] {m.CODE_MODULE} — {m.NOM_MODULE} (coef. {m.COEFFICIENT})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Session *</label>
                <select
                  className="form-control"
                  value={addForm.sessionEval}
                  onChange={(e) => setAddForm({ ...addForm, sessionEval: e.target.value })}
                  required
                >
                  <option value="NORMALE">NORMALE</option>
                  <option value="RATTRAPAGE">RATTRAPAGE</option>
                </select>
              </div>
              <div className="form-group">
                <label>Note / 20 *</label>
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  max="20"
                  className="form-control"
                  value={addForm.valeurNote}
                  onChange={(e) => setAddForm({ ...addForm, valeurNote: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setAddOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Grade Modal */}
      <Modal
        open={Boolean(editTarget)}
        title="Modifier la note"
        onClose={() => setEditTarget(null)}
      >
        <form onSubmit={handleUpdateNote}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            {editTarget ? (
              <p style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
                <strong>
                  {editTarget.NOM} {editTarget.PRENOM}
                </strong>{' '}
                — {editTarget.CODE_MODULE} ({editTarget.SESSION_EVAL})
              </p>
            ) : null}
            <div className="form-group">
              <label>Nouvelle note / 20 *</label>
              <input
                type="number"
                step="0.25"
                min="0"
                max="20"
                className="form-control"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setEditTarget(null)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Mise à jour...' : 'Mettre à jour'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        message={
          deleteTarget
            ? `Supprimer la note de ${deleteTarget.NOM} ${deleteTarget.PRENOM} sur ${deleteTarget.CODE_MODULE} ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
```

## `frontend/src/pages/admin/ResultatsPage.jsx`

```javascript
import { useCallback, useEffect, useState } from 'react';
import { Calculator, Eye, EyeOff, Search } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { DecisionBadge, PublieBadge } from '../../components/StatusBadge';

export function ResultatsPage() {
  const [resultats, setResultats] = useState([]);
  const [filieres, setFilieres] = useState([]);

  const [search, setSearch] = useState('');
  const [filterFiliere, setFilterFiliere] = useState('');
  const [filterDecision, setFilterDecision] = useState('');
  const [filterPublie, setFilterPublie] = useState('');

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    apiRequest('/admin/filieres')
      .then((res) => setFilieres(res.filieres))
      .catch((err) => setError(err.message));
  }, []);

  const loadResultats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (filterFiliere) params.set('idFiliere', filterFiliere);
      if (filterDecision) params.set('decision', filterDecision);
      if (filterPublie) params.set('publie', filterPublie);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiRequest(`/admin/resultats${qs}`);
      setResultats(res.resultats);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, filterFiliere, filterDecision, filterPublie]);

  useEffect(() => {
    const timer = setTimeout(loadResultats, 200);
    return () => clearTimeout(timer);
  }, [loadResultats]);

  async function handleGenerer() {
    setGenerating(true);
    setError('');
    setSuccess('');
    try {
      const res = await apiRequest('/admin/resultats/generer', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      setSuccess(res.message);
      await loadResultats();
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  async function handleTogglePublish(resRow) {
    const nextPublie = resRow.PUBLIE === 'O' ? 'N' : 'O';
    setTogglingId(resRow.ID_RESULTAT);
    setError('');
    try {
      const res = await apiRequest(`/admin/resultats/${resRow.ID_RESULTAT}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ publie: nextPublie }),
      });
      setSuccess(res.message);
      setResultats((prev) =>
        prev.map((item) =>
          item.ID_RESULTAT === resRow.ID_RESULTAT
            ? { ...item, PUBLIE: res.resultat.PUBLIE }
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <Layout title="Résultats & Classements">
      <div className="page-header">
        <div>
          <h2>Résultats académiques</h2>
          <p>
            Calculez les moyennes, consultez le classement par filière et publiez
            les résultats individuellement aux étudiants.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-teal"
          onClick={handleGenerer}
          disabled={generating}
        >
          <Calculator size={18} />
          <span>{generating ? 'Calcul en cours...' : 'Générer / Recalculer'}</span>
        </button>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? (
        <div className="alert alert-success">
          <span>{success}</span>
          <button type="button" className="icon-btn" onClick={() => setSuccess('')}>
            ×
          </button>
        </div>
      ) : null}

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <div className="search-box">
              <Search size={16} />
              <input
                type="text"
                placeholder="Rechercher par CNE, nom ou prénom..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '170px' }}
              value={filterFiliere}
              onChange={(e) => setFilterFiliere(e.target.value)}
            >
              <option value="">Toutes filières</option>
              {filieres.map((f) => (
                <option key={f.ID_FILIERE} value={f.ID_FILIERE}>
                  {f.CODE_FILIERE} — {f.NOM_FILIERE}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '150px' }}
              value={filterDecision}
              onChange={(e) => setFilterDecision(e.target.value)}
            >
              <option value="">Toutes décisions</option>
              <option value="ADMIS">Admis</option>
              <option value="RATTRAPAGE">Rattrapage</option>
              <option value="AJOURNE">Ajourné</option>
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '150px' }}
              value={filterPublie}
              onChange={(e) => setFilterPublie(e.target.value)}
            >
              <option value="">Toutes publications</option>
              <option value="O">Publiés</option>
              <option value="N">Masqués</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des résultats...</p>
          </div>
        ) : resultats.length === 0 ? (
          <div className="state-box">Aucun résultat trouvé.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>CNE</th>
                  <th>Étudiant</th>
                  <th>Filière</th>
                  <th>Année</th>
                  <th>Moyenne</th>
                  <th>Modules validés</th>
                  <th>Décision</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {resultats.map((r) => (
                  <tr key={r.ID_RESULTAT}>
                    <td>
                      <strong>{r.RANG ? `#${r.RANG}` : '—'}</strong>
                    </td>
                    <td>{r.CNE}</td>
                    <td>
                      {r.NOM} {r.PRENOM}
                    </td>
                    <td>
                      <span className="badge badge-info">{r.CODE_FILIERE}</span>
                    </td>
                    <td>{r.ANNEE_UNIV}</td>
                    <td>
                      <strong>{r.MOYENNE !== null ? `${r.MOYENNE} / 20` : '—'}</strong>
                    </td>
                    <td>{r.NB_MODULES_VALIDES}</td>
                    <td>
                      <DecisionBadge decision={r.DECISION} />
                    </td>
                    <td>
                      <PublieBadge publie={r.PUBLIE} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          r.PUBLIE === 'O' ? 'btn-outline' : 'btn-primary'
                        }`}
                        disabled={togglingId === r.ID_RESULTAT}
                        onClick={() => handleTogglePublish(r)}
                      >
                        {r.PUBLIE === 'O' ? (
                          <>
                            <EyeOff size={14} />
                            <span>Masquer</span>
                          </>
                        ) : (
                          <>
                            <Eye size={14} />
                            <span>Publier</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
```

## `frontend/src/pages/admin/SemestresPage.jsx`

```javascript
import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';

const EMPTY_FORM = { codeSemestre: '', libelle: '' };

export function SemestresPage() {
  const [semestres, setSemestres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSemestres = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/semestres');
      setSemestres(res.semestres);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSemestres();
  }, [loadSemestres]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(s) {
    setEditingId(s.ID_SEMESTRE);
    setForm({
      codeSemestre: s.CODE_SEMESTRE || '',
      libelle: s.LIBELLE || '',
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editingId) {
        const res = await apiRequest(`/admin/semestres/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      } else {
        const res = await apiRequest('/admin/semestres', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      }
      setModalOpen(false);
      await loadSemestres();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      const res = await apiRequest(`/admin/semestres/${deleteTarget.ID_SEMESTRE}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadSemestres();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Semestres">
      <div className="page-header">
        <div>
          <h2>Semestres</h2>
          <p>Structurez le découpage semestriel de l&apos;année universitaire.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          <span>Nouveau semestre</span>
        </button>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? (
        <div className="alert alert-success">
          <span>{success}</span>
          <button type="button" className="icon-btn" onClick={() => setSuccess('')}>
            ×
          </button>
        </div>
      ) : null}

      <div className="card">
        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des semestres...</p>
          </div>
        ) : semestres.length === 0 ? (
          <div className="state-box">Aucun semestre enregistré.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Libellé</th>
                  <th>Modules rattachés</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {semestres.map((s) => (
                  <tr key={s.ID_SEMESTRE}>
                    <td>
                      <strong>{s.CODE_SEMESTRE}</strong>
                    </td>
                    <td>{s.LIBELLE}</td>
                    <td>
                      <span className="badge badge-info">{s.NB_MODULES}</span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Modifier"
                          onClick={() => openEdit(s)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Supprimer"
                          onClick={() => setDeleteTarget(s)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editingId ? 'Modifier un semestre' : 'Ajouter un semestre'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-group">
              <label>Code semestre * (ex: S1, S2)</label>
              <input
                type="text"
                className="form-control"
                value={form.codeSemestre}
                onChange={(e) => setForm({ ...form, codeSemestre: e.target.value })}
                maxLength={5}
                required
              />
            </div>
            <div className="form-group">
              <label>Libellé *</label>
              <input
                type="text"
                className="form-control"
                value={form.libelle}
                onChange={(e) => setForm({ ...form, libelle: e.target.value })}
                maxLength={50}
                required
              />
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setModalOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        message={
          deleteTarget
            ? `Supprimer le semestre ${deleteTarget.CODE_SEMESTRE} (${deleteTarget.LIBELLE}) ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
```

## `frontend/src/pages/ChangePasswordPage.jsx`

```javascript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function ChangePasswordPage() {
  const { user, changePassword, logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isForced = Boolean(user?.mustChangePassword);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('La confirmation du nouveau mot de passe ne correspond pas.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await changePassword(currentPassword, newPassword);
      setSuccess('Mot de passe mis à jour avec succès. Redirection...');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        navigate(data.user.role === 'ADMIN' ? '/admin' : '/etudiant', {
          replace: true,
        });
      }, 800);
    } catch (err) {
      setError(err.message || 'Impossible de modifier le mot de passe.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        background: 'var(--bg-app)',
      }}
    >
      <div className="auth-card" style={{ maxWidth: '480px' }}>
        <div className="auth-card-header">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: isForced ? 'var(--warning)' : 'var(--primary)',
              fontWeight: 600,
              fontSize: '0.85rem',
              marginBottom: '0.5rem',
            }}
          >
            {isForced ? <ShieldAlert size={18} /> : <KeyRound size={18} />}
            <span>
              {isForced
                ? 'Première connexion — Action requise'
                : 'Sécurité du compte'}
            </span>
          </div>
          <h2>Changer votre mot de passe</h2>
          <p>
            Compte connecté :{' '}
            <strong>{user?.role === 'ADMIN' ? user?.username : user?.email}</strong>
          </p>
        </div>

        {isForced ? (
          <div className="alert alert-info">
            Vous devez remplacer votre mot de passe temporaire avant d&apos;accéder
            au portail.
          </div>
        ) : null}

        {error ? <div className="alert alert-error">{error}</div> : null}
        {success ? <div className="alert alert-success">{success}</div> : null}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="currentPassword">Mot de passe actuel</label>
            <input
              id="currentPassword"
              type="password"
              className="form-control"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">Nouveau mot de passe</label>
            <input
              id="newPassword"
              type="password"
              className="form-control"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <small style={{ color: 'var(--text-light)', fontSize: '0.78rem' }}>
              Au moins 8 caractères avec majuscule, minuscule, chiffre et caractère spécial.
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</label>
            <input
              id="confirmPassword"
              type="password"
              className="form-control"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.75rem' }}>
            {!isForced ? (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() =>
                  navigate(user?.role === 'ADMIN' ? '/admin' : '/etudiant')
                }
              >
                Retour
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                <span>Déconnexion</span>
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={submitting}
            >
              {submitting ? 'Enregistrement...' : 'Valider le nouveau mot de passe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
```

## `frontend/src/pages/LoginPage.jsx`

```javascript
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { GraduationCap, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    if (user.mustChangePassword) {
      return <Navigate to="/changer-mot-de-passe" replace />;
    }
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/etudiant'} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Veuillez saisir votre identifiant et votre mot de passe.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login(identifier.trim(), password);
      if (data.mustChangePassword) {
        navigate('/changer-mot-de-passe', { replace: true });
      } else {
        navigate(data.user.role === 'ADMIN' ? '/admin' : '/etudiant', {
          replace: true,
        });
      }
    } catch (err) {
      setError(err.message || 'Identifiant ou mot de passe incorrect.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="auth-hero-badge">
          <GraduationCap size={18} />
          <span>Plateforme Universitaire</span>
        </div>
        <h1>Gestion de Scolarité</h1>
        <p>
          Portail académique unifié pour le suivi des inscriptions, des modules,
          des notes et de la publication des résultats sur Oracle Database 21c.
        </p>

        <div className="auth-highlights">
          <div className="auth-highlight-item">
            <ShieldCheck size={20} color="#0284c7" />
            <span>Espace Administrateur : pilotage complet et publication individuelle</span>
          </div>
          <div className="auth-highlight-item">
            <UserCheck size={20} color="#0d9488" />
            <span>Espace Étudiant : consultation sécurisée des notes et résultats publiés</span>
          </div>
          <div className="auth-highlight-item">
            <Lock size={20} color="#d97706" />
            <span>Authentification sécurisée avec changement obligatoire à la 1ʳᵉ connexion</span>
          </div>
        </div>
      </section>

      <section className="auth-form-container">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Connexion au portail</h2>
            <p>Accédez à votre espace Administrateur ou Étudiant.</p>
          </div>

          <div className="auth-hint-box">
            <strong>Administrateur :</strong> utilisez l&apos;identifiant <code>ADMIN</code>.
            <br />
            <strong>Étudiant :</strong> utilisez votre adresse email universitaire.
          </div>

          {error ? <div className="alert alert-error">{error}</div> : null}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="identifier">Identifiant ou Email</label>
              <input
                id="identifier"
                type="text"
                className="form-control"
                placeholder="ADMIN ou prenom.nom@etu.fpl.ma"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder="Entrez votre mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.72rem', marginTop: '0.35rem' }}
              disabled={submitting}
            >
              {submitting ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
```

## `frontend/src/pages/student/StudentDashboardPage.jsx`

```javascript
import { useEffect, useState } from 'react';
import { Award, BookOpen, CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { StatCard } from '../../components/StatCard';
import { DecisionBadge } from '../../components/StatusBadge';

export function StudentDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [dashRes, notesRes] = await Promise.all([
          apiRequest('/etudiant/dashboard'),
          apiRequest('/etudiant/notes'),
        ]);
        if (active) {
          setDashboard(dashRes);
          setNotes(notesRes.notes || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const validatedCount = notes.filter((n) => Number(n.VALEUR_NOTE) >= 10).length;
  const avgGrades =
    notes.length > 0
      ? (
          notes.reduce((sum, n) => sum + Number(n.VALEUR_NOTE), 0) / notes.length
        ).toFixed(2)
      : '—';

  const activeInsc = dashboard?.inscriptions?.[0] || null;

  return (
    <Layout title="Mon Tableau de bord">
      {error ? <div className="alert alert-error">{error}</div> : null}

      {loading ? (
        <div className="card">
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement de votre espace étudiant...</p>
          </div>
        </div>
      ) : dashboard ? (
        <>
          <div className="page-header">
            <div>
              <h2>
                Bonjour, {dashboard.etudiant.PRENOM} {dashboard.etudiant.NOM}
              </h2>
              <p>
                {activeInsc
                  ? `Filière : ${activeInsc.CODE_FILIERE} — ${activeInsc.NOM_FILIERE} (${activeInsc.ANNEE_UNIV})`
                  : 'Aucune inscription enregistrée'}
              </p>
            </div>
          </div>

          <div className="stats-grid">
            <StatCard
              label="Modules inscrits"
              value={dashboard.stats.NB_MODULES}
              sub="Sur vos inscriptions actives"
              icon={BookOpen}
              tone="blue"
            />
            <StatCard
              label="Notes saisies"
              value={dashboard.stats.NB_NOTES}
              sub={`${validatedCount} note(s) >= 10/20`}
              icon={FileSpreadsheet}
              tone="teal"
            />
            <StatCard
              label="Moyenne des notes"
              value={avgGrades === '—' ? '—' : `${avgGrades} / 20`}
              sub="Calculée sur les notes saisies"
              icon={CheckCircle2}
              tone="green"
            />
            <StatCard
              label="Résultats publiés"
              value={dashboard.stats.NB_RESULTATS_PUBLIES}
              sub="Visible(s) uniquement après publication"
              icon={Award}
              tone="amber"
            />
          </div>

          <div className="charts-grid">
            <div className="card">
              <div className="card-header">
                <h3>Progression par module (Notes / 20)</h3>
              </div>
              <div className="card-body">
                {notes.length === 0 ? (
                  <div className="state-box" style={{ padding: '1.25rem' }}>
                    Aucune note enregistrée pour le moment.
                  </div>
                ) : (
                  <div className="bar-chart-list">
                    {notes.slice(0, 8).map((n) => (
                      <div key={n.ID_NOTE}>
                        <div className="bar-row-head">
                          <span>
                            <strong>{n.CODE_MODULE}</strong> ({n.CODE_SEMESTRE})
                          </span>
                          <span>
                            <strong>{n.VALEUR_NOTE} / 20</strong>
                          </span>
                        </div>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{
                              width: `${Math.min(100, (Number(n.VALEUR_NOTE) / 20) * 100)}%`,
                              background:
                                Number(n.VALEUR_NOTE) >= 10
                                  ? 'linear-gradient(90deg, #60a5fa, #38bdf8)'
                                  : 'linear-gradient(90deg, #dc2626, #f59e0b)',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>Résultats officiels publiés</h3>
              </div>
              <div className="card-body">
                {dashboard.resultatsPublies.length === 0 ? (
                  <div className="state-box" style={{ padding: '1.5rem' }}>
                    Aucun résultat publié pour le moment.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '1rem' }}>
                    {dashboard.resultatsPublies.map((r) => (
                      <div
                        key={r.ID_RESULTAT}
                        style={{
                          padding: '1rem',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-sm)',
                          background: '#f8fbff',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '0.5rem',
                          }}
                        >
                          <strong>
                            {r.CODE_FILIERE} — {r.ANNEE_UNIV}
                          </strong>
                          <DecisionBadge decision={r.DECISION} />
                        </div>
                        <div className="info-grid">
                          <div>
                            <div className="info-item-label">Moyenne générale</div>
                            <div className="info-item-value">{r.MOYENNE} / 20</div>
                          </div>
                          <div>
                            <div className="info-item-label">Modules validés</div>
                            <div className="info-item-value">{r.NB_MODULES_VALIDES}</div>
                          </div>
                          <div>
                            <div className="info-item-label">Classement</div>
                            <div className="info-item-value">
                              {r.RANG ? `#${r.RANG}` : '—'}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </Layout>
  );
}
```

## `frontend/src/pages/student/StudentInscriptionsPage.jsx`

```javascript
import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { StatutBadge } from '../../components/StatusBadge';

export function StudentInscriptionsPage() {
  const [inscriptions, setInscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/etudiant/inscriptions')
      .then((res) => setInscriptions(res.inscriptions))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Mes Inscriptions">
      <div className="page-header">
        <div>
          <h2>Historique de mes inscriptions</h2>
          <p>Vos inscriptions administratives par année universitaire et filière.</p>
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="card">
        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement de vos inscriptions...</p>
          </div>
        ) : inscriptions.length === 0 ? (
          <div className="state-box">Aucune inscription enregistrée.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Année universitaire</th>
                  <th>Code filière</th>
                  <th>Filière</th>
                  <th>Description</th>
                  <th>Date d&apos;inscription</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {inscriptions.map((i) => (
                  <tr key={i.ID_INSCRIPTION}>
                    <td>
                      <strong>{i.ANNEE_UNIV}</strong>
                    </td>
                    <td>
                      <span className="badge badge-info">{i.CODE_FILIERE}</span>
                    </td>
                    <td>{i.NOM_FILIERE}</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {i.DESCRIPTION || '—'}
                    </td>
                    <td>{i.DATE_INSCRIPTION}</td>
                    <td>
                      <StatutBadge statut={i.STATUT} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
```

## `frontend/src/pages/student/StudentModulesPage.jsx`

```javascript
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';

export function StudentModulesPage() {
  const [modules, setModules] = useState([]);
  const [semestreFilter, setSemestreFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/etudiant/modules')
      .then((res) => setModules(res.modules))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const semestres = useMemo(() => {
    const map = new Map();
    modules.forEach((m) => {
      if (!map.has(m.CODE_SEMESTRE)) {
        map.set(m.CODE_SEMESTRE, m.LIBELLE_SEMESTRE);
      }
    });
    return Array.from(map.entries());
  }, [modules]);

  const filtered = useMemo(() => {
    if (!semestreFilter) return modules;
    return modules.filter((m) => m.CODE_SEMESTRE === semestreFilter);
  }, [modules, semestreFilter]);

  return (
    <Layout title="Mes Modules">
      <div className="page-header">
        <div>
          <h2>Modules inscrits</h2>
          <p>Liste des modules rattachés à votre parcours académique.</p>
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '180px' }}
              value={semestreFilter}
              onChange={(e) => setSemestreFilter(e.target.value)}
            >
              <option value="">Tous les semestres</option>
              {semestres.map(([code, libelle]) => (
                <option key={code} value={code}>
                  {code} — {libelle}
                </option>
              ))}
            </select>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              {filtered.length} module(s)
            </span>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement de vos modules...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="state-box">Aucun module trouvé.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Année</th>
                  <th>Filière</th>
                  <th>Semestre</th>
                  <th>Code module</th>
                  <th>Intitulé du module</th>
                  <th>Coefficient</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={`${m.ID_INSCRIPTION}-${m.ID_MODULE}`}>
                    <td>{m.ANNEE_UNIV}</td>
                    <td>
                      <span className="badge badge-info">{m.CODE_FILIERE}</span>
                    </td>
                    <td>{m.CODE_SEMESTRE}</td>
                    <td>
                      <strong>{m.CODE_MODULE}</strong>
                    </td>
                    <td>{m.NOM_MODULE}</td>
                    <td>{m.COEFFICIENT}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
```

## `frontend/src/pages/student/StudentNotesPage.jsx`

```javascript
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { SessionBadge } from '../../components/StatusBadge';

export function StudentNotesPage() {
  const [notes, setNotes] = useState([]);
  const [semestreFilter, setSemestreFilter] = useState('');
  const [sessionFilter, setSessionFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/etudiant/notes')
      .then((res) => setNotes(res.notes))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const semestres = useMemo(() => {
    const set = new Set(notes.map((n) => n.CODE_SEMESTRE));
    return Array.from(set);
  }, [notes]);

  const filtered = useMemo(() => {
    return notes.filter((n) => {
      if (semestreFilter && n.CODE_SEMESTRE !== semestreFilter) return false;
      if (sessionFilter && n.SESSION_EVAL !== sessionFilter) return false;
      return true;
    });
  }, [notes, semestreFilter, sessionFilter]);

  return (
    <Layout title="Mes Notes">
      <div className="page-header">
        <div>
          <h2>Relevé de mes notes</h2>
          <p>Consultez vos notes par semestre, module et session d&apos;évaluation.</p>
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '160px' }}
              value={semestreFilter}
              onChange={(e) => setSemestreFilter(e.target.value)}
            >
              <option value="">Tous les semestres</option>
              {semestres.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '160px' }}
              value={sessionFilter}
              onChange={(e) => setSessionFilter(e.target.value)}
            >
              <option value="">Toutes sessions</option>
              <option value="NORMALE">Normale</option>
              <option value="RATTRAPAGE">Rattrapage</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement de vos notes...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="state-box">Aucune note disponible.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Semestre</th>
                  <th>Module</th>
                  <th>Coefficient</th>
                  <th>Session</th>
                  <th>Note / 20</th>
                  <th>Appréciation</th>
                  <th>Date saisie</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((n) => {
                  const validated = Number(n.VALEUR_NOTE) >= 10;
                  return (
                    <tr key={n.ID_NOTE}>
                      <td>{n.CODE_SEMESTRE}</td>
                      <td>
                        <strong>{n.CODE_MODULE}</strong> — {n.NOM_MODULE}
                      </td>
                      <td>{n.COEFFICIENT}</td>
                      <td>
                        <SessionBadge session={n.SESSION_EVAL} />
                      </td>
                      <td>
                        <strong>{n.VALEUR_NOTE} / 20</strong>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            validated ? 'badge-success' : 'badge-danger'
                          }`}
                        >
                          {validated ? 'Validé' : 'Non validé'}
                        </span>
                      </td>
                      <td>{n.DATE_SAISIE}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
```

## `frontend/src/pages/student/StudentProfilPage.jsx`

```javascript
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';

export function StudentProfilPage() {
  const [etudiant, setEtudiant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/etudiant/profil')
      .then((res) => setEtudiant(res.etudiant))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Mon Profil">
      <div className="page-header">
        <div>
          <h2>Informations personnelles</h2>
          <p>Consultez vos coordonnées enregistrées auprès de la scolarité.</p>
        </div>
        <Link to="/changer-mot-de-passe" className="btn btn-outline">
          <KeyRound size={16} />
          <span>Modifier mon mot de passe</span>
        </Link>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="card">
        <div className="card-body">
          {loading ? (
            <div className="state-box">
              <div className="spinner" />
              <p>Chargement de votre profil...</p>
            </div>
          ) : etudiant ? (
            <div className="info-grid">
              <div className="info-item">
                <div className="info-item-label">CNE</div>
                <div className="info-item-value">{etudiant.CNE}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Nom</div>
                <div className="info-item-value">{etudiant.NOM}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Prénom</div>
                <div className="info-item-value">{etudiant.PRENOM}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Date de naissance</div>
                <div className="info-item-value">{etudiant.DATE_NAISSANCE}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Email universitaire</div>
                <div className="info-item-value">{etudiant.EMAIL}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Téléphone</div>
                <div className="info-item-value">{etudiant.TELEPHONE || 'Non renseigné'}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Dossier créé le</div>
                <div className="info-item-value">{etudiant.DATE_CREATION}</div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </Layout>
  );
}
```

## `frontend/src/pages/student/StudentResultatsPage.jsx`

```javascript
import { useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { DecisionBadge } from '../../components/StatusBadge';

export function StudentResultatsPage() {
  const [resultats, setResultats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/etudiant/resultats')
      .then((res) => setResultats(res.resultats))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Mes Résultats">
      <div className="page-header">
        <div>
          <h2>Résultats publiés</h2>
          <p>
            Seuls les résultats officiellement publiés par l&apos;administration
            sont affichés ici.
          </p>
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="card">
        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement de vos résultats...</p>
          </div>
        ) : resultats.length === 0 ? (
          <div className="state-box">
            <Award size={36} style={{ color: 'var(--text-light)', marginBottom: '0.6rem' }} />
            <p>
              <strong>Aucun résultat publié pour le moment.</strong>
            </p>
            <p style={{ fontSize: '0.86rem', marginTop: '0.35rem' }}>
              Votre résultat apparaîtra dès sa publication par la scolarité.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Année universitaire</th>
                  <th>Filière</th>
                  <th>Moyenne générale</th>
                  <th>Modules validés</th>
                  <th>Rang</th>
                  <th>Décision</th>
                  <th>Date de calcul</th>
                </tr>
              </thead>
              <tbody>
                {resultats.map((r) => (
                  <tr key={r.ID_RESULTAT}>
                    <td>
                      <strong>{r.ANNEE_UNIV}</strong>
                    </td>
                    <td>
                      <span className="badge badge-info">{r.CODE_FILIERE}</span>{' '}
                      {r.NOM_FILIERE}
                    </td>
                    <td>
                      <strong>{r.MOYENNE} / 20</strong>
                    </td>
                    <td>{r.NB_MODULES_VALIDES}</td>
                    <td>
                      <strong>{r.RANG ? `#${r.RANG}` : '—'}</strong>
                    </td>
                    <td>
                      <DecisionBadge decision={r.DECISION} />
                    </td>
                    <td>{r.DATE_CALCUL}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
```

## `frontend/src/styles/global.css`

```css
:root {
  --bg-app: #f4f8ff;
  --bg-card: #ffffff;
  --bg-sidebar: #f0f7ff;
  --bg-sidebar-hover: #dbeafe;
  --bg-sidebar-active: #60a5fa;
  --text-main: #0f172a;
  --text-muted: #475569;
  --text-light: #64748b;
  --border: #dbeafe;
  --border-subtle: #e2e8f0;
  --primary: #60a5fa;
  --primary-hover: #3b82f6;
  --primary-on: #0b2545;
  --primary-ink: #0284c7;
  --primary-soft: #e0f2fe;
  --teal: #0d9488;
  --teal-soft: #f0fdfa;
  --success: #15803d;
  --success-soft: #dcfce7;
  --warning: #b45309;
  --warning-soft: #fef3c7;
  --danger: #b91c1c;
  --danger-soft: #fee2e2;
  --shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 6px 20px rgba(96, 165, 250, 0.14);
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --sidebar-width: 260px;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background-color: var(--bg-app);
  color: var(--text-main);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

a {
  color: var(--primary-ink);
  transition: color 0.15s ease;
}

a:hover {
  color: var(--primary-hover);
}

button,
input,
select,
textarea {
  font-family: inherit;
  font-size: 0.925rem;
}

/* ---------- Auth Screens ---------- */
.auth-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  background: linear-gradient(135deg, #60a5fa 0%, #93c5fd 55%, #bae6fd 100%);
}

.auth-hero {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 3rem 4rem;
  color: #0b2545;
}

.auth-hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.95);
  color: #0b2545;
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
  width: fit-content;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
}

.auth-hero h1 {
  font-size: 2.35rem;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 1rem;
  color: #0b2545;
}

.auth-hero p {
  color: #1e3a5f;
  font-size: 1.02rem;
  max-width: 480px;
  margin-bottom: 2rem;
}

.auth-highlights {
  display: grid;
  gap: 0.85rem;
  max-width: 450px;
}

.auth-highlight-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.9rem 1rem;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  border-radius: var(--radius-md);
  color: #0f172a;
  font-size: 0.92rem;
  font-weight: 500;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
}

.auth-form-container {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-app);
  padding: 2rem;
}

.auth-card {
  width: 100%;
  max-width: 440px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 2.25rem;
  box-shadow: var(--shadow-md);
}

.auth-card-header {
  margin-bottom: 1.75rem;
}

.auth-card-header h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 0.35rem;
}

.auth-card-header p {
  color: var(--text-muted);
  font-size: 0.9rem;
}

.auth-hint-box {
  background: #f0f7ff;
  border: 1px solid #93c5fd;
  color: #0c4a6e;
  border-radius: var(--radius-sm);
  padding: 0.75rem 0.95rem;
  font-size: 0.84rem;
  margin-bottom: 1.25rem;
}

/* ---------- App Shell ---------- */
.app-shell {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: var(--sidebar-width);
  background: var(--bg-sidebar);
  color: var(--text-main);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 40;
  transition: transform 0.25s ease;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.25rem;
  border-bottom: 1px solid var(--border);
}

.sidebar-brand-title {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.sidebar-logo {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, #60a5fa, #38bdf8);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 3px 10px rgba(96, 165, 250, 0.35);
}

.sidebar-brand h2 {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.2;
  color: var(--text-main);
}

.sidebar-brand span {
  font-size: 0.74rem;
  color: var(--text-light);
  display: block;
}

.sidebar-close-btn {
  display: none;
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
}

.sidebar-nav {
  flex: 1;
  padding: 1rem 0.75rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.sidebar-section-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-light);
  padding: 0.5rem 0.75rem 0.25rem;
  font-weight: 600;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 0.9rem;
  border-radius: var(--radius-sm);
  color: #334155;
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 500;
  transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.nav-link:hover {
  background: var(--bg-sidebar-hover);
  color: var(--primary-on);
}

.nav-link.active {
  background: var(--bg-sidebar-active);
  color: var(--primary-on);
  font-weight: 600;
  box-shadow: 0 2px 10px rgba(96, 165, 250, 0.35);
}

.sidebar-footer {
  padding: 1rem;
  border-top: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.65);
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin-bottom: 0.85rem;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #dbeafe;
  border: 1.5px solid #60a5fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.85rem;
  color: var(--primary-on);
  flex-shrink: 0;
}

.user-chip-info {
  overflow: hidden;
}

.user-chip-name {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-main);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-chip-role {
  font-size: 0.74rem;
  color: var(--text-light);
}

.main-area {
  flex: 1;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topbar {
  background: var(--bg-card);
  border-bottom: 1px solid var(--border);
  padding: 0.95rem 1.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  position: sticky;
  top: 0;
  z-index: 20;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.mobile-menu-btn {
  display: none;
  background: var(--bg-app);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.45rem;
  cursor: pointer;
  color: var(--text-main);
}

.topbar-title {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-main);
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.page-content {
  padding: 1.75rem;
  max-width: 1440px;
  width: 100%;
  margin: 0 auto;
}

.sidebar-backdrop {
  display: none;
}

/* ---------- Cards & Grids ---------- */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 1.2rem 1.25rem;
  box-shadow: var(--shadow-sm);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.stat-label {
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--text-muted);
  margin-bottom: 0.35rem;
}

.stat-value {
  font-size: 1.65rem;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.15;
}

.stat-sub {
  font-size: 0.78rem;
  color: var(--text-light);
  margin-top: 0.35rem;
}

.stat-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon.blue {
  background: #e0f2fe;
  color: #0284c7;
  border: 1px solid #bae6fd;
}
.stat-icon.teal {
  background: var(--teal-soft);
  color: var(--teal);
  border: 1px solid #ccfbf1;
}
.stat-icon.green {
  background: var(--success-soft);
  color: var(--success);
  border: 1px solid #bbf7d0;
}
.stat-icon.amber {
  background: var(--warning-soft);
  color: var(--warning);
  border: 1px solid #fde68a;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.card-header {
  padding: 1.05rem 1.35rem;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.card-header h3 {
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--text-main);
}

.card-body {
  padding: 1.25rem 1.35rem;
}

/* ---------- Page Header & Toolbars ---------- */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
}

.page-header h2 {
  font-size: 1.35rem;
  font-weight: 700;
}

.page-header p {
  color: var(--text-muted);
  font-size: 0.9rem;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 1.15rem;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 220px;
  max-width: 360px;
}

.search-box svg {
  position: absolute;
  left: 0.8rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-light);
  pointer-events: none;
}

.search-box input {
  width: 100%;
  padding: 0.58rem 0.85rem 0.58rem 2.35rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--bg-card);
}

.search-box input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.25);
}

/* ---------- Tables ---------- */
.table-wrap {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 0.89rem;
}

thead th {
  background: #f0f7ff;
  color: #334155;
  font-weight: 600;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.8rem 1rem;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}

tbody td {
  padding: 0.82rem 1rem;
  border-bottom: 1px solid var(--border-subtle);
  color: var(--text-main);
  vertical-align: middle;
}

tbody tr:hover {
  background: #f8fbff;
}

tbody tr:last-child td {
  border-bottom: none;
}

.actions-cell {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  white-space: nowrap;
}

/* ---------- Badges ---------- */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.22rem 0.62rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 600;
  white-space: nowrap;
}

.badge-success {
  background: var(--success-soft);
  color: var(--success);
}
.badge-warning {
  background: var(--warning-soft);
  color: var(--warning);
}
.badge-danger {
  background: var(--danger-soft);
  color: var(--danger);
}
.badge-info {
  background: #e0f2fe;
  color: #0369a1;
  border: 1px solid #bae6fd;
}
.badge-neutral {
  background: #e2e8f0;
  color: #334155;
}

/* ---------- Buttons ---------- */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.56rem 1rem;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  font-weight: 600;
  font-size: 0.88rem;
  cursor: pointer;
  transition: all 0.15s ease;
  text-decoration: none;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--primary);
  color: var(--primary-on);
  border-color: var(--primary);
  box-shadow: 0 2px 6px rgba(96, 165, 250, 0.3);
}
.btn-primary:hover:not(:disabled) {
  background: var(--primary-hover);
  border-color: var(--primary-hover);
  color: #ffffff;
}

.btn-teal {
  background: #60a5fa;
  color: var(--primary-on);
  border-color: #60a5fa;
  box-shadow: 0 2px 6px rgba(96, 165, 250, 0.3);
}
.btn-teal:hover:not(:disabled) {
  background: #3b82f6;
  border-color: #3b82f6;
  color: #ffffff;
}

.btn-outline {
  background: var(--bg-card);
  border-color: var(--border);
  color: var(--text-main);
}
.btn-outline:hover:not(:disabled) {
  background: #eff6ff;
  border-color: #93c5fd;
  color: var(--primary-on);
}

.btn-danger {
  background: var(--danger);
  color: #ffffff;
}
.btn-danger:hover:not(:disabled) {
  background: #991b1b;
}

.btn-ghost-danger {
  background: #ffffff;
  color: #b91c1c;
  border: 1px solid #fecaca;
  width: 100%;
}
.btn-ghost-danger:hover {
  background: #fee2e2;
  color: #991b1b;
}

.btn-sm {
  padding: 0.36rem 0.65rem;
  font-size: 0.8rem;
}

.icon-btn {
  padding: 0.4rem;
  border-radius: 6px;
  border: 1px solid var(--border-subtle);
  background: #ffffff;
  color: var(--text-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}
.icon-btn:hover {
  background: #eff6ff;
  border-color: #93c5fd;
  color: var(--primary-on);
}
.icon-btn.danger:hover {
  background: var(--danger-soft);
  color: var(--danger);
  border-color: #fecaca;
}

/* ---------- Forms ---------- */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 1rem;
}

.form-group label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-main);
}

.form-control {
  width: 100%;
  padding: 0.58rem 0.8rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: #ffffff;
  color: var(--text-main);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.form-control:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.25);
}

.form-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

/* ---------- Alerts & States ---------- */
.alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.82rem 1rem;
  border-radius: var(--radius-sm);
  font-size: 0.89rem;
  margin-bottom: 1rem;
}

.alert-error {
  background: var(--danger-soft);
  color: var(--danger);
  border: 1px solid #fecaca;
}

.alert-success {
  background: var(--success-soft);
  color: var(--success);
  border: 1px solid #bbf7d0;
}

.alert-info {
  background: #e0f2fe;
  color: #0c4a6e;
  border: 1px solid #93c5fd;
}

.state-box {
  padding: 2.75rem 1.5rem;
  text-align: center;
  color: var(--text-muted);
}

.spinner {
  width: 30px;
  height: 30px;
  border: 3px solid #dbeafe;
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.75s linear infinite;
  margin: 0 auto 0.75rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ---------- Modal ---------- */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 60;
}

.modal-box {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.2);
  overflow: hidden;
}

.modal-box.modal-lg {
  max-width: 820px;
}

.modal-header {
  padding: 1.05rem 1.35rem;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f8fbff;
}

.modal-header h3 {
  font-size: 1.08rem;
  font-weight: 700;
}

.modal-body {
  padding: 1.35rem;
  overflow-y: auto;
}

.modal-footer {
  padding: 0.95rem 1.35rem;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: flex-end;
  gap: 0.65rem;
  background: #f8fbff;
}

/* ---------- Tabs ---------- */
.tabs {
  display: flex;
  gap: 0.5rem;
  border-bottom: 1px solid var(--border);
  margin-bottom: 1.25rem;
}

.tab-btn {
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 0.65rem 1rem;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
}

.tab-btn.active {
  color: var(--primary-ink);
  border-bottom-color: var(--primary);
}

/* ---------- Charts ---------- */
.bar-chart-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.bar-row-head {
  display: flex;
  justify-content: space-between;
  font-size: 0.86rem;
  margin-bottom: 0.35rem;
}

.bar-track {
  width: 100%;
  height: 11px;
  background: #e0f2fe;
  border-radius: 999px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #60a5fa, #38bdf8);
  transition: width 0.35s ease;
}

.donut-wrap {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.donut-legend {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  flex: 1;
  min-width: 160px;
}

.legend-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.88rem;
}

.legend-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

/* ---------- Profile Key/Value Grid ---------- */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 1rem;
}

.info-item {
  padding: 0.9rem 1rem;
  background: #f8fbff;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.info-item-label {
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-light);
  margin-bottom: 0.25rem;
}

.info-item-value {
  font-size: 0.96rem;
  font-weight: 600;
  color: var(--text-main);
  word-break: break-word;
}

/* ---------- Responsive ---------- */
@media (max-width: 1024px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .auth-page {
    grid-template-columns: 1fr;
  }
  .auth-hero {
    display: none;
  }
  .sidebar {
    transform: translateX(-100%);
  }
  .sidebar.open {
    transform: translateX(0);
  }
  .sidebar-close-btn {
    display: inline-flex;
  }
  .sidebar-backdrop.open {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    z-index: 35;
  }
  .main-area {
    margin-left: 0;
  }
  .mobile-menu-btn {
    display: inline-flex;
  }
}

@media (max-width: 640px) {
  .page-content {
    padding: 1rem;
  }
  .topbar {
    padding: 0.85rem 1rem;
  }
  .form-grid-2 {
    grid-template-columns: 1fr;
  }
}
```

## `frontend/vite.config.js`

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
```

## `package.json`

```json
{
  "name": "gestion-scolarite",
  "version": "1.0.0",
  "private": true,
  "description": "Application web Gestion de Scolarite (React + Vite + Express + Oracle 21c XE)",
  "scripts": {
    "server": "npm.cmd run start --prefix backend",
    "server:dev": "npm.cmd run dev --prefix backend",
    "client": "npm.cmd run dev --prefix frontend",
    "build": "npm.cmd run build --prefix frontend"
  }
}
```

## `README.md`

````markdown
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
````
