const jwt = require('jsonwebtoken');
const User = require('../models/User');

const AUTH_COOKIE_NAME = 'sms_auth';

function getAuthCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  };
}

function setAuthCookie(res, user) {
  const token = jwt.sign(
    { sub: String(user._id), version: user.authVersion || 0 },
    process.env.JWT_SECRET,
    {
      expiresIn: '8h',
    }
  );

  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getAuthCookieOptions(),
    maxAge: 8 * 60 * 60 * 1000,
  });
}

async function requireAuth(req, res, next) {
  const token = req.cookies[AUTH_COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ message: 'Please log in to continue.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof payload === 'string' || !payload.sub) {
      return res.status(401).json({ message: 'Your session is invalid. Please log in again.' });
    }

    const user = await User.findById(payload.sub);
    if (!user || payload.version !== (user.authVersion || 0)) {
      return res.status(401).json({ message: 'Your session is no longer valid. Please log in again.' });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
    }
    return next(error);
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: 'You do not have permission to perform this action.' });
    }
    return next();
  };
}

function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, getAuthCookieOptions());
}

module.exports = {
  clearAuthCookie,
  requireAuth,
  requireRole,
  setAuthCookie,
};
