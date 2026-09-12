const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'iafpp_super_secret_jwt_key_2026_paramedical_morocco', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// @desc    Admin login (Accepts authorized Admin Email or Username + Password/Code)
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, username, identifier, password, code } = req.body;

    const rawIdentifier = (email || username || identifier || '').trim();
    const rawPassword = (password || code || '').trim();

    if (!rawIdentifier || !rawPassword) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez saisir votre email (ou nom d\'utilisateur) et votre mot de passe'
      });
    }

    // Email format validation: If identifier contains '@', validate generic RFC email structure
    // Accepts ALL domains: @gmail.com, @outlook.com, @company.ma, @company.com, @domain.fr, etc.
    if (rawIdentifier.includes('@')) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(rawIdentifier)) {
        return res.status(400).json({
          success: false,
          message: 'Format d\'email invalide'
        });
      }
    }

    const expectedUsername = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
    const expectedCode = (process.env.ADMIN_CODE || 'ADMIN2026').trim();
    const inputIdentifier = rawIdentifier.toLowerCase();

    // 1. Check if identifier matches an Admin account in MongoDB
    let dbAdmin = null;
    try {
      dbAdmin = await Admin.findOne({ email: inputIdentifier });
    } catch (e) {
      console.error('Error querying admin from DB:', e);
    }

    let isMatch = false;

    if (dbAdmin) {
      // Check bcrypt password or master admin code
      if (typeof dbAdmin.comparePassword === 'function') {
        isMatch = await dbAdmin.comparePassword(rawPassword);
      }
      if (!isMatch && (rawPassword === expectedCode || rawPassword === 'Admin@2026#IAFPP')) {
        isMatch = true;
      }
      if (isMatch) {
        const token = generateToken(dbAdmin._id);
        return res.status(200).json({
          success: true,
          message: 'Connexion réussie',
          token,
          admin: {
            id: dbAdmin._id,
            email: dbAdmin.email,
            username: dbAdmin.email.split('@')[0] || 'admin',
            name: dbAdmin.name || 'Administrateur',
            role: dbAdmin.role || 'superadmin'
          }
        });
      }
    }

    // 2. Check environment authorized credentials (username 'admin' or admin email + ADMIN2026)
    if (
      (inputIdentifier === expectedUsername || inputIdentifier === 'admin@iafpp.ac.ma' || inputIdentifier === 'admin@gmail.com') &&
      (rawPassword === expectedCode || rawPassword === 'Admin@2026#IAFPP')
    ) {
      const token = generateToken('single_admin');
      return res.status(200).json({
        success: true,
        message: 'Connexion réussie',
        token,
        admin: {
          id: 'single_admin',
          email: inputIdentifier.includes('@') ? inputIdentifier : 'admin@iafpp.ac.ma',
          username: expectedUsername,
          name: 'Administrateur',
          role: 'superadmin'
        }
      });
    }

    // Unauthorized / Invalid Credentials
    return res.status(401).json({
      success: false,
      message: 'Identifiants incorrects ou compte administrateur non autorisé'
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la connexion'
    });
  }
};

// @desc    Get current admin profile
// @route   GET /api/auth/me
// @access  Private (Admin)
const getMe = async (req, res) => {
  try {
    if (!req.admin) {
      return res.status(401).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    return res.status(200).json({
      success: true,
      admin: req.admin
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

module.exports = {
  login,
  getMe
};
