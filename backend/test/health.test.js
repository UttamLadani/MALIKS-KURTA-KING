import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('health endpoint returns an ok status and an ISO timestamp', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.status, 'ok');
  assert.equal(Number.isNaN(Date.parse(body.timestamp)), false);
  assert.equal(new Date(body.timestamp).toISOString(), body.timestamp);
});

test('newsletter endpoint rejects missing or invalid email addresses', async () => {
  const responses = await Promise.all([
    fetch(`${baseUrl}/api/v1/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({}),
    }),
    fetch(`${baseUrl}/api/v1/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' }),
    }),
  ]);
  const bodies = await Promise.all(responses.map((response) => response.json()));

  assert.deepEqual(responses.map((response) => response.status), [400, 400]);
  assert.deepEqual(bodies.map((body) => body.error), [
    'Enter a valid email address.',
    'Enter a valid email address.',
  ]);
});

test('protected profile endpoint rejects a missing bearer token', async () => {
  const response = await fetch(`${baseUrl}/api/v1/auth/me`);

  assert.equal(response.status, 401);
});

test('customer order endpoints reject requests without a bearer token', async () => {
  const responses = await Promise.all([
    fetch(`${baseUrl}/api/v1/orders`),
    fetch(`${baseUrl}/api/v1/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ items: [], shippingAddress: {} }),
    }),
  ]);

  assert.deepEqual(responses.map((response) => response.status), [401, 401]);
});

test('order endpoint rejects unknown catalog products before saving', async (context) => {
  const previousSecret = process.env.JWT_SECRET;
  context.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
  const token = jwt.sign({ role: 'customer' }, process.env.JWT_SECRET, { subject: '507f1f77bcf86cd799439011' });

  const response = await fetch(`${baseUrl}/api/v1/orders`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      items: [{ productId: 'not-in-catalog', size: 'M', quantity: 1 }],
      shippingAddress: {},
    }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.error, 'One of the products is no longer available.');
});

test('protected profile endpoint accepts a valid bearer token', async (context) => {
  const previousSecret = process.env.JWT_SECRET;
  context.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
  const token = jwt.sign({ role: 'customer' }, process.env.JWT_SECRET, { subject: 'user-123' });

  const response = await fetch(`${baseUrl}/api/v1/auth/me`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(body.user, { user_id: 'user-123', role: 'customer' });
});

test('protected profile endpoint rejects an expired bearer token', async (context) => {
  const previousSecret = process.env.JWT_SECRET;
  context.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
  const token = jwt.sign({ role: 'customer' }, process.env.JWT_SECRET, { subject: 'user-123', expiresIn: '-1s' });

  const response = await fetch(`${baseUrl}/api/v1/auth/me`, {
    headers: { authorization: `Bearer ${token}` },
  });

  assert.equal(response.status, 401);
});

test('registration and login reject incomplete credentials before database access', async () => {
  const [registration, login] = await Promise.all([
    fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: '', email: 'not-an-email', password: 'short' }),
    }),
    fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: '', password: '' }),
    }),
  ]);

  assert.equal(registration.status, 400);
  assert.equal(login.status, 400);
});

test('protected profile endpoint rejects malformed tokens even when authentication is not configured', async () => {
  const response = await fetch(`${baseUrl}/api/v1/auth/me`, {
    headers: { authorization: 'Bearer not-a-signed-token' },
  });

  assert.equal(response.status, 401);
});

test('protected profile endpoint rejects tokens with an invalid signature', async (context) => {
  const previousSecret = process.env.JWT_SECRET;
  context.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });
  const token = jwt.sign({ role: 'customer' }, 'a-different-test-secret', { subject: 'user-123' });
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough';

  const response = await fetch(`${baseUrl}/api/v1/auth/me`, {
    headers: { authorization: `Bearer ${token}` },
  });

  assert.equal(response.status, 401);
});
