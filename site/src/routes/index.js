'use strict';

const { supabase } = require('../lib/supabase');

async function home(req, res, next) {
  try {
    const [epsResult, merchResult] = await Promise.all([
      supabase.from('fp_episodes').select('number,slug,title,hook_line,pub_date,timeline_label,image_panels').eq('published', 'true').order('number', { ascending: false }).execute(),
      supabase.from('fp_merch_items').select('slug,name,category,price_display,image_path').eq('active', 'true').limit(5).execute(),
    ]);

    const episodes = epsResult.data || [];
    const latestEpisode = episodes[0] || null;
    const featuredMerch = merchResult.data || [];

    return res.render('home', {
      title: 'The Fine Print',
      page: 'home',
      latestEpisode,
      featuredMerch,
      episodes,
    });
  } catch (err) {
    if (err.message === 'DB_DOWN') {
      return res.render('home', {
        title: 'The Fine Print',
        page: 'home',
        latestEpisode: null,
        featuredMerch: [],
        episodes: [],
      });
    }
    next(err);
  }
}

module.exports = { home };
