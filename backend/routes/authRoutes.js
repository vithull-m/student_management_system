const express = require('express');
const {
  changePassword,
  getCurrentUser,
  login,
  logout,
  provisionStudentAccount,
  resetStudentPassword,
} = require('../controllers/authController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/login', login);
router.post('/logout', logout);

router.use(requireAuth);
router.get('/me', getCurrentUser);
router.post('/change-password', changePassword);
router.post(
  '/student-accounts/:studentId',
  requireRole('admin'),
  provisionStudentAccount
);
router.post(
  '/student-accounts/:studentId/reset-password',
  requireRole('admin'),
  resetStudentPassword
);

module.exports = router;
