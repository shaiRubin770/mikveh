const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isAdmin } = require('./access');
const identity = (email, verified = true, provider = 'google.com') => ({
  token: { email, email_verified: verified, firebase: { sign_in_provider: provider } },
});
test('allows only the three verified Google admins', () => {
  for (const email of ['rubinshai@gmail.com', '770ganani@gmail.com', 'mikveh4u@gmail.com']) {
    assert.equal(isAdmin(identity(email)), true);
  }
  for (const email of ['outsider@gmail.com', 'shai.rubin@xorcom.com', 'tsanhan@gmail.com',
    'adraha.hatanim@gmail.com', 'hassidut.gilo@gmail.com']) {
    assert.equal(isAdmin(identity(email)), false);
  }
  assert.equal(isAdmin(null), false);
  assert.equal(isAdmin(identity('rubinshai@gmail.com', false)), false);
  assert.equal(isAdmin(identity('rubinshai@gmail.com', true, 'password')), false);
});
