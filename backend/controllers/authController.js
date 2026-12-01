const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const User = require('../models/User');
const { clearAuthCookie, setAuthCookie } = require('../middleware/auth');

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 72;

function isValidPassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= MIN_PASSWORD_LENGTH &&
    password.length <= MAX_PASSWORD_LENGTH &&
    Buffer.byteLength(password, 'utf8') <= MAX_PASSWORD_LENGTH
  );
}

async function getUserResponse(userId) {
  const user = await User.findById(userId)
    .select('email role student');

  return {
    id: String(user._id),
    email: user.email,
    role: user.role,
    student: user.student || null,
  };
}

async function login(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = body.password;

    if (
      !email ||
      typeof password !== 'string' ||
      Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_LENGTH
    ) {
      return res.status(400).json({ message: 'Enter a valid email and password.' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    setAuthCookie(res, user);
    return res.status(200).json({ user: await getUserResponse(user._id) });
  } catch (error) {
    return next(error);
  }
}

async function getCurrentUser(req, res, next) {
  try {
    return res.status(200).json({ user: await getUserResponse(req.user._id) });
  } catch (error) {
    return next(error);
  }
}

function logout(req, res) {
  clearAuthCookie(res);
  return res.status(200).json({ message: 'Logged out successfully.' });
}

async function provisionStudentAccount(req, res, next) {
  try {
    const { studentId } = req.params;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { password } = body;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Invalid student ID format.' });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({
        message: `Initial password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
      });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const existingAccount = await User.findOne({
      $or: [{ student: student._id }, { email: student.email }],
    });
    if (existingAccount) {
      return res.status(409).json({ message: 'A login account already exists for this student or email.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      email: student.email,
      passwordHash,
      role: 'student',
      student: student._id,
    });

    return res.status(201).json({ message: 'Student login account created successfully.' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'A login account already exists for this student or email.' });
    }
    return next(error);
  }
}

async function resetStudentPassword(req, res, next) {
  try {
    const { studentId } = req.params;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { password } = body;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Invalid student ID format.' });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({
        message: `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
      });
    }

    const user = await User.findOne({ student: studentId, role: 'student' });
    if (!user) {
      return res.status(404).json({ message: 'No student login account exists for this record.' });
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    user.authVersion = (user.authVersion || 0) + 1;
    await user.save();

    return res.status(200).json({ message: 'Student password reset successfully.' });
  } catch (error) {
    return next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { currentPassword, newPassword } = body;
    if (
      typeof currentPassword !== 'string' ||
      Buffer.byteLength(currentPassword, 'utf8') > MAX_PASSWORD_LENGTH ||
      !isValidPassword(newPassword)
    ) {
      return res.status(400).json({
        message: `Enter your current password and a new password between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
      });
    }

    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.authVersion = (user.authVersion || 0) + 1;
    await user.save();
    setAuthCookie(res, user);

    return res.status(200).json({ message: 'Password changed successfully.' });
  } catch (error) {
    return next(error);
  }
}

async function ensureBootstrapAdmin() {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Set BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD in backend/.env.');
  }
  if (!isValidPassword(password) || password.length < 12) {
    throw new Error('BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters and no more than 72 bytes.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw new Error('BOOTSTRAP_ADMIN_EMAIL must be a valid email address.');
  }
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    if (existingUser.role !== 'admin') {
      throw new Error('The bootstrap admin email is already assigned to a student account.');
    }
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({
    email: normalizedEmail,
    passwordHash,
    role: 'admin',
  });
  console.log('Bootstrap admin account is ready.');
}

module.exports = {
  changePassword,
  ensureBootstrapAdmin,
  getCurrentUser,
  isValidPassword,
  login,
  logout,
  provisionStudentAccount,
  resetStudentPassword,
};
