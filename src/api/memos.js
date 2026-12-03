'use strict';

const { supabase } = require('../lib/supabase');
const { marked } = require('marked');

async function listMemos(req, res) {
  try {
    const { data, error } = await supabase
      .from('fp_memos')
      .select('issue_no,sent_date,subject,episode_ref')
      .order('issue_no', { ascending: false })
      .execute();

    if (error) return res.status(500).json({ error: 'Unable to retrieve memos.' });
    return res.json(data || []);
  } catch (err) {
    if (err.message === 'DB_DOWN') return res.status(500).json({ error: 'Service temporarily unavailable.' });
    console.error('[api/memos]', err);
    return res.status(500).json({ error: 'Unable to retrieve memos.' });
  }
}

async function getMemo(req, res) {
  const issue = parseInt(req.params.issue, 10);

  if (isNaN(issue)) {
    return res.status(400).json({ error: 'Invalid issue number.' });
  }

  try {
    const { data, error } = await supabase
      .from('fp_memos')
      .select('*')
      .eq('issue_no', issue)
      .single()
      .execute();

    if (error || !data) {
      return res.status(404).json({ error: 'Memo not found.' });
    }

    const body_html = data.body_md ? marked.parse(data.body_md) : '';
    return res.json({ ...data, body_html });
  } catch (err) {
    if (err.message === 'DB_DOWN') return res.status(500).json({ error: 'Service temporarily unavailable.' });
    console.error('[api/memos/:issue]', err);
    return res.status(500).json({ error: 'Unable to retrieve memo.' });
  }
}

module.exports = { listMemos, getMemo };
