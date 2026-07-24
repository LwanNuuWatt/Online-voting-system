-- Enable uuid-ossp extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Organizations / Teams
CREATE TABLE organizations (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  slug            TEXT UNIQUE,
  logo_url        TEXT,
  created_by      UUID REFERENCES auth.users,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Events
CREATE TABLE events (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id          UUID REFERENCES organizations,
  name            TEXT NOT NULL,
  slug            TEXT UNIQUE,
  description     TEXT,
  banner_url      TEXT,
  event_date      TIMESTAMPTZ,
  voting_status   TEXT DEFAULT 'draft',
    -- draft | ready | live | closed | revealed
  settings        JSONB DEFAULT '{}',
    -- { votes_per_category: 1, show_vote_count: false, ... }
  results_public  BOOLEAN DEFAULT FALSE,
  created_by      UUID REFERENCES auth.users,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Categories within an Event
CREATE TABLE categories (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id        UUID REFERENCES events ON DELETE CASCADE,
  name            TEXT NOT NULL,          -- e.g., "King", "Queen"
  display_order   INT,
  votes_allowed   INT DEFAULT 1,         -- votes per voter in this category
  titles          JSONB DEFAULT '[]',
    -- [{"rank":1,"title":"Winner"}, {"rank":2,"title":"1st Runner Up"}]
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Candidates
CREATE TABLE candidates (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id        UUID REFERENCES events ON DELETE CASCADE,
  category_id     UUID REFERENCES categories ON DELETE CASCADE,
  name            TEXT NOT NULL,
  candidate_number TEXT,                  -- Waist Number / Display number
  photo_url       TEXT,
  bio             TEXT,
  display_order   INT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Voting Codes (One-Time Use)
CREATE TABLE voting_codes (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id        UUID REFERENCES events ON DELETE CASCADE,
  code            TEXT NOT NULL,          -- e.g., "A3K9M2"
  code_hash       TEXT NOT NULL,          -- bcrypt hash for security
  status          TEXT DEFAULT 'active',  -- active | used | expired
  used_at         TIMESTAMPTZ,
  voter_fingerprint TEXT,                 -- browser fingerprint (optional)
  ip_address      INET,
  batch_id        TEXT,                   -- for grouping generated batches
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, code)
);

-- Votes
CREATE TABLE votes (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id        UUID REFERENCES events ON DELETE CASCADE,
  category_id     UUID REFERENCES categories ON DELETE CASCADE,
  candidate_id    UUID REFERENCES candidates ON DELETE CASCADE,
  voting_code_id  UUID REFERENCES voting_codes,
  submitted_at    TIMESTAMPTZ DEFAULT NOW(),
  ip_address      INET,
  user_agent      TEXT,
  integrity_hash  TEXT                    -- SHA-256 hash for tamper detection
);

-- AI Fraud Alerts
CREATE TABLE fraud_alerts (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id        UUID REFERENCES events ON DELETE CASCADE,
  alert_type      TEXT,                   -- burst_voting | geo_anomaly | pattern
  severity        TEXT,                   -- low | medium | high
  description     TEXT,
  metadata        JSONB,
  is_dismissed    BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- AI Chat History
CREATE TABLE ai_conversations (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id        UUID REFERENCES events,
  user_id         UUID REFERENCES auth.users,
  role            TEXT,                   -- user | assistant | system
  content         TEXT,
  metadata        JSONB,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Event Analytics (Materialized / Cached)
CREATE TABLE event_analytics (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id        UUID REFERENCES events ON DELETE CASCADE,
  total_codes     INT DEFAULT 0,
  total_votes     INT DEFAULT 0,
  turnout_pct     DECIMAL(5,2),
  peak_vote_time  TIMESTAMPTZ,
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for Performance
CREATE INDEX idx_votes_event ON votes(event_id);
CREATE INDEX idx_votes_category ON votes(category_id);
CREATE INDEX idx_votes_candidate ON votes(candidate_id);
CREATE INDEX idx_voting_codes_event ON voting_codes(event_id);
CREATE INDEX idx_voting_codes_code ON voting_codes(event_id, code);
CREATE INDEX idx_voting_codes_hash ON voting_codes(code_hash);
CREATE INDEX idx_candidates_category ON candidates(category_id);
CREATE INDEX idx_events_slug ON events(slug);
CREATE INDEX idx_events_status ON events(voting_status);

-- Row Level Security (RLS) Enablement
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE voting_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE fraud_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Organizers can only see their own events
CREATE POLICY "organizer_events" ON events
  FOR ALL USING (created_by = auth.uid());

-- Votes are insert-only, no updates/deletes
CREATE POLICY "votes_insert_only" ON votes
  FOR INSERT WITH CHECK (true);

-- No one can UPDATE or DELETE votes (immutable)
CREATE POLICY "votes_immutable" ON votes
  FOR UPDATE USING (false);
CREATE POLICY "votes_no_delete" ON votes
  FOR DELETE USING (false);

-- Voting codes: only the event owner can view
CREATE POLICY "codes_owner_only" ON voting_codes
  FOR SELECT USING (
    event_id IN (SELECT id FROM events WHERE created_by = auth.uid())
  );
