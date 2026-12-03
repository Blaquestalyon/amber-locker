'use strict';

const { Router } = require('express');
const { supabase } = require('../lib/supabase');
const { sendEmail } = require('../lib/resend');
const { validateMemoCompose } = require('../lib/validator');
const { marked } = require('marked');

const router = Router();

router.get('/', (req, res) => res.redirect('/admin/orders'));

router.get('/orders', async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('fp_order_intents')
      .select('*')
      .order('created_at', { ascending: false })
      .execute();

    return res.render('admin/orders', {
      title: 'Orders — Admin',
      page: 'admin',
      layout: 'layouts/admin',
      orders: data || [],
      error: error ? error.message : null,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/subscribers', async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('fp_newsletter_members')
      .select('id,email,subscribed_at,confirmed,unsubscribed_at')
      .is('unsubscribed_at', 'null')
      .order('subscribed_at', { ascending: false })
      .execute();

    return res.render('admin/subscribers', {
      title: 'Subscribers — Admin',
      page: 'admin',
      layout: 'layouts/admin',
      subscribers: data || [],
      error: error ? error.message : null,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/memos', async (req, res, next) => {
  try {
    const { data } = await supabase
      .from('fp_memos')
      .select('*')
      .order('issue_no', { ascending: false })
      .execute();

    return res.render('admin/memos-list', {
      title: 'Memos — Admin',
      page: 'admin',
      layout: 'layouts/admin',
      memos: data || [],
    });
  } catch (err) {
    next(err);
  }
});

router.get('/memos/compose', (req, res) => {
  res.render('admin/memos-compose', {
    title: 'Compose Memo — Admin',
    page: 'admin',
    layout: 'layouts/admin',
    errors: {},
    values: {},
    preview: null,
    sent: false,
    spooled: false,
  });
});

router.post('/memos', async (req, res, next) => {
  const { issue_no, subject, body_md, episode_ref, dry_run } = req.body;
  const isDryRun = dry_run === '1' || dry_run === 'on';

  const { valid, errors } = validateMemoCompose({ issue_no, subject, body_md, episode_ref });

  if (!valid) {
    return res.render('admin/memos-compose', {
      title: 'Compose Memo — Admin',
      page: 'admin',
      layout: 'layouts/admin',
      errors,
      values: req.body,
      preview: null,
      sent: false,
      spooled: false,
    });
  }

  const body_html = marked.parse(body_md);

  if (isDryRun) {
    return res.render('admin/memos-compose', {
      title: 'Compose Memo — Preview',
      page: 'admin',
      layout: 'layouts/admin',
      errors: {},
      values: req.body,
      preview: { subject, body_html },
      sent: false,
      spooled: false,
    });
  }

  try {
    // Insert memo record
    const { error: insertErr } = await supabase
      .from('fp_memos')
      .insert({
        issue_no: parseInt(issue_no, 10),
        subject: subject.trim(),
        body_md: body_md.trim(),
        episode_ref: episode_ref ? parseInt(episode_ref, 10) : null,
        sent_date: new Date().toISOString().split('T')[0],
      })
      .execute();

    // Get all active subscribers
    const { data: subscribers } = await supabase
      .from('fp_newsletter_members')
      .select('email')
      .is('unsubscribed_at', 'null')
      .execute();

    let spooled = false;
    let resendError = null;

    if (Array.isArray(subscribers) && subscribers.length > 0) {
      const emails = subscribers.map(s => s.email);
      try {
        await sendEmail({
          to: emails,
          subject: `[The Fine Print] Issue ${issue_no}: ${subject}`,
          html: body_html,
          text: body_md,
        });
      } catch (err) {
        spooled = true;
        resendError = err.message;
      }
    }

    return res.render('admin/memos-compose', {
      title: 'Memo Sent — Admin',
      page: 'admin',
      layout: 'layouts/admin',
      errors: {},
      values: {},
      preview: null,
      sent: !spooled,
      spooled,
      resendError,
      insertError: insertErr ? insertErr.message : null,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/episodes/:number/publish', async (req, res, next) => {
  const number = parseInt(req.params.number, 10);

  try {
    const { data: ep } = await supabase
      .from('fp_episodes')
      .select('number,published')
      .eq('number', number)
      .single()
      .execute();

    if (!ep) return res.status(404).json({ error: 'Episode not found.' });

    await supabase
      .from('fp_episodes')
      .update({ published: !ep.published })
      .eq('number', number)
      .execute();

    return res.redirect('/admin/orders');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
