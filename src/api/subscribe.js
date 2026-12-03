'use strict';

const { supabase } = require('../lib/supabase');
const { validateEmail } = require('../lib/validator');

async function subscribe(req, res) {
  const email = (req.body.email || '').toLowerCase().trim();

  const { valid, error } = validateEmail(email);
  if (!valid) {
    return res.status(400).json({ error });
  }

  try {
    // Check if already exists
    const { data: existing, error: lookupErr } = await supabase
      .from('fp_newsletter_members')
      .select('id,email,unsubscribed_at')
      .eq('email', email)
      .limit(1)
      .execute();

    if (lookupErr) {
      return res.status(500).json({ error: 'The filing clerk dropped your subscription. Try again.' });
    }

    const member = Array.isArray(existing) ? existing[0] : existing;

    if (member) {
      if (member.unsubscribed_at) {
        // Reactivation: flip unsubscribed_at back to null
        await supabase
          .from('fp_newsletter_members')
          .update({ unsubscribed_at: null })
          .eq('id', member.id)
          .execute();
        return res.json({ ok: true, message: "You've been filed. The Department memos you weekly." });
      } else {
        // Already subscribed and active
        return res.json({ ok: true, already: true, message: "Our records show you're already on the distribution list. Naturally." });
      }
    }

    // New subscriber
    const { error: insertErr } = await supabase
      .from('fp_newsletter_members')
      .insert({ email, confirmed: true })
      .execute();

    if (insertErr) {
      // Handle unique constraint violation (race condition)
      if (insertErr.code === '23505') {
        return res.json({ ok: true, already: true, message: "Our records show you're already on the distribution list. Naturally." });
      }
      return res.status(500).json({ error: 'The filing clerk dropped your subscription. Try again.' });
    }

    return res.json({ ok: true, message: "You've been filed. The Department memos you weekly." });
  } catch (err) {
    if (err.message === 'DB_DOWN') {
      return res.status(500).json({ error: 'The filing clerk dropped your subscription. Try again.' });
    }
    console.error('[subscribe]', err);
    return res.status(500).json({ error: 'The filing clerk dropped your subscription. Try again.' });
  }
}

async function unsubscribe(req, res) {
  const { token } = req.params;

  if (!token) {
    return res.status(400).json({ error: 'Token required.' });
  }

  try {
    const { data: member, error: lookupErr } = await supabase
      .from('fp_newsletter_members')
      .select('id,email,unsubscribed_at')
      .eq('unsubscribe_token', token)
      .single()
      .execute();

    if (lookupErr || !member) {
      return res.status(404).json({ error: "No filing found for that cancellation — you may already be off the list." });
    }

    if (member.unsubscribed_at) {
      return res.json({ ok: true, message: "No filing found for that cancellation — you may already be off the list." });
    }

    await supabase
      .from('fp_newsletter_members')
      .update({ unsubscribed_at: new Date().toISOString() })
      .eq('id', member.id)
      .execute();

    return res.json({ ok: true, message: 'You have been removed from the distribution list.' });
  } catch (err) {
    if (err.message === 'DB_DOWN') {
      return res.status(500).json({ error: 'Service temporarily unavailable.' });
    }
    console.error('[unsubscribe]', err);
    return res.status(500).json({ error: 'Service temporarily unavailable.' });
  }
}

module.exports = { subscribe, unsubscribe };
