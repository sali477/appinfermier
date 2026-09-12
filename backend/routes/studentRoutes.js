const express = require('express');
const router = express.Router();
const {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  updateStudentPayment,
  deleteStudent
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');

// All student routes are protected and require Admin access
router.use(protect);

router.get('/', getStudents);
router.post('/', createStudent);
router.get('/:id', getStudentById);
router.put('/:id', updateStudent);
router.put('/:id/payment', updateStudentPayment);
router.patch('/:id/payment', updateStudentPayment);
router.delete('/:id', deleteStudent);

module.exports = router;
