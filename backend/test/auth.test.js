import assert from 'node:assert/strict';
import { test } from 'node:test';
import jwt from 'jsonwebtoken';
import User from '../src/models/User.js';
import { login, register } from '../src/services/authService.js';

test('registration hashes passwords and login returns a valid customer token', async (context) => {
  const previousSecret = process.env.JWT_SECRET;
  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  const users = new Map();

  context.after(() => {
    User.findOne = originalFindOne;
    User.create = originalCreate;
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });

  process.env.JWT_SECRET = 'auth-service-test-secret';
  User.findOne = ({ email }) => {
    const user = users.get(email) || null;
    return {
      then: (resolve, reject) => Promise.resolve(user).then(resolve, reject),
      select: () => Promise.resolve(user),
    };
  };
  User.create = async (attributes) => {
    const user = {
      ...attributes,
      role: 'customer',
      _id: { toString: () => 'auth-test-user-id' },
    };
    users.set(user.email, user);
    return user;
  };

  const registration = await register({
    name: 'Test Customer',
    email: 'CUSTOMER@example.com',
    password: 'a-strong-password',
  });
  const tokenPayload = jwt.verify(registration.token, process.env.JWT_SECRET);
  const loginResult = await login({ email: 'customer@example.com', password: 'a-strong-password' });

  assert.equal(registration.user.email, 'customer@example.com');
  assert.equal(registration.user.role, 'customer');
  assert.equal('passwordHash' in registration.user, false);
  assert.notEqual(users.get('customer@example.com').passwordHash, 'a-strong-password');
  assert.equal(tokenPayload.sub, 'auth-test-user-id');
  assert.equal(tokenPayload.role, 'customer');
  assert.equal(loginResult.user.id, registration.user.id);
  await assert.rejects(
    login({ email: 'customer@example.com', password: 'incorrect-password' }),
    { status: 401 },
  );
});
