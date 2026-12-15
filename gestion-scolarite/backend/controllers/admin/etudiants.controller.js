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
