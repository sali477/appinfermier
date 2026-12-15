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
