const express = require('express');
const {
  requireAuth,
  requirePasswordChanged,
  requireRole,
} = require('../middleware/auth');
const {
  getStudentDashboard,
  getStudentProfil,
  getStudentInscriptions,
  getStudentModules,
  getStudentNotes,
  getStudentResultats,
} = require('../controllers/etudiant/etudiant.controller');

const router = express.Router();

// Protect all /api/etudiant/* endpoints
router.use(requireAuth, requirePasswordChanged, requireRole('ETUDIANT'));

router.get('/dashboard', getStudentDashboard);
router.get('/profil', getStudentProfil);
router.get('/inscriptions', getStudentInscriptions);
router.get('/modules', getStudentModules);
router.get('/notes', getStudentNotes);
router.get('/resultats', getStudentResultats);

module.exports = router;
