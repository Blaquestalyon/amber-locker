'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SPOOL_DIR = '/tmp/fp-memo-spool';

async function sendEmail({ to, subject, html, text }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NEWSLETTER_FROM || 'The Fine Print <memo@smbpowerapps.com>';

  const payload = {
    from,
    to: Array.isArray(to) ? to : [to],
    subject,
    html,
    text,
  };

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      const err = new Error(`Resend error ${res.status}: ${data?.message || JSON.stringify(data)}`);
      err.resendError = data;
      err.status = res.status;
      throw err;
    }

    return { id: data.id };
  } catch (err) {
    // Spool failed emails — never silently drop (§F)
    _spoolEmail(payload, err);
    throw err;
  }
}

function _spoolEmail(payload, err) {
  try {
    if (!fs.existsSync(SPOOL_DIR)) {
      fs.mkdirSync(SPOOL_DIR, { recursive: true });
    }
    const filename = `${Date.now()}-${crypto.randomUUID()}.json`;
    fs.writeFileSync(
      path.join(SPOOL_DIR, filename),
      JSON.stringify({ payload, error: err?.message, spooled_at: new Date().toISOString() }, null, 2)
    );
  } catch (spoolErr) {
    console.error('[resend] CRITICAL: failed to spool email:', spoolErr.message);
    console.error('[resend] Original payload:', JSON.stringify(payload));
  }
}

module.exports = { sendEmail };
