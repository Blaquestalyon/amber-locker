'use strict';

const { supabase } = require('../lib/supabase');

async function listLicenseEpisodes(req, res) {
  try {
    const { data: episodes, error } = await supabase
      .from('fp_episodes')
      .select('number,slug,title,image_panels,pub_date')
      .eq('published', 'true')
      .order('number', { ascending: true })
      .execute();

    if (error) return res.status(500).json({ error: 'Unable to retrieve episodes.' });

    // Get download counts per episode
    const { data: downloads } = await supabase
      .from('fp_license_downloads')
      .select('episode_number')
      .execute();

    const countMap = {};
    if (Array.isArray(downloads)) {
      for (const d of downloads) {
        countMap[d.episode_number] = (countMap[d.episode_number] || 0) + 1;
      }
    }

    const result = (episodes || []).map(ep => ({
      ...ep,
      download_count: countMap[ep.number] || 0,
    }));

    return res.json(result);
  } catch (err) {
    if (err.message === 'DB_DOWN') return res.status(500).json({ error: 'Service temporarily unavailable.' });
    console.error('[api/license/episodes]', err);
    return res.status(500).json({ error: 'Unable to retrieve license episodes.' });
  }
}

async function downloadEpisode(req, res) {
  const number = parseInt(req.params.number, 10);

  if (isNaN(number)) {
    return res.status(400).json({ error: 'Invalid episode number.' });
  }

  try {
    const { data: ep, error } = await supabase
      .from('fp_episodes')
      .select('number,slug,title,image_panels')
      .eq('number', number)
      .eq('published', 'true')
      .single()
      .execute();

    if (error || !ep) {
      return res.status(404).json({ error: 'Episode not found.' });
    }

    // Record download (fire-and-forget; use service-role)
    supabase
      .from('fp_license_downloads')
      .insert({ episode_number: number, downloader_email: null })
      .execute()
      .catch(e => console.error('[license download record]', e));

    // Redirect to panel 1
    const paddedNum = String(number).padStart(3, '0');
    return res.redirect(302, `/assets/panels/ep${paddedNum}-p1.jpg`);
  } catch (err) {
    if (err.message === 'DB_DOWN') return res.status(500).json({ error: 'Service temporarily unavailable.' });
    console.error('[api/license/download]', err);
    return res.status(500).json({ error: 'Unable to process download.' });
  }
}

async function creditLine(req, res) {
  const number = parseInt(req.params.number, 10);

  if (isNaN(number)) {
    return res.status(400).json({ error: 'Invalid episode number.' });
  }

  try {
    const { data: ep, error } = await supabase
      .from('fp_episodes')
      .select('number,title')
      .eq('number', number)
      .eq('published', 'true')
      .single()
      .execute();

    if (error || !ep) {
      return res.status(404).json({ error: 'Episode not found.' });
    }

    const paddedNum = String(ep.number).padStart(3, '0');
    const credit = `Art from "The Fine Print" Episode ${paddedNum}: ${ep.title} © 2026 The Fine Print. Free to share with attribution. See https://thefineprintcomic.com/license`;

    res.set('Content-Type', 'text/plain');
    return res.send(credit);
  } catch (err) {
    if (err.message === 'DB_DOWN') return res.status(500).json({ error: 'Service temporarily unavailable.' });
    console.error('[api/license/credit]', err);
    return res.status(500).json({ error: 'Unable to retrieve credit line.' });
  }
}

module.exports = { listLicenseEpisodes, downloadEpisode, creditLine };
