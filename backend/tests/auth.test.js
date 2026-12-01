const assert = require('node:assert/strict');
const test = require('node:test');
const { isValidPassword } = require('../controllers/authController');
const { requireAuth, requireRole } = require('../middleware/auth');

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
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

  test('authentication guard rejects requests without a session cookie', async () => {
    const response = createResponse();
    let continued = false;

    await requireAuth({ cookies: {} }, response, () => {
      continued = true;
    });

    assert.equal(response.statusCode, 401);
    assert.equal(continued, false);
  });

  assert.equal(continued, true);
  assert.equal(response.statusCode, null);
});

test('password policy respects bcrypt byte limits', () => {
  assert.equal(isValidPassword('1234567'), false);
  assert.equal(isValidPassword('12345678'), true);
  assert.equal(isValidPassword('a'.repeat(72)), true);
  assert.equal(isValidPassword('a'.repeat(73)), false);
  assert.equal(isValidPassword('€'.repeat(25)), false);
});
