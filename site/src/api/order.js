'use strict';

const { supabase } = require('../lib/supabase');
const { validateOrderIntent } = require('../lib/validator');

async function orderIntent(req, res) {
  const { item_slugs, requester_name, requester_email, notes } = req.body;

  const { valid, errors } = validateOrderIntent({ item_slugs, requester_name, requester_email, notes });
  if (!valid) {
    return res.status(400).json({ error: 'Validation failed.', errors });
  }

  try {
    // Verify all item_slugs exist and are active
    for (const slug of item_slugs) {
      const { data, error } = await supabase
        .from('fp_merch_items')
        .select('slug,active')
        .eq('slug', slug)
        .single()
        .execute();

      if (error || !data) {
        return res.status(422).json({ error: "That item isn't in the catalog. Refresh and try again." });
      }
      if (!data.active) {
        return res.status(422).json({ error: "That item isn't in the catalog. Refresh and try again." });
      }
    }

    const { data: order, error: insertErr } = await supabase
      .from('fp_order_intents')
      .insert({
        item_slugs,
        requester_name: requester_name.trim(),
        requester_email: requester_email.toLowerCase().trim(),
        notes: notes || null,
        status: 'pending',
      })
      .execute();

    if (insertErr) {
      return res.status(500).json({ error: "The filing clerk dropped your order. It hasn't been charged, lost, or judged — try again." });
    }

    const orderId = Array.isArray(order) ? order[0]?.id : order?.id;
    return res.status(201).json({
      ok: true,
      orderId,
      message: 'Order received. The Department will invoice you by owl.',
      subline: 'No payment was taken online — you\'ll receive a manual invoice by email.',
    });
  } catch (err) {
    if (err.message === 'DB_DOWN') {
      return res.status(500).json({ error: "The filing clerk dropped your order. It hasn't been charged, lost, or judged — try again." });
    }
    console.error('[order-intent]', err);
    return res.status(500).json({ error: "The filing clerk dropped your order. It hasn't been charged, lost, or judged — try again." });
  }
}

module.exports = { orderIntent };
