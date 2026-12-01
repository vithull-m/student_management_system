const assert = require('node:assert/strict');
const test = require('node:test');
const { isValidPassword } = require('../controllers/authController');
const {
  clearAuthCookie,
  requireAuth,
  requireRole,
  setAuthCookie,
} = require('../middleware/auth');

function createResponse() {
  return {
    statusCode: null,
    body: null,
    cookies: [],
    clearedCookies: [],
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    cookie(name, value, options) {
      this.cookies.push({ name, value, options });
      return this;
    },
    clearCookie(name, options) {
      this.clearedCookies.push({ name, options });
      return this;
    },
  };
}

test('role guard denies student access to admin actions', () => {
  const response = createResponse();
  let continued = false;

  requireRole('admin')({ user: { role: 'student' } }, response, () => {
    continued = true;
  });

  assert.equal(response.statusCode, 403);
  assert.equal(continued, false);
});

test('role guard allows a matching admin', () => {
  const response = createResponse();
  let continued = false;

  requireRole('admin')({ user: { role: 'admin' } }, response, () => {
    continued = true;
  });

  assert.equal(continued, true);
  assert.equal(response.statusCode, null);
});

test('authentication guard rejects requests without a session cookie', async () => {
  const response = createResponse();
  let continued = false;

  await requireAuth({ cookies: {} }, response, () => {
    continued = true;
  });

  assert.equal(response.statusCode, 401);
  assert.equal(continued, false);
});

test('authentication guard rejects invalid JWT cookies', async () => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-chars-long';

  try {
    const response = createResponse();
    let continued = false;

    await requireAuth({ cookies: { sms_auth: 'not-a-valid-jwt' } }, response, () => {
      continued = true;
    });

    assert.equal(response.statusCode, 401);
    assert.equal(continued, false);
  } finally {
    process.env.JWT_SECRET = previousSecret;
  }
});

test('auth cookie options use httpOnly and match between set and clear', () => {
  const previousSecret = process.env.JWT_SECRET;
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-chars-long';
  process.env.NODE_ENV = 'production';

  try {
    const response = createResponse();
    setAuthCookie(response, { _id: '507f1f77bcf86cd799439011', authVersion: 0 });
    clearAuthCookie(response);

    assert.equal(response.cookies.length, 1);
    assert.equal(response.cookies[0].name, 'sms_auth');
    assert.equal(response.cookies[0].options.httpOnly, true);
    assert.equal(response.cookies[0].options.secure, true);
    assert.equal(response.cookies[0].options.sameSite, 'none');
    assert.equal(response.cookies[0].options.path, '/');

    assert.equal(response.clearedCookies.length, 1);
    assert.equal(response.clearedCookies[0].name, 'sms_auth');
    assert.equal(response.clearedCookies[0].options.httpOnly, true);
    assert.equal(response.clearedCookies[0].options.secure, true);
    assert.equal(response.clearedCookies[0].options.sameSite, 'none');
    assert.equal(response.clearedCookies[0].options.path, '/');
  } finally {
    process.env.JWT_SECRET = previousSecret;
    process.env.NODE_ENV = previousNodeEnv;
  }
});

test('password policy respects bcrypt byte limits', () => {
  assert.equal(isValidPassword('1234567'), false);
  assert.equal(isValidPassword('12345678'), true);
  assert.equal(isValidPassword('a'.repeat(72)), true);
  assert.equal(isValidPassword('a'.repeat(73)), false);
  assert.equal(isValidPassword('€'.repeat(25)), false);
});
