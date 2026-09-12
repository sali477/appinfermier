const express = require('express');
const router = express.Router();
const {
  getTrainings,
  getTrainingBySlug,
  createTraining,
  updateTraining,
  deleteTraining
} = require('../controllers/trainingController');
const { protect } = require('../middleware/authMiddleware');

// Public
router.get('/', getTrainings);
router.get('/:slugOrId', getTrainingBySlug);

// Admin Protected
router.post('/', protect, createTraining);
router.put('/:id', protect, updateTraining);
router.delete('/:id', protect, deleteTraining);

module.exports = router;

