const jwt = require('jsonwebtoken');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Accès non autorisé. Veuillez vous connecter.'
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'iafpp_super_secret_jwt_key_2026_paramedical_morocco'
    );

    if (!decoded || !decoded.id) {
      return res.status(401).json({
        success: false,
        message: 'Session invalide ou expirée.'
      });
    }

    const expectedUsername = (process.env.ADMIN_USERNAME || 'admin').trim();
    req.admin = {
      _id: decoded.id,
      id: decoded.id,
      username: expectedUsername,
      name: 'Administrateur',
      role: 'superadmin'
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Session invalide ou expirée.'
    });
  }
};

module.exports = { protect };
