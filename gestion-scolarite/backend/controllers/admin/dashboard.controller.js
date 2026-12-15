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
