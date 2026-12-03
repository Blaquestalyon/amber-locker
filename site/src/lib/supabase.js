'use strict';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function dbDownCheck() {
  if (process.env.FP_DB_DOWN === '1') {
    throw new Error('DB_DOWN');
  }
}

class QueryBuilder {
  constructor(table) {
    this._table = table;
    this._select = '*';
    this._filters = [];
    this._order = null;
    this._limitVal = null;
    this._single = false;
    this._method = 'GET';
    this._body = null;
    this._prefer = null;
  }

  select(cols) {
    this._select = cols || '*';
    return this;
  }

  eq(col, val) {
    this._filters.push(`${col}=eq.${encodeURIComponent(val)}`);
    return this;
  }

  neq(col, val) {
    this._filters.push(`${col}=neq.${encodeURIComponent(val)}`);
    return this;
  }

  is(col, val) {
    this._filters.push(`${col}=is.${val}`);
    return this;
  }

  filter(col, op, val) {
    this._filters.push(`${col}=${op}.${encodeURIComponent(val)}`);
    return this;
  }

  order(col, { ascending = true } = {}) {
    this._order = `${col}.${ascending ? 'asc' : 'desc'}`;
    return this;
  }

  limit(n) {
    this._limitVal = n;
    return this;
  }

  single() {
    this._single = true;
    return this;
  }

  insert(data) {
    this._method = 'POST';
    this._body = JSON.stringify(data);
    this._prefer = 'return=representation';
    return this;
  }

  update(data) {
    this._method = 'PATCH';
    this._body = JSON.stringify(data);
    this._prefer = 'return=representation';
    return this;
  }

  upsert(data, { onConflict } = {}) {
    this._method = 'POST';
    this._body = JSON.stringify(data);
    this._prefer = onConflict
      ? `resolution=merge-duplicates,return=representation`
      : 'resolution=merge-duplicates,return=representation';
    return this;
  }

  async execute() {
    dbDownCheck();

    if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
      return { data: null, error: { message: 'Supabase not configured' } };
    }

    const params = new URLSearchParams();
    if (this._select) params.set('select', this._select);
    this._filters.forEach(f => {
      const [col, rest] = f.split('=');
      params.set(col, rest);
    });
    if (this._order) params.set('order', this._order);
    if (this._limitVal) params.set('limit', String(this._limitVal));

    const url = `${SUPABASE_URL}/rest/v1/${this._table}?${params.toString()}`;

    const headers = {
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      'apikey': SERVICE_ROLE_KEY,
      'Content-Type': 'application/json',
    };

    if (this._prefer) headers['Prefer'] = this._prefer;
    if (this._single) headers['Accept'] = 'application/vnd.pgrst.object+json';

    try {
      const res = await fetch(url, {
        method: this._method,
        headers,
        body: this._body || undefined,
      });

      const text = await res.text();
      let parsed;
      try { parsed = JSON.parse(text); } catch { parsed = text; }

      if (!res.ok) {
        return { data: null, error: { message: parsed?.message || parsed?.details || `HTTP ${res.status}`, code: parsed?.code, status: res.status } };
      }

      return { data: parsed, error: null };
    } catch (err) {
      return { data: null, error: { message: err.message } };
    }
  }
}

const supabase = {
  from(table) {
    return new QueryBuilder(table);
  }
};

module.exports = { supabase };
