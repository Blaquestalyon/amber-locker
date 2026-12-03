'use strict';

const { supabase } = require('../lib/supabase');
const { marked } = require('marked');

async function memoPage(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('fp_memos')
      .select('issue_no,sent_date,subject,body_md,episode_ref')
      .order('issue_no', { ascending: false })
      .execute();

    const memos = (data || []).map(m => ({
      ...m,
      body_html: m.body_md ? marked.parse(m.body_md) : '',
    }));

    return res.render('memo', {
      title: 'Memo — The Fine Print',
      page: 'memo',
      memos: error ? [] : memos,
    });
  } catch (err) {
    if (err.message === 'DB_DOWN') {
      return res.render('memo', { title: 'Memo — The Fine Print', page: 'memo', memos: [] });
    }
    next(err);
  }
}

module.exports = { memoPage };
