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
