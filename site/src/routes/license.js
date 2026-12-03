'use strict';

const { supabase } = require('../lib/supabase');

async function licensePage(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('fp_episodes')
      .select('number,slug,title,image_panels,pub_date')
      .eq('published', 'true')
      .order('number', { ascending: true })
      .execute();

    if (error) {
      return res.render('license', { title: 'License — The Fine Print', page: 'license', episodes: [] });
    }

    return res.render('license', {
      title: 'License — The Fine Print',
      page: 'license',
      episodes: data || [],
    });
  } catch (err) {
    if (err.message === 'DB_DOWN') {
      return res.render('license', { title: 'License — The Fine Print', page: 'license', episodes: [] });
    }
    next(err);
  }
}

module.exports = { licensePage };
