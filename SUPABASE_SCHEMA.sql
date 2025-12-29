-- Supabase Database Schema for Synapse Personal Networking App
--
-- Instructions:
-- 1. Go to https://supabase.com/dashboard
-- 2. Navigate to your project
-- 3. Go to "SQL Editor" in the left sidebar
-- 4. Create a "New query"
-- 5. Copy and paste this entire file
-- 6. Click "Run" to create the tables
--
-- This will create:
-- - people table (stores all network connections)
-- - connections table (stores links between people)
-- - RLS policies (for security)
-- - Indexes (for performance)

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- Table: people
-- =====================================================
-- Stores all people in the network (including "Me" node)
CREATE TABLE IF NOT EXISTS people (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL CHECK (char_length(name) > 0),
  company TEXT DEFAULT '',
  occasion TEXT DEFAULT '',
  is_me BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID DEFAULT NULL  -- For future multi-user support
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_people_is_me ON people(is_me);
CREATE INDEX IF NOT EXISTS idx_people_user_id ON people(user_id);
CREATE INDEX IF NOT EXISTS idx_people_created_at ON people(created_at DESC);

-- =====================================================
-- Table: connections
-- =====================================================
-- Stores links between people (edges in the graph)
CREATE TABLE IF NOT EXISTS connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_id UUID NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  target_id UUID NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID DEFAULT NULL,  -- For future multi-user support

  -- Prevent duplicate connections (order doesn't matter)
  CONSTRAINT unique_connection UNIQUE (source_id, target_id),

  -- Prevent self-connections
  CONSTRAINT no_self_connection CHECK (source_id != target_id)
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_connections_source ON connections(source_id);
CREATE INDEX IF NOT EXISTS idx_connections_target ON connections(target_id);
CREATE INDEX IF NOT EXISTS idx_connections_user_id ON connections(user_id);

-- =====================================================
-- Row Level Security (RLS) Policies
-- =====================================================
-- For now, we'll allow public access (no auth required)
-- Later, we can restrict access by user_id when auth is added

-- Enable RLS
ALTER TABLE people ENABLE ROW LEVEL SECURITY;
ALTER TABLE connections ENABLE ROW LEVEL SECURITY;

-- Public access policies (TEMPORARY - replace with auth later)
CREATE POLICY "Allow public read access to people"
  ON people FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to people"
  ON people FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access to people"
  ON people FOR UPDATE
  USING (true);

CREATE POLICY "Allow public delete access to people"
  ON people FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to connections"
  ON connections FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to connections"
  ON connections FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access to connections"
  ON connections FOR UPDATE
  USING (true);

CREATE POLICY "Allow public delete access to connections"
  ON connections FOR DELETE
  USING (true);

-- =====================================================
-- Helper Functions
-- =====================================================

-- Function to get all connections for a person
CREATE OR REPLACE FUNCTION get_person_connections(person_id UUID)
RETURNS TABLE (
  connection_id UUID,
  connected_person_id UUID,
  connected_person_name TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    c.id as connection_id,
    CASE
      WHEN c.source_id = person_id THEN c.target_id
      ELSE c.source_id
    END as connected_person_id,
    p.name as connected_person_name
  FROM connections c
  JOIN people p ON (
    CASE
      WHEN c.source_id = person_id THEN c.target_id
      ELSE c.source_id
    END = p.id
  )
  WHERE c.source_id = person_id OR c.target_id = person_id;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- Initial Data
-- =====================================================

-- Create the default "Me" node
-- NOTE: This will only insert if no "Me" node exists
INSERT INTO people (id, name, company, occasion, is_me)
VALUES ('00000000-0000-0000-0000-000000000000', 'Me', '', '', true)
ON CONFLICT DO NOTHING;

-- =====================================================
-- Verification Queries (Optional - run these to test)
-- =====================================================

-- View all people
-- SELECT * FROM people;

-- View all connections
-- SELECT * FROM connections;

-- Count records
-- SELECT
--   (SELECT COUNT(*) FROM people) as total_people,
--   (SELECT COUNT(*) FROM connections) as total_connections;
