const express = require('express');
const router = express.Router();
const {
  createRegistration,
  getRegistrations,
  updateRegistrationStatus,
  updatePaymentStatus,
  deleteRegistration
} = require('../controllers/registrationController');
const { protect } = require('../middleware/authMiddleware');

// Public form submission
router.post('/', createRegistration);

// Admin Protected
router.get('/', protect, getRegistrations);
router.put('/:id/status', protect, updateRegistrationStatus);
router.put('/:id/payment', protect, updatePaymentStatus);
router.delete('/:id', protect, deleteRegistration);

module.exports = router;

