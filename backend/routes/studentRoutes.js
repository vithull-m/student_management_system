const express = require('express');
const {
  getAllStudents,
  getOwnStudent,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);
router.get('/me', requireRole('student'), getOwnStudent);
router.get('/', requireRole('admin'), getAllStudents);
router.get('/:id', requireRole('admin'), getStudentById);
router.post('/', requireRole('admin'), createStudent);
router.put('/:id', requireRole('admin'), updateStudent);
router.delete('/:id', requireRole('admin'), deleteStudent);

module.exports = router;
