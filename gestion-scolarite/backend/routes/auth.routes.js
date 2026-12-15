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
