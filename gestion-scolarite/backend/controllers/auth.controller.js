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
