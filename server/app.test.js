import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createApp } from './app.js';

test('customers can register, sign in, update their profile, and sign out securely', async () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'dashora-auth-'));
  const app = createApp({ databasePath: path.join(directory, 'auth.sqlite') });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const request = (route, options = {}) => fetch(`${baseUrl}${route}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const json = (body) => JSON.stringify(body);

  try {
    const registration = await request('/api/auth/register', {
      method: 'POST',
      body: json({
        name: 'Aanya Sharma',
        email: 'AANYA@example.com',
        phone: '9876543210',
        password: 'a-secure-demo-password',
      }),
    });
    assert.equal(registration.status, 201);
    const registered = await registration.json();
    assert.equal(registered.user.email, 'aanya@example.com');
    assert.equal(registered.user.phone, '9876543210');
    assert.equal('password' in registered.user, false);
    const registerCookie = registration.headers.get('set-cookie');
    assert.match(registerCookie, /HttpOnly/i);
    assert.match(registerCookie, /SameSite=Lax/i);
    assert.doesNotMatch(registerCookie, /Secure/i);
    const cookie = registerCookie.split(';')[0];

    const currentSession = await request('/api/auth/me', { headers: { Cookie: cookie } });
    assert.equal((await currentSession.json()).user.id, registered.user.id);

    const duplicate = await request('/api/auth/register', {
      method: 'POST',
      body: json({
        name: 'Another Shopper',
        email: 'aanya@example.com',
        phone: '9876543211',
        password: 'a-secure-demo-password',
      }),
    });
    assert.equal(duplicate.status, 409);

    const invalidSignIn = await request('/api/auth/login', {
      method: 'POST',
      body: json({ email: 'aanya@example.com', password: 'wrong-password-123' }),
    });
    assert.equal(invalidSignIn.status, 401);

    const updated = await request('/api/auth/profile', {
      method: 'PUT',
      headers: { Cookie: cookie },
      body: json({ name: 'Aanya S.', phone: '9876543210', address: '12 Green Park, Bengaluru' }),
    });
    assert.equal(updated.status, 200);
    assert.equal((await updated.json()).user.address, '12 Green Park, Bengaluru');

    const csrfAttempt = await request('/api/auth/logout', {
      method: 'POST',
      headers: { Origin: 'https://attacker.example' },
    });
    assert.equal(csrfAttempt.status, 403);

    const signIn = await request('/api/auth/login', {
      method: 'POST',
      body: json({ email: 'aanya@example.com', password: 'a-secure-demo-password' }),
    });
    assert.equal(signIn.status, 200);
    assert.equal((await signIn.json()).user.name, 'Aanya S.');
    const signInCookie = signIn.headers.get('set-cookie').split(';')[0];

    const signOut = await request('/api/auth/logout', {
      method: 'POST',
      headers: { Cookie: signInCookie },
    });
    assert.equal(signOut.status, 200);
    assert.match(signOut.headers.get('set-cookie'), /Max-Age=0/);
    const endedSession = await request('/api/auth/me', { headers: { Cookie: signInCookie } });
    assert.equal((await endedSession.json()).user, null);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    app.locals.closeDatabase();
    rmSync(directory, { recursive: true, force: true });
  }
});
