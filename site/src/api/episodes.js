'use strict';

const { supabase } = require('../lib/supabase');

async function listEpisodes(req, res) {
  try {
    const { data, error } = await supabase
      .from('fp_episodes')
      .select('number,slug,title,hook_line,pub_date,timeline_label,synopsis,image_panels')
      .eq('published', 'true')
      .order('number', { ascending: true })
      .execute();

    if (error) return res.status(500).json({ error: 'Unable to retrieve episodes.' });
    return res.json(data || []);
  } catch (err) {
    if (err.message === 'DB_DOWN') return res.status(500).json({ error: 'Service temporarily unavailable.' });
    console.error('[api/episodes]', err);
    return res.status(500).json({ error: 'Unable to retrieve episodes.' });
  }
}

async function getEpisode(req, res) {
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
      return res.status(404).json({ error: 'RETURN TO SENDER — no such episode on file.' });
    }

    // Fetch prev/next
    const { data: prevArr } = await supabase
      .from('fp_episodes')
      .select('number,slug,title')
      .eq('published', 'true')
      .filter('number', 'lt', ep.number)
      .order('number', { ascending: false })
      .limit(1)
      .execute();

    const { data: nextArr } = await supabase
      .from('fp_episodes')
      .select('number,slug,title')
      .eq('published', 'true')
      .filter('number', 'gt', ep.number)
      .order('number', { ascending: true })
      .limit(1)
      .execute();

    const prev = Array.isArray(prevArr) && prevArr.length ? prevArr[0] : null;
    const next = Array.isArray(nextArr) && nextArr.length ? nextArr[0] : null;

    return res.json({ ...ep, prev, next });
  } catch (err) {
    if (err.message === 'DB_DOWN') return res.status(500).json({ error: 'Service temporarily unavailable.' });
    console.error('[api/episodes/:slug]', err);
    return res.status(500).json({ error: 'Unable to retrieve episode.' });
  }
}

module.exports = { listEpisodes, getEpisode };
