import { randomUUID } from 'node:crypto';
import express from 'express';

const ORDER_STATUSES = new Set([
  'placed',
  'confirmed',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled',
]);

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function text(value, label, minLength, maxLength) {
  if (typeof value !== 'string') throw httpError(400, `Enter a valid ${label}.`);
  const result = value.trim();
  if (result.length < minLength || result.length > maxLength) {
    throw httpError(400, `${label} must be between ${minLength} and ${maxLength} characters.`);
  }
  return result;
}

function integer(value, label, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw httpError(400, `${label} must be a whole number between ${min} and ${max}.`);
  }
  return value;
}

function productPayload(body) {
  const payload = {
    name: text(body.name, 'product name', 2, 90),
    detail: text(body.detail, 'product detail', 2, 160),
    category: text(body.category, 'category', 2, 80),
    price: integer(body.price, 'Price', 0, 100000),
    icon: typeof body.icon === 'string' ? body.icon.trim().slice(0, 12) : '',
    image: typeof body.image === 'string' ? body.image.trim().slice(0, 500) : '',
    active: body.active === undefined ? true : typeof body.active === 'boolean' ? body.active : null,
    stock: integer(body.stock, 'Stock', 0, 100000),
    lowStockThreshold: integer(body.lowStockThreshold, 'Low-stock threshold', 0, 100000),
  };
  if (payload.active === null) throw httpError(400, 'Active must be true or false.');
  return payload;
}

function publicProduct(row) {
  return {
    id: row.id,
    name: row.name,
    detail: row.detail,
    category: row.category,
    price: row.price,
    icon: row.icon,
    image: row.image,
    active: row.active === 1,
    stock: row.quantity,
    lowStockThreshold: row.low_stock_threshold,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function publicOrder(row, items) {
  return {
    id: row.id,
    customerId: row.customer_id,
    customerName: row.customer_name,
    phone: row.phone,
    address: row.address,
    status: row.status,
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    total: row.total,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items,
  };
}

export function createCatalogueRouter({ database, requireAdmin, optionalAdmin }) {
  const router = express.Router();
  const findProduct = database.prepare(`
    SELECT products.*, inventory.quantity, inventory.low_stock_threshold
    FROM products
    JOIN inventory ON inventory.product_id = products.id
    WHERE products.id = ?
  `);
  const findOrder = database.prepare('SELECT * FROM orders WHERE id = ?');
  const findOrderItems = database.prepare(`
    SELECT product_id, name, detail, unit_price, quantity, line_total
    FROM order_items WHERE order_id = ? ORDER BY name
  `);
  const updateInventory = database.prepare(`
    UPDATE inventory SET quantity = quantity - ?, updated_at = ?
    WHERE product_id = ? AND quantity >= ?
  `);
  const restockInventory = database.prepare(`
    UPDATE inventory SET quantity = quantity + ?, updated_at = ? WHERE product_id = ?
  `);

  router.use(optionalAdmin);

  router.get('/products', (request, response, next) => {
    try {
      const category = typeof request.query.category === 'string' ? request.query.category.trim() : '';
      const search = typeof request.query.search === 'string' ? request.query.search.trim().toLowerCase() : '';
      const includeInactive = request.isAdmin && request.query.includeInactive === '1';
      let sql = `
        SELECT products.*, inventory.quantity, inventory.low_stock_threshold
        FROM products JOIN inventory ON inventory.product_id = products.id
        WHERE 1 = 1
      `;
      const params = [];
      if (!includeInactive) sql += ' AND products.active = 1';
      if (category) {
        sql += ' AND products.category = ?';
        params.push(category);
      }
      if (search) {
        sql += ' AND (LOWER(products.name) LIKE ? OR LOWER(products.detail) LIKE ? OR LOWER(products.category) LIKE ?)';
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }
      sql += ' ORDER BY products.category, products.name';
      const rows = database.prepare(sql).all(...params);
      response.json({ products: rows.map(publicProduct) });
    } catch (error) {
      next(error);
    }
  });

  router.get('/products/:id', (request, response, next) => {
    try {
      const row = findProduct.get(request.params.id);
      if (!row || (!request.isAdmin && row.active !== 1)) {
        throw httpError(404, 'Product not found.');
      }
      response.json({ product: publicProduct(row) });
    } catch (error) {
      next(error);
    }
  });

  router.post('/products', requireAdmin, (request, response, next) => {
    try {
      const body = request.body || {};
      const payload = productPayload(body);
      const id = body.id === undefined ? randomUUID() : text(body.id, 'product ID', 1, 80);
      if (findProduct.get(id)) throw httpError(409, 'A product with that ID already exists.');
      const now = new Date().toISOString();
      database.exec('BEGIN IMMEDIATE');
      try {
        database.prepare(`
          INSERT INTO products (id, name, detail, category, price, icon, image, active, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          payload.name,
          payload.detail,
          payload.category,
          payload.price,
          payload.icon,
          payload.image,
          payload.active ? 1 : 0,
          now,
          now,
        );
        database.prepare(`
          INSERT INTO inventory (product_id, quantity, low_stock_threshold, updated_at)
          VALUES (?, ?, ?, ?)
        `).run(id, payload.stock, payload.lowStockThreshold, now);
        database.exec('COMMIT');
      } catch (error) {
        database.exec('ROLLBACK');
        throw error;
      }
      response.status(201).json({ product: publicProduct(findProduct.get(id)) });
    } catch (error) {
      next(error);
    }
  });

  router.put('/products/:id', requireAdmin, (request, response, next) => {
    try {
      const id = request.params.id;
      if (!findProduct.get(id)) throw httpError(404, 'Product not found.');
      const payload = productPayload(request.body || {});
      const now = new Date().toISOString();
      database.exec('BEGIN IMMEDIATE');
      try {
        database.prepare(`
          UPDATE products SET name = ?, detail = ?, category = ?, price = ?, icon = ?, image = ?, active = ?, updated_at = ?
          WHERE id = ?
        `).run(
          payload.name,
          payload.detail,
          payload.category,
          payload.price,
          payload.icon,
          payload.image,
          payload.active ? 1 : 0,
          now,
          id,
        );
        database.prepare(`
          UPDATE inventory SET quantity = ?, low_stock_threshold = ?, updated_at = ?
          WHERE product_id = ?
        `).run(payload.stock, payload.lowStockThreshold, now, id);
        database.exec('COMMIT');
      } catch (error) {
        database.exec('ROLLBACK');
        throw error;
      }
      response.json({ product: publicProduct(findProduct.get(id)) });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/products/:id/inventory', requireAdmin, (request, response, next) => {
    try {
      const id = request.params.id;
      const row = findProduct.get(id);
      if (!row) throw httpError(404, 'Product not found.');
      const body = request.body || {};
      const quantity = integer(body.quantity, 'Quantity', 0, 100000);
      const lowStockThreshold = body.lowStockThreshold === undefined
        ? row.low_stock_threshold
        : integer(body.lowStockThreshold, 'Low-stock threshold', 0, 100000);
      const now = new Date().toISOString();
      database.prepare(`
        UPDATE inventory SET quantity = ?, low_stock_threshold = ?, updated_at = ?
        WHERE product_id = ?
      `).run(quantity, lowStockThreshold, now, id);
      response.json({ product: publicProduct(findProduct.get(id)) });
    } catch (error) {
      next(error);
    }
  });

  router.delete('/products/:id', requireAdmin, (request, response, next) => {
    try {
      const id = request.params.id;
      if (!findProduct.get(id)) throw httpError(404, 'Product not found.');
      database.prepare('UPDATE products SET active = 0, updated_at = ? WHERE id = ?')
        .run(new Date().toISOString(), id);
      response.json({ ok: true });
    } catch (error) {
      next(error);
    }
  });

  router.post('/orders', (request, response, next) => {
    try {
      const body = request.body || {};
      const customerName = text(body.name, 'customer name', 2, 70);
      const phone = typeof body.phone === 'string' && /^[6-9]\d{9}$/.test(body.phone.trim())
        ? body.phone.trim()
        : null;
      if (!phone) throw httpError(400, 'Enter a valid 10-digit Indian mobile number.');
      const address = text(body.address, 'delivery address', 8, 240);
      if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
        throw httpError(400, 'Add one or more products to the order.');
      }

      const quantities = new Map();
      for (const item of body.items) {
        const id = typeof item?.id === 'string' ? item.id.trim() : '';
        const quantity = integer(item?.quantity, 'Item quantity', 1, 100);
        if (!id) throw httpError(400, 'Every order item needs a product ID.');
        quantities.set(id, (quantities.get(id) || 0) + quantity);
      }

      database.exec('BEGIN IMMEDIATE');
      try {
        let subtotal = 0;
        const lineItems = [];
        for (const [id, quantity] of quantities) {
          const product = findProduct.get(id);
          if (!product || product.active !== 1) throw httpError(409, `Product ${id} is unavailable.`);
          if (product.quantity < quantity) throw httpError(409, `Only ${product.quantity} of ${product.name} are available.`);
          subtotal += product.price * quantity;
          lineItems.push({
            productId: id,
            name: product.name,
            detail: product.detail,
            unitPrice: product.price,
            quantity,
            lineTotal: product.price * quantity,
          });
        }

        const deliveryFee = subtotal >= 499 ? 0 : 25;
        const total = subtotal + deliveryFee;
        const id = `DS-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
        const now = new Date().toISOString();
        database.prepare(`
          INSERT INTO orders
            (id, customer_id, customer_name, phone, address, status, subtotal, delivery_fee, total, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, 'placed', ?, ?, ?, ?, ?)
        `).run(id, request.customer?.id || null, customerName, phone, address, subtotal, deliveryFee, total, now, now);

        for (const item of lineItems) {
          database.prepare(`
            INSERT INTO order_items
              (order_id, product_id, name, detail, unit_price, quantity, line_total)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `).run(
            id,
            item.productId,
            item.name,
            item.detail,
            item.unitPrice,
            item.quantity,
            item.lineTotal,
          );
          const result = updateInventory.run(item.quantity, now, item.productId, item.quantity);
          if (result.changes !== 1) throw httpError(409, `Inventory changed while placing the order for ${item.name}.`);
        }
        database.exec('COMMIT');
        response.status(201).json({ order: orderDetails(database, findOrder, findOrderItems, id) });
      } catch (error) {
        database.exec('ROLLBACK');
        throw error;
      }
    } catch (error) {
      next(error);
    }
  });

  router.get('/orders', requireAdmin, (request, response, next) => {
    try {
      const rows = database.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
      response.json({
        orders: rows.map((row) => orderDetails(database, findOrder, findOrderItems, row.id)),
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/orders/:id', requireAdmin, (request, response, next) => {
    try {
      const order = orderDetails(database, findOrder, findOrderItems, request.params.id);
      if (!order) throw httpError(404, 'Order not found.');
      response.json({ order });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/orders/:id/status', requireAdmin, (request, response, next) => {
    try {
      const status = request.body?.status;
      if (!ORDER_STATUSES.has(status)) throw httpError(400, 'Choose a valid order status.');
      const current = findOrder.get(request.params.id);
      if (!current) throw httpError(404, 'Order not found.');
      if (current.status === status) {
        return response.json({ order: orderDetails(database, findOrder, findOrderItems, current.id) });
      }

      database.exec('BEGIN IMMEDIATE');
      try {
        const items = findOrderItems.all(current.id);
        if (status === 'cancelled' && current.status !== 'cancelled') {
          for (const item of items) restockInventory.run(item.quantity, new Date().toISOString(), item.product_id);
        } else if (current.status === 'cancelled' && status !== 'cancelled') {
          for (const item of items) {
            const result = updateInventory.run(item.quantity, new Date().toISOString(), item.product_id, item.quantity);
            if (result.changes !== 1) throw httpError(409, `Only insufficient stock remains for ${item.name}.`);
          }
        }
        const now = new Date().toISOString();
        database.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?')
          .run(status, now, current.id);
        database.exec('COMMIT');
        return response.json({ order: orderDetails(database, findOrder, findOrderItems, current.id) });
      } catch (error) {
        database.exec('ROLLBACK');
        throw error;
      }
    } catch (error) {
      next(error);
    }
  });

  return router;
}

function orderDetails(database, findOrder, findOrderItems, id) {
  const row = findOrder.get(id);
  if (!row) return null;
  const items = findOrderItems.all(id).map((item) => ({
    productId: item.product_id,
    name: item.name,
    detail: item.detail,
    unitPrice: item.unit_price,
    quantity: item.quantity,
    lineTotal: item.line_total,
  }));
  return publicOrder(row, items);
}
