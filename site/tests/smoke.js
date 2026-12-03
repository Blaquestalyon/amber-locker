#!/usr/bin/env node
'use strict';

/**
 * Smoke tests for The Fine Print site.
 * Plain Node.js — no test framework.
 * Usage: node tests/smoke.js
 * DB-dependent tests skip gracefully if SUPABASE_URL is absent.
 * FP_DB_DOWN=1 test always runs (mocks DB failure).
 */

const { spawn } = require('child_process');
const path = require('path');

const PORT = 3099;
const BASE = `http://localhost:${PORT}`;
const HAS_DB = !!process.env.SUPABASE_URL;

let serverProcess = null;
let passed = 0;
let failed = 0;
let skipped = 0;

// ── Helpers ─────────────────────────────────────────────
async function waitForServer(retries = 30, delay = 300) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(`${BASE}/health`);
      if (res.ok) return true;
    } catch {}
    await new Promise(r => setTimeout(r, delay));
  }
  throw new Error('Server did not start in time');
}

function pass(name) {
  console.log(`  ✓ ${name}`);
  passed++;
}

function fail(name, reason) {
  console.error(`  ✗ ${name}: ${reason}`);
  failed++;
}

function skip(name, reason) {
  console.log(`  ⊘ SKIP ${name}: ${reason}`);
  skipped++;
}

async function assertGet(url, { status = 200, contains = null, label = url } = {}) {
  try {
    const res = await fetch(url);
    if (res.status !== status) {
      fail(label, `Expected ${status}, got ${res.status}`);
      return null;
    }
    if (contains) {
      const text = await res.text();
      if (!text.includes(contains)) {
        fail(label, `Expected body to contain "${contains}"`);
        return null;
      }
    }
    pass(label);
    return res;
  } catch (err) {
    fail(label, err.message);
    return null;
  }
}

async function assertPost(url, body, { status, contains = null, label = url } = {}) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.status !== status) {
      const text = await res.text().catch(() => '');
      fail(label, `Expected ${status}, got ${res.status} — ${text.slice(0, 200)}`);
      return null;
    }
    if (contains) {
      const text = await res.text();
      if (!text.includes(contains)) {
        fail(label, `Expected body to contain "${contains}"\nActual: ${text.slice(0, 300)}`);
        return null;
      }
    }
    pass(label);
    return res;
  } catch (err) {
    fail(label, err.message);
    return null;
  }
}

// ── Start server ─────────────────────────────────────────
function startServer(extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const env = { ...process.env, PORT: String(PORT), ...extraEnv };
    const proc = spawn('node', [path.join(__dirname, '../server.js')], {
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    proc.stdout.on('data', d => process.stdout.write(`[server] ${d}`));
    proc.stderr.on('data', d => process.stderr.write(`[server:err] ${d}`));
    proc.on('error', reject);

    resolve(proc);
  });
}

// ── Test suites ──────────────────────────────────────────
async function runPageTests() {
  console.log('\n── Page routes ─────────────────────────────────────');
  await assertGet(`${BASE}/`, { contains: 'The Fine Print', label: 'GET / → 200 + contains "The Fine Print"' });
  await assertGet(`${BASE}/comics`, { contains: 'Archive', label: 'GET /comics → 200 + contains "Archive"' });
  await assertGet(`${BASE}/license`, { label: 'GET /license → 200' });
  await assertGet(`${BASE}/shop`, { label: 'GET /shop → 200' });
  await assertGet(`${BASE}/about`, { label: 'GET /about → 200' });
  await assertGet(`${BASE}/memo`, { label: 'GET /memo → 200' });
  await assertGet(`${BASE}/legal`, { label: 'GET /legal → 200' });
}

async function runApiTests() {
  console.log('\n── API routes ───────────────────────────────────────');
  await assertGet(`${BASE}/health`, { contains: 'ok', label: 'GET /health → 200 + contains "ok"' });
  await assertGet(`${BASE}/api/episodes`, { label: 'GET /api/episodes → 200' });
}

async function runNotFoundTest() {
  console.log('\n── 404 handling ─────────────────────────────────────');
  await assertGet(`${BASE}/this-page-does-not-exist-at-all`, {
    status: 404,
    contains: 'lost in transit',
    label: 'GET /nonexistent → 404 + branded message',
  });
}

async function runDbDependentTests() {
  console.log('\n── DB-dependent tests ───────────────────────────────');
  if (!HAS_DB) {
    skip('GET /comics/special-delivery → 200', 'SUPABASE_URL not set');
    skip('GET /shop/department-field-manual → 200', 'SUPABASE_URL not set');
    skip('GET /api/episodes → JSON array', 'SUPABASE_URL not set');
    return;
  }

  await assertGet(`${BASE}/comics/special-delivery`, { label: 'GET /comics/special-delivery → 200' });
  await assertGet(`${BASE}/shop/department-field-manual`, { label: 'GET /shop/department-field-manual → 200' });

  const episodesRes = await fetch(`${BASE}/api/episodes`);
  if (episodesRes.ok) {
    const data = await episodesRes.json();
    if (Array.isArray(data)) {
      pass('GET /api/episodes → JSON array');
    } else {
      fail('GET /api/episodes → JSON array', 'Response is not an array');
    }
  }
}

async function runDbDownTest() {
  console.log('\n── DB_DOWN kill-switch test ─────────────────────────');
  // Start a separate server instance with FP_DB_DOWN=1 on a different port
  const DB_DOWN_PORT = 3098;
  const dbDownBase = `http://localhost:${DB_DOWN_PORT}`;

  let dbDownProc = null;
  try {
    dbDownProc = await startServer({ FP_DB_DOWN: '1', PORT: String(DB_DOWN_PORT) });
    await waitForServer2(dbDownBase);

    await assertPost(
      `${dbDownBase}/api/order-intent`,
      {
        item_slugs: ['department-field-manual'],
        requester_name: 'Arthur Ledger',
        requester_email: 'arthur@postoffice.local',
        notes: 'Test order',
      },
      {
        status: 500,
        contains: 'filing clerk dropped your order',
        label: 'POST /api/order-intent with FP_DB_DOWN=1 → 500 + retry copy',
      }
    );
  } catch (err) {
    fail('DB_DOWN kill-switch test', err.message);
  } finally {
    if (dbDownProc) dbDownProc.kill();
  }
}

async function waitForServer2(base, retries = 20, delay = 300) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(`${base}/health`);
      if (res.ok) return true;
    } catch {}
    await new Promise(r => setTimeout(r, delay));
  }
  throw new Error(`Server at ${base} did not start in time`);
}

// ── Main ─────────────────────────────────────────────────
async function main() {
  console.log('The Fine Print — Smoke Tests');
  console.log(`DB available: ${HAS_DB ? 'YES' : 'NO (DB-dependent tests will SKIP)'}`);
  console.log('Starting server...');

  serverProcess = await startServer();

  try {
    await waitForServer();
    console.log(`Server ready at ${BASE}`);

    await runPageTests();
    await runApiTests();
    await runNotFoundTest();
    await runDbDependentTests();
    await runDbDownTest();

  } catch (err) {
    console.error('Fatal error:', err.message);
    failed++;
  } finally {
    if (serverProcess) serverProcess.kill();
  }

  console.log('\n── Results ──────────────────────────────────────────');
  console.log(`  Passed:  ${passed}`);
  console.log(`  Failed:  ${failed}`);
  console.log(`  Skipped: ${skipped}`);

  if (failed > 0) {
    console.error(`\n${failed} test(s) failed.`);
    process.exit(1);
  } else {
    console.log('\nAll tests passed.');
    process.exit(0);
  }
}

main();
