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
