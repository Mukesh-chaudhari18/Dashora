import { createHash, randomBytes, randomUUID, scrypt as callbackScrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './database.js';
import { createCatalogueRouter } from './catalogue.js';

const scrypt = promisify(callbackScrypt);
const SESSION_COOKIE = 'dashora_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PASSWORD_MIN_LENGTH = 10;
const PASSWORD_MAX_LENGTH = 128;
const DUMMY_SALT = Buffer.alloc(16, 7);
const PASSWORD_OPTIONS = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const here = path.dirname(fileURLToPath(import.meta.url));

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizedEmail(value) {
  if (typeof value !== 'string') throw httpError(400, 'Enter a valid email address.');
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw httpError(400, 'Enter a valid email address.');
  }
  return email;
}

function requiredText(value, label, minLength, maxLength) {
  if (typeof value !== 'string') throw httpError(400, `Enter your ${label.toLowerCase()}.`);
  const text = value.trim();
  if (text.length < minLength || text.length > maxLength) {
    throw httpError(400, `${label} must be between ${minLength} and ${maxLength} characters.`);
  }
  return text;
}

function phoneNumber(value) {
  if (typeof value !== 'string' || !/^[6-9]\d{9}$/.test(value.trim())) {
    throw httpError(400, 'Enter a valid 10-digit Indian mobile number.');
  }
  return value.trim();
}

function passwordValue(value) {
  if (typeof value !== 'string' || value.length < PASSWORD_MIN_LENGTH || value.length > PASSWORD_MAX_LENGTH) {
    throw httpError(400, `Password must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`);
  }
  return value;
}

function publicCustomer(row, adminEmail) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    createdAt: row.created_at,
    role: adminEmail && row.email === adminEmail ? 'admin' : 'customer',
  };
}

function tokenDigest(token) {
  return createHash('sha256').update(token).digest('hex');
}

function cookieToken(request) {
  const cookie = request.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  return cookie?.slice(SESSION_COOKIE.length + 1) || null;
}

function cookieHeader(token, { secure, maxAge }) {
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

function createSession(database, response, customerId, secureCookies) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  database.prepare('INSERT INTO sessions (token_hash, customer_id, expires_at) VALUES (?, ?, ?)')
    .run(tokenDigest(token), customerId, expiresAt);
  response.setHeader('Set-Cookie', cookieHeader(token, {
    secure: secureCookies,
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  }));
}

function createAuthRateLimiter(message) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 8,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: message },
  });
}

export function createApp({
  databasePath = path.resolve(here, '..', 'data', 'dashora.sqlite'),
  secureCookies = process.env.NODE_ENV === 'production',
  adminEmail = process.env.DASHORA_ADMIN_EMAIL || '',
} = {}) {
  const database = openDatabase(databasePath);
  const normalizedAdminEmail = typeof adminEmail === 'string' ? adminEmail.trim().toLowerCase() : '';
  const app = express();
  const findCustomerById = database.prepare('SELECT * FROM customers WHERE id = ?');
  const findSession = database.prepare(`
    SELECT customers.* FROM sessions
    JOIN customers ON customers.id = sessions.customer_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `);
  const removeSession = database.prepare('DELETE FROM sessions WHERE token_hash = ?');
  const signInLimiter = createAuthRateLimiter('Too many sign-in attempts. Try again in 15 minutes.');
  const registerLimiter = createAuthRateLimiter('Too many account creation attempts. Try again in 15 minutes.');

  app.locals.closeDatabase = () => database.close();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  app.use((request, response, next) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  function sameOrigin(request, response, next) {
    const origin = request.get('origin');
    if (origin) {
      try {
        if (new URL(origin).host !== request.get('host')) {
          return response.status(403).json({ error: 'Request origin is not allowed.' });
        }
      } catch {
        return response.status(403).json({ error: 'Request origin is not allowed.' });
      }
    } else if (request.get('sec-fetch-site') === 'cross-site') {
      return response.status(403).json({ error: 'Request origin is not allowed.' });
    }
    return next();
  }

  function currentCustomer(request) {
    const token = cookieToken(request);
    if (!token || !/^[A-Za-z0-9_-]{40,60}$/.test(token)) return null;
    const digest = tokenDigest(token);
    database.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
    const customer = findSession.get(digest, Date.now());
    if (!customer) removeSession.run(digest);
    return customer || null;
  }

  function requireCustomer(request, response, next) {
    const customer = currentCustomer(request);
    if (!customer) return response.status(401).json({ error: 'Sign in to continue.' });
    request.customer = customer;
    return next();
  }

  function optionalAdmin(request, response, next) {
    request.customer = currentCustomer(request);
    request.isAdmin = Boolean(normalizedAdminEmail && request.customer?.email === normalizedAdminEmail);
    return next();
  }

  function requireAdmin(request, response, next) {
    if (!request.customer) return response.status(401).json({ error: 'Sign in to continue.' });
    if (!request.isAdmin) return response.status(403).json({ error: 'Administrator access is required.' });
    return next();
  }

  const authRouter = express.Router();
  authRouter.use(sameOrigin);

  authRouter.get('/me', (request, response) => {
    const customer = currentCustomer(request);
    response.json({ user: customer ? publicCustomer(customer, normalizedAdminEmail) : null });
  });

  authRouter.post('/register', registerLimiter, async (request, response, next) => {
    try {
      const body = request.body || {};
      const name = requiredText(body.name, 'Name', 2, 70);
      const email = normalizedEmail(body.email);
      const phone = phoneNumber(body.phone);
      const password = passwordValue(body.password);
      if (database.prepare('SELECT 1 FROM customers WHERE email = ?').get(email)) {
        throw httpError(409, 'An account with that email already exists. Sign in instead.');
      }

      const id = randomUUID();
      const salt = randomBytes(16);
      const hash = await scrypt(password, salt, 64, PASSWORD_OPTIONS);
      const now = new Date().toISOString();
      try {
        database.prepare(`
          INSERT INTO customers (id, name, email, phone, address, password_hash, password_salt, created_at, updated_at)
          VALUES (?, ?, ?, ?, '', ?, ?, ?, ?)
        `).run(id, name, email, phone, hash.toString('hex'), salt.toString('hex'), now, now);
      } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
          throw httpError(409, 'An account with that email already exists. Sign in instead.');
        }
        throw error;
      }

      const customer = findCustomerById.get(id);
      createSession(database, response, id, secureCookies);
      response.status(201).json({ user: publicCustomer(customer, normalizedAdminEmail) });
    } catch (error) {
      next(error);
    }
  });

  authRouter.post('/login', signInLimiter, async (request, response, next) => {
    try {
      const body = request.body || {};
      const email = normalizedEmail(body.email);
      const password = passwordValue(body.password);
      const customer = database.prepare('SELECT * FROM customers WHERE email = ?').get(email);
      const salt = customer ? Buffer.from(customer.password_salt, 'hex') : DUMMY_SALT;
      const expected = customer ? Buffer.from(customer.password_hash, 'hex') : Buffer.alloc(64);
      const actual = await scrypt(password, salt, 64, PASSWORD_OPTIONS);
      if (!customer || !timingSafeEqual(expected, actual)) {
        throw httpError(401, 'Email or password is incorrect.');
      }
      createSession(database, response, customer.id, secureCookies);
      response.json({ user: publicCustomer(customer, normalizedAdminEmail) });
    } catch (error) {
      next(error);
    }
  });

  authRouter.post('/logout', (request, response) => {
    const token = cookieToken(request);
    if (token && /^[A-Za-z0-9_-]{40,60}$/.test(token)) {
      removeSession.run(tokenDigest(token));
    }
    response.setHeader('Set-Cookie', cookieHeader('', { secure: secureCookies, maxAge: 0 }));
    response.json({ ok: true });
  });

  authRouter.put('/profile', requireCustomer, (request, response, next) => {
    try {
      const body = request.body || {};
      const name = requiredText(body.name, 'Name', 2, 70);
      const phone = phoneNumber(body.phone);
      const address = typeof body.address === 'string' ? body.address.trim() : null;
      if (address === null || address.length > 240) {
        throw httpError(400, 'Delivery address must be 240 characters or fewer.');
      }
      const updatedAt = new Date().toISOString();
      database.prepare('UPDATE customers SET name = ?, phone = ?, address = ?, updated_at = ? WHERE id = ?')
        .run(name, phone, address, updatedAt, request.customer.id);
      response.json({ user: publicCustomer(findCustomerById.get(request.customer.id), normalizedAdminEmail) });
    } catch (error) {
      next(error);
    }
  });

  app.use('/api/auth', authRouter);
  app.use('/api', sameOrigin, createCatalogueRouter({
    database,
    requireAdmin,
    optionalAdmin,
  }));
  app.use('/api', (request, response) => response.status(404).json({ error: 'API route not found.' }));

  const distDirectory = path.resolve(here, '..', 'dist');
  app.use(express.static(distDirectory, { index: false }));
  app.use((request, response, next) => {
    if (request.method === 'GET') return response.sendFile(path.join(distDirectory, 'index.html'), (error) => {
      if (error) next();
    });
    return next();
  });
  app.use((request, response) => response.status(404).json({ error: 'Not found.' }));
  app.use((error, request, response, next) => {
    if (response.headersSent) return next(error);
    if (error instanceof SyntaxError && 'body' in error) {
      return response.status(400).json({ error: 'Request body must be valid JSON.' });
    }
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) console.error('DASHORA API request failed:', error.message);
    return response.status(status).json({
      error: status >= 500 ? 'Something went wrong. Please try again.' : error.message,
    });
  });

  return app;
}
