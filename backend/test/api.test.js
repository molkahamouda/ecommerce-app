process.env.NODE_ENV = 'test';
const { test, beforeEach } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { app, resetData } = require('../server');

beforeEach(() => resetData());

test('GET /api/products → 200 + 3 produits', async () => {
  const res = await request(app).get('/api/products');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.length, 3);
});

test('GET /api/products/2 → 200 Wireless Mouse', async () => {
  const res = await request(app).get('/api/products/2');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.name, 'Wireless Mouse');
});

test('GET /api/products/99 → 404', async () => {
  const res = await request(app).get('/api/products/99');
  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(res.body, { message: 'Product not found' });
});

test('POST /api/products → 201 avec id 4', async () => {
  const res = await request(app).post('/api/products')
    .send({ name: 'USB-C Hub', price: 39.9, description: '7-in-1 hub' });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.id, 4);
});

test('POST sans name → 400', async () => {
  const res = await request(app).post('/api/products').send({ price: 10 });
  assert.strictEqual(res.status, 400);
  assert.strictEqual(res.body.message, 'Name and price are required');
});

test('PUT {price:1099} sur id 1 → 200', async () => {
  const res = await request(app).put('/api/products/1').send({ price: 1099 });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.price, 1099);
  assert.strictEqual(res.body.name, 'Laptop Pro');
});

test('DELETE /api/products/3 → 204 sans corps', async () => {
  const res = await request(app).delete('/api/products/3');
  assert.strictEqual(res.status, 204);
  assert.strictEqual(res.text, '');
});

test('Ex 2.2 — ?search=mouse (insensible à la casse)', async () => {
  const res = await request(app).get('/api/products?search=MOUSE');
  assert.strictEqual(res.body.length, 1);
  assert.strictEqual(res.body[0].name, 'Wireless Mouse');
});

test('Ex 2.3 — prix non numérique ou ≤ 0 → 400', async () => {
  for (const price of ['abc', 0, -5]) {
    const res = await request(app).post('/api/products').send({ name: 'X', price });
    assert.strictEqual(res.status, 400);
  }
  const put = await request(app).put('/api/products/1').send({ price: -1 });
  assert.strictEqual(put.status, 400);
});

test('Ex 2.4 — route inconnue → 404 avec message', async () => {
  const res = await request(app).get('/api/orders');
  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(res.body, { message: 'Route GET /api/orders not found' });
});

test('Mini-projet — CRUD catégories', async () => {
  const list = await request(app).get('/api/categories');
  assert.strictEqual(list.body.length, 3);
  const created = await request(app).post('/api/categories').send({ name: 'Storage' });
  assert.strictEqual(created.status, 201);
  const dup = await request(app).post('/api/categories').send({ name: 'storage' });
  assert.strictEqual(dup.status, 400);
  const updated = await request(app).put(`/api/categories/${created.body.id}`).send({ description: 'SSD' });
  assert.strictEqual(updated.body.description, 'SSD');
  const del = await request(app).delete(`/api/categories/${created.body.id}`);
  assert.strictEqual(del.status, 204);
});

test('Mini-projet — catégorie utilisée → 409, catégorie inconnue refusée', async () => {
  const del = await request(app).delete('/api/categories/2');
  assert.strictEqual(del.status, 409);
  const bad = await request(app).post('/api/products').send({ name: 'X', price: 1, category: 'Food' });
  assert.strictEqual(bad.status, 400);
});

test('Mini-projet — renommer une catégorie met à jour les produits', async () => {
  await request(app).put('/api/categories/2').send({ name: 'Peripherals' });
  const p = await request(app).get('/api/products/2');
  assert.strictEqual(p.body.category, 'Peripherals');
});
