'use strict';

const { supabase } = require('../lib/supabase');

async function catalog(req, res, next) {
  const { category } = req.query;

  try {
    let query = supabase
      .from('fp_merch_items')
      .select('slug,name,category,price_display,image_path,stock_note')
      .eq('active', 'true')
      .order('name', { ascending: true });

    if (category) query = query.eq('category', category);

    const { data, error } = await query.execute();

    if (error) {
      return res.render('shop', { title: 'The Gift Shop — The Fine Print', page: 'shop', items: [], category: category || null });
    }

    return res.render('shop', {
      title: 'The Gift Shop — The Fine Print',
      page: 'shop',
      items: data || [],
      category: category || null,
    });
  } catch (err) {
    if (err.message === 'DB_DOWN') {
      return res.render('shop', { title: 'The Gift Shop — The Fine Print', page: 'shop', items: [], category: null });
    }
    next(err);
  }
}

async function item(req, res, next) {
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
      return res.status(404).render('404', { title: '404 — The Fine Print', page: 'shop', message: 'This page was lost in transit. Department of Lost Pages notified.' });
    }

    return res.render('shop-item', {
      title: `${data.name} — Shop`,
      page: 'shop',
      item: data,
    });
  } catch (err) {
    if (err.message === 'DB_DOWN') {
      return res.status(503).render('404', { title: 'Unavailable — The Fine Print', page: 'shop', message: 'Service temporarily unavailable.' });
    }
    next(err);
  }
}

module.exports = { catalog, item };
