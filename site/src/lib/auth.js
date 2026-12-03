'use strict';

const crypto = require('crypto');

function adminAuth(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Basic ')) {
    res.set('WWW-Authenticate', 'Basic realm="Fine Print Admin"');
    return res.status(401).send('Authorisation required.');
  }

  const encoded = authHeader.slice(6);
  let decoded;
  try {
    decoded = Buffer.from(encoded, 'base64').toString('utf8');
  } catch {
    res.set('WWW-Authenticate', 'Basic realm="Fine Print Admin"');
    return res.status(401).send('Invalid credentials.');
  }

  const colonIdx = decoded.indexOf(':');
  const password = colonIdx >= 0 ? decoded.slice(colonIdx + 1) : decoded;

  const passcode = process.env.ADMIN_PASSCODE || '';

  // Timing-safe comparison to prevent timing attacks
  const supplied = Buffer.from(password);
  const expected = Buffer.from(passcode);

  // Pad to same length before compare (crypto.timingSafeEqual requires same length)
  const maxLen = Math.max(supplied.length, expected.length);
  const a = Buffer.alloc(maxLen);
  const b = Buffer.alloc(maxLen);
  supplied.copy(a);
  expected.copy(b);

  if (!crypto.timingSafeEqual(a, b)) {
    res.set('WWW-Authenticate', 'Basic realm="Fine Print Admin"');
    return res.status(401).send('Invalid credentials.');
  }

  next();
}

module.exports = { adminAuth };
