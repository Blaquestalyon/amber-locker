'use strict';

const { supabase } = require('../lib/supabase');

async function listItems(req, res) {
  const { category } = req.query;

  try {
    let query = supabase
      .from('fp_merch_items')
      .select('slug,name,category,price_display,description,image_path,stock_note')
      .eq('active', 'true')
      .order('name', { ascending: true });

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query.execute();

    if (error) return res.status(500).json({ error: 'Unable to retrieve shop items.' });
    return res.json(data || []);
  } catch (err) {
    if (err.message === 'DB_DOWN') return res.status(500).json({ error: 'Service temporarily unavailable.' });
    console.error('[api/shop/items]', err);
    return res.status(500).json({ error: 'Unable to retrieve shop items.' });
  }
}

async function getItem(req, res) {
  const { slug } = req.params;

  try {
    const { data, error } = await supabase
      .from('fp_merch_items')
      .select('*')
      .eq('slug', slug)
      .eq('active', 'true')
      .single()
      .execute();

    if (error || !data) {
      return res.status(404).json({ error: 'Item not found.' });
    }
    return res.json(data);
  } catch (err) {
    if (err.message === 'DB_DOWN') return res.status(500).json({ error: 'Service temporarily unavailable.' });
    console.error('[api/shop/items/:slug]', err);
    return res.status(500).json({ error: 'Unable to retrieve item.' });
  }
}

module.exports = { listItems, getItem };
