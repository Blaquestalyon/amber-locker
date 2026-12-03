'use strict';

const { supabase } = require('../lib/supabase');

async function archive(req, res, next) {
  const sortOrder = req.query.sort === 'oldest' ? 'oldest' : 'newest';
  const ascending = sortOrder === 'oldest';

  try {
    const { data, error } = await supabase
      .from('fp_episodes')
      .select('number,slug,title,hook_line,pub_date,timeline_label,image_panels')
      .eq('published', 'true')
      .order('number', { ascending })
      .execute();

    if (error) {
      return res.render('comics', { title: 'Archive — The Fine Print', page: 'comics', episodes: [], sortOrder, error: true });
    }

    return res.render('comics', {
      title: 'Archive — The Fine Print',
      page: 'comics',
      episodes: data || [],
      sortOrder,
    });
  } catch (err) {
    if (err.message === 'DB_DOWN') {
      return res.render('comics', { title: 'Archive — The Fine Print', page: 'comics', episodes: [], sortOrder, error: true });
    }
    next(err);
  }
}

async function reader(req, res, next) {
  const { slug } = req.params;

  try {
    const { data: ep, error } = await supabase
      .from('fp_episodes')
      .select('*')
      .eq('slug', slug)
      .eq('published', 'true')
      .single()
      .execute();

    if (error || !ep) {
      return res.status(404).render('404', {
        title: '404 — The Fine Print',
        page: 'comics',
        episodeNotFound: true,
        message: 'RETURN TO SENDER — no such episode on file.',
      });
    }

    const [prevResult, nextResult] = await Promise.all([
      supabase.from('fp_episodes').select('number,slug,title').eq('published', 'true').filter('number', 'lt', ep.number).order('number', { ascending: false }).limit(1).execute(),
      supabase.from('fp_episodes').select('number,slug,title').eq('published', 'true').filter('number', 'gt', ep.number).order('number', { ascending: true }).limit(1).execute(),
    ]);

    const prevEpisode = Array.isArray(prevResult.data) && prevResult.data.length ? prevResult.data[0] : null;
    const nextEpisode = Array.isArray(nextResult.data) && nextResult.data.length ? nextResult.data[0] : null;

    return res.render('comic-reader', {
      title: `${ep.title} — The Fine Print`,
      page: 'comics',
      episode: ep,
      prevEpisode,
      nextEpisode,
    });
  } catch (err) {
    if (err.message === 'DB_DOWN') {
      return res.status(503).render('404', { title: 'Unavailable — The Fine Print', page: 'comics', message: 'Service temporarily unavailable.' });
    }
    next(err);
  }
}

module.exports = { archive, reader };
