import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { seedProducts } from './catalogueSeed.js';

export function openDatabase(databasePath) {
  mkdirSync(path.dirname(databasePath), { recursive: true });
  const database = new DatabaseSync(databasePath);
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      phone TEXT NOT NULL,
      address TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_expiration ON sessions(expires_at);
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      detail TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL CHECK(price >= 0),
      icon TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0, 1)),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS inventory (
      product_id TEXT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
      quantity INTEGER NOT NULL DEFAULT 0 CHECK(quantity >= 0),
      low_stock_threshold INTEGER NOT NULL DEFAULT 5 CHECK(low_stock_threshold >= 0),
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      status TEXT NOT NULL,
      subtotal INTEGER NOT NULL CHECK(subtotal >= 0),
      delivery_fee INTEGER NOT NULL CHECK(delivery_fee >= 0),
      total INTEGER NOT NULL CHECK(total >= 0),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS order_items (
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id),
      name TEXT NOT NULL,
      detail TEXT NOT NULL,
      unit_price INTEGER NOT NULL CHECK(unit_price >= 0),
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      line_total INTEGER NOT NULL CHECK(line_total >= 0),
      PRIMARY KEY(order_id, product_id)
    );
    CREATE INDEX IF NOT EXISTS products_category ON products(category);
    CREATE INDEX IF NOT EXISTS orders_created_at ON orders(created_at);
  `);

  const insertProduct = database.prepare(`
    INSERT OR IGNORE INTO products
      (id, name, detail, category, price, icon, image, active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);
  const insertInventory = database.prepare(`
    INSERT OR IGNORE INTO inventory (product_id, quantity, low_stock_threshold, updated_at)
    VALUES (?, ?, ?, ?)
  `);
  const now = new Date().toISOString();
  for (const product of seedProducts) {
    insertProduct.run(
      product.id,
      product.name,
      product.detail,
      product.category,
      product.price,
      product.icon,
      product.image,
      now,
      now,
    );
    insertInventory.run(product.id, product.stock, product.lowStockThreshold, now);
  }
  return database;
}
