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
