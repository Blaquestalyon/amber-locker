-- The Fine Print — Database Schema
-- fp_ namespace only; NEVER alters existing Dots tables (caption_votes, captions, doodles, inquiries, subscribers)
-- Apply via Supabase SQL editor or psql

-- Enable uuid extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- fp_episodes
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fp_episodes (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number        int  UNIQUE NOT NULL CHECK (number >= 1),
  slug          text UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9-]{3,60}$'),
  title         text NOT NULL CHECK (char_length(title) <= 120),
  subtitle      text,
  pub_date      date,
  timeline_label text CHECK (char_length(timeline_label) <= 60),
  synopsis      text CHECK (char_length(synopsis) <= 600),
  hook_line     text CHECK (char_length(hook_line) <= 140),
  image_panels  text[] CHECK (array_length(image_panels, 1) <= 6),
  published     bool NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS fp_episodes_number_idx ON fp_episodes (number);
CREATE INDEX IF NOT EXISTS fp_episodes_published_idx ON fp_episodes (published);

-- RLS
ALTER TABLE fp_episodes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS fp_episodes_anon_select ON fp_episodes;
CREATE POLICY fp_episodes_anon_select ON fp_episodes
  FOR SELECT TO anon
  USING (published = true);

-- ---------------------------------------------------------------------------
-- fp_merch_items
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fp_merch_items (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          text UNIQUE NOT NULL,
  name          text NOT NULL CHECK (char_length(name) <= 80),
  category      text NOT NULL CHECK (category IN ('prints', 'desk', 'wearables', 'paper')),
  price_display text NOT NULL CHECK (char_length(price_display) <= 24),
  description   text CHECK (char_length(description) <= 400),
  image_path    text,
  active        bool NOT NULL DEFAULT true,
  stock_note    text CHECK (char_length(stock_note) <= 120),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS fp_merch_items_active_idx ON fp_merch_items (active);
CREATE INDEX IF NOT EXISTS fp_merch_items_category_idx ON fp_merch_items (category);

-- RLS
ALTER TABLE fp_merch_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS fp_merch_items_anon_select ON fp_merch_items;
CREATE POLICY fp_merch_items_anon_select ON fp_merch_items
  FOR SELECT TO anon
  USING (active = true);

-- ---------------------------------------------------------------------------
-- fp_order_intents
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fp_order_intents (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_slugs       text[] NOT NULL CHECK (array_length(item_slugs, 1) >= 1),
  requester_name   text NOT NULL CHECK (char_length(requester_name) <= 80),
  requester_email  text NOT NULL CHECK (requester_email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  notes            text CHECK (char_length(notes) <= 500),
  status           text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'invoiced', 'fulfilled', 'cancelled')),
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS fp_order_intents_status_created_idx ON fp_order_intents (status, created_at);

-- RLS: anon can INSERT, but cannot SELECT (customer data private)
ALTER TABLE fp_order_intents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS fp_order_intents_anon_insert ON fp_order_intents;
CREATE POLICY fp_order_intents_anon_insert ON fp_order_intents
  FOR INSERT TO anon
  WITH CHECK (true);

-- NO anon SELECT policy — founder views via admin route with service-role key

-- ---------------------------------------------------------------------------
-- fp_newsletter_members
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fp_newsletter_members (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email             text UNIQUE NOT NULL,
  subscribed_at     timestamptz NOT NULL DEFAULT now(),
  confirmed         bool NOT NULL DEFAULT true,
  unsubscribe_token uuid UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  unsubscribed_at   timestamptz
);

CREATE INDEX IF NOT EXISTS fp_newsletter_members_email_idx ON fp_newsletter_members (email);
CREATE INDEX IF NOT EXISTS fp_newsletter_members_token_idx ON fp_newsletter_members (unsubscribe_token);

-- RLS
ALTER TABLE fp_newsletter_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS fp_newsletter_members_anon_insert ON fp_newsletter_members;
CREATE POLICY fp_newsletter_members_anon_insert ON fp_newsletter_members
  FOR INSERT TO anon
  WITH CHECK (confirmed = true);

-- Token-scoped update only: anon may update unsubscribed_at via their own token (enforced server-side with service-role)
-- No wildcard anon UPDATE policy — server uses service-role for unsubscribe

-- ---------------------------------------------------------------------------
-- fp_license_downloads
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fp_license_downloads (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_number   int REFERENCES fp_episodes(number),
  downloader_email text,
  downloaded_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS fp_license_downloads_ep_idx ON fp_license_downloads (episode_number);

-- Written only via server service-role; no anon direct access
ALTER TABLE fp_license_downloads ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- fp_memos
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fp_memos (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_no    int UNIQUE NOT NULL,
  sent_date   date NOT NULL DEFAULT CURRENT_DATE,
  subject     text NOT NULL CHECK (char_length(subject) <= 200),
  body_md     text,
  episode_ref int REFERENCES fp_episodes(number)
);

CREATE INDEX IF NOT EXISTS fp_memos_issue_no_idx ON fp_memos (issue_no);

-- RLS: anon SELECT allowed on memos
ALTER TABLE fp_memos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS fp_memos_anon_select ON fp_memos;
CREATE POLICY fp_memos_anon_select ON fp_memos
  FOR SELECT TO anon
  USING (true);
