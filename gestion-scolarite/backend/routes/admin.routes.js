const express = require('express');
const {
  requireAuth,
  requirePasswordChanged,
  requireRole,
} = require('../middleware/auth');
const { getDashboardStats } = require('../controllers/admin/dashboard.controller');
const {
  listEtudiants,
  getEtudiantById,
  createEtudiant,
  updateEtudiant,
  deleteEtudiant,
} = require('../controllers/admin/etudiants.controller');
const {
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
} = require('../controllers/admin/academics.controller');
const {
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
} = require('../controllers/admin/scolarite.controller');

const router = express.Router();

// Protect all /api/admin/* endpoints
router.use(requireAuth, requirePasswordChanged, requireRole('ADMIN'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Etudiants
router.get('/etudiants', listEtudiants);
router.get('/etudiants/:id', getEtudiantById);
router.post('/etudiants', createEtudiant);
router.put('/etudiants/:id', updateEtudiant);
router.delete('/etudiants/:id', deleteEtudiant);

// Filieres
router.get('/filieres', listFilieres);
router.post('/filieres', createFiliere);
router.put('/filieres/:id', updateFiliere);
router.delete('/filieres/:id', deleteFiliere);

// Semestres
router.get('/semestres', listSemestres);
router.post('/semestres', createSemestre);
router.put('/semestres/:id', updateSemestre);
router.delete('/semestres/:id', deleteSemestre);

// Modules
router.get('/modules', listModules);
router.post('/modules', createModule);
router.put('/modules/:id', updateModule);
router.delete('/modules/:id', deleteModule);

// Inscriptions
router.get('/inscriptions', listInscriptions);
router.post('/inscriptions', createInscription);
router.put('/inscriptions/:id', updateInscription);
router.delete('/inscriptions/:id', deleteInscription);

// Notes & Historique
router.get('/notes', listNotes);
router.get('/notes/historique', listHistoriqueNotes);
router.post('/notes', saveNote);
router.put('/notes/:id', updateNote);
router.delete('/notes/:id', deleteNote);

// Resultats & Publication
router.get('/resultats', listResultats);
router.post('/resultats/generer', genererResultats);
router.patch('/resultats/:id/publish', togglePublishResultat);

module.exports = router;
