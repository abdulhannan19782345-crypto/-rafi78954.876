import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPasswordScrypt,
  signAdminToken,
  timingSafeEqualStrings,
  verifyAdminToken,
  verifyPasswordScrypt,
} from './authUtils';

test('hashPasswordScrypt and verifyPasswordScrypt handle Unicode passwords cleanly', () => {
  const samplePass = 'SamplePass@#₹2026';
  const cred = hashPasswordScrypt(samplePass);
  assert.ok(cred.salt.length >= 32);
  assert.ok(cred.hash.length === 128);
  assert.equal(verifyPasswordScrypt(samplePass, cred.salt, cred.hash), true);
  assert.equal(verifyPasswordScrypt('WrongPass123', cred.salt, cred.hash), false);
});

test('timingSafeEqualStrings validates exact equality regardless of length', () => {
  assert.equal(timingSafeEqualStrings('abc@#₹', 'abc@#₹'), true);
  assert.equal(timingSafeEqualStrings('abc@#₹', 'abc'), false);
  assert.equal(timingSafeEqualStrings('', 'abc'), false);
});

test('signAdminToken and verifyAdminToken enforce signature and expiration', () => {
  const secret = 'test-signing-secret-key';
  const validToken = signAdminToken(secret, 60_000);
  assert.equal(verifyAdminToken(validToken, secret).valid, true);
  assert.equal(verifyAdminToken(validToken, 'wrong-secret').valid, false);
  assert.equal(verifyAdminToken(`${validToken}x`, secret).valid, false);

  const expiredToken = signAdminToken(secret, -1000);
  const expiredResult = verifyAdminToken(expiredToken, secret);
  assert.equal(expiredResult.valid, false);
  assert.equal(expiredResult.reason, 'expired');
});
