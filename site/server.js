'use strict';

const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const { adminAuth } = require('./src/lib/auth');

// Page routes
const indexRoute = require('./src/routes/index');
const comicsRoute = require('./src/routes/comics');
const shopRoute = require('./src/routes/shop');
const licenseRoute = require('./src/routes/license');
const aboutRoute = require('./src/routes/about');
const memoRoute = require('./src/routes/memo');
const legalRoute = require('./src/routes/legal');
const adminRouter = require('./src/routes/admin');

// API handlers
const { subscribe, unsubscribe } = require('./src/api/subscribe');
const { orderIntent } = require('./src/api/order');
const { listEpisodes, getEpisode } = require('./src/api/episodes');
const { listItems: listShopItems, getItem: getShopItem } = require('./src/api/shop');
const { listLicenseEpisodes, downloadEpisode, creditLine } = require('./src/api/license');
const { listMemos, getMemo } = require('./src/api/memos');

const app = express();
const PORT = process.env.PORT || 3000;

// Trust proxy for Railway
app.set('trust proxy', 1);

// Security headers with relaxed CSP for self-hosted fonts
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      fontSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
    },
  },
}));

// Logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');
app.set('layout extractScripts', true);
app.set('layout extractStyles', true);

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Self-hosted fonts from node_modules
app.use('/fonts/rokkitt', express.static(path.join(__dirname, 'node_modules/@fontsource/rokkitt')));
app.use('/fonts/source-serif-4', express.static(path.join(__dirname, 'node_modules/@fontsource/source-serif-4')));

// Rate limiters
const subscribeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a moment.' },
});

const orderLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a moment.' },
});

// ── Health check ────────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ ok: true }));

// ── API routes ──────────────────────────────────────────────────────────────
app.post('/api/subscribe', subscribeLimiter, subscribe);
app.post('/api/unsubscribe/:token', unsubscribe);
app.post('/api/order-intent', orderLimiter, orderIntent);

app.get('/api/episodes', listEpisodes);
app.get('/api/episodes/:slug', getEpisode);

app.get('/api/shop/items', listShopItems);
app.get('/api/shop/items/:slug', getShopItem);

app.get('/api/license/episodes', listLicenseEpisodes);
app.get('/api/license/download/:number', downloadEpisode);
app.get('/api/license/credit/:number', creditLine);

app.get('/api/memos', listMemos);
app.get('/api/memos/:issue', getMemo);

// ── Admin routes (Basic-auth gated) ─────────────────────────────────────────
app.use('/admin', adminAuth, adminRouter);

// ── Page routes ─────────────────────────────────────────────────────────────
app.get('/', indexRoute.home);
app.get('/comics', comicsRoute.archive);
app.get('/comics/:slug', comicsRoute.reader);
app.get('/license', licenseRoute.licensePage);
app.get('/shop', shopRoute.catalog);
app.get('/shop/:slug', shopRoute.item);
app.get('/about', aboutRoute.about);
app.get('/memo', memoRoute.memoPage);
app.get('/legal', legalRoute.legal);

// ── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('404', {
    title: '404 — The Fine Print',
    page: '',
    message: 'This page was lost in transit. Department of Lost Pages notified.',
  });
});

// ── 500 ──────────────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[server error]', err);
  res.status(500).render('404', {
    title: 'Error — The Fine Print',
    page: '',
    message: 'Something went wrong in the Department. Please try again.',
  });
});

app.listen(PORT, () => {
  console.log(`[the-fine-print] listening on port ${PORT}`);
});

module.exports = app;
