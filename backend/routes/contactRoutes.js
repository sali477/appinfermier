const express = require('express');
const router = express.Router();
const {
  submitContact,
  getContacts,
  toggleReadStatus,
  deleteContact
} = require('../controllers/contactController');
const { protect } = require('../middleware/authMiddleware');

// Public contact form
router.post('/', submitContact);

// Admin Protected
router.get('/', protect, getContacts);
router.put('/:id/read', protect, toggleReadStatus);
router.delete('/:id', protect, deleteContact);

module.exports = router;

