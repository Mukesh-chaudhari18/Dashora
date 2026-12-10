import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createApp } from './app.js';

test('catalogue APIs support admin management and inventory-safe orders', async () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'dashora-catalogue-'));
  const app = createApp({
    databasePath: path.join(directory, 'catalogue.sqlite'),
    adminEmail: 'admin@example.com',
  });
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
    const publicCatalogue = await request('/api/products');
    assert.equal(publicCatalogue.status, 200);
    assert.equal((await publicCatalogue.json()).products.length, 24);

    const denied = await request('/api/products', {
      method: 'POST',
      body: json({
        name: 'Test Product',
        detail: '1 item',
        category: 'Snacks',
        price: 25,
        stock: 10,
        lowStockThreshold: 2,
      }),
    });
    assert.equal(denied.status, 401);

    const registration = await request('/api/auth/register', {
      method: 'POST',
      body: json({
        name: 'Dashora Admin',
        email: 'ADMIN@example.com',
        phone: '9876543210',
        password: 'a-secure-demo-password',
      }),
    });
    assert.equal(registration.status, 201);
    assert.equal((await registration.json()).user.role, 'admin');
    const cookie = registration.headers.get('set-cookie').split(';')[0];

    const created = await request('/api/products', {
      method: 'POST',
      headers: { Cookie: cookie },
      body: json({
        id: 'test-product',
        name: 'Test Product',
        detail: '1 item',
        category: 'Snacks',
        price: 25,
        icon: '🍿',
        image: '',
        active: true,
        stock: 10,
        lowStockThreshold: 2,
      }),
    });
    assert.equal(created.status, 201);
    assert.equal((await created.json()).product.stock, 10);

    const orderResponse = await request('/api/orders', {
      method: 'POST',
      body: json({
        name: 'Aanya Sharma',
        phone: '9876543210',
        address: '12 Green Park, Bengaluru',
        items: [{ id: 'milk', quantity: 2 }],
      }),
    });
    assert.equal(orderResponse.status, 201);
    const placed = await orderResponse.json();
    assert.equal(placed.order.total, 161);
    assert.equal(placed.order.status, 'placed');

    const orders = await request('/api/orders', { headers: { Cookie: cookie } });
    assert.equal(orders.status, 200);
    assert.equal((await orders.json()).orders.length, 1);

    const cancelled = await request(`/api/orders/${placed.order.id}/status`, {
      method: 'PATCH',
      headers: { Cookie: cookie },
      body: json({ status: 'cancelled' }),
    });
    assert.equal(cancelled.status, 200);
    assert.equal((await cancelled.json()).order.status, 'cancelled');

    const milk = await request('/api/products/milk');
    assert.equal((await milk.json()).product.stock, 24);

    const removed = await request('/api/products/test-product', {
      method: 'DELETE',
      headers: { Cookie: cookie },
    });
    assert.equal(removed.status, 200);
    const inactive = await request('/api/products/test-product');
    assert.equal(inactive.status, 404);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    app.locals.closeDatabase();
    rmSync(directory, { recursive: true, force: true });
  }
});
