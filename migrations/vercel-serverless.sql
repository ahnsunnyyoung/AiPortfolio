CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash text PRIMARY KEY,
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS admin_sessions_expires_at_idx ON admin_sessions (expires_at);

CREATE TABLE IF NOT EXISTS rate_limits (
  scope text NOT NULL,
  key text NOT NULL,
  count integer NOT NULL,
  reset_at timestamptz NOT NULL,
  PRIMARY KEY (scope, key)
);

CREATE INDEX IF NOT EXISTS rate_limits_reset_at_idx ON rate_limits (reset_at);

CREATE TABLE IF NOT EXISTS colleague_feedback (
  id serial PRIMARY KEY,
  relationship text NOT NULL,
  context text,
  theme text NOT NULL,
  content text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  timestamp timestamp NOT NULL DEFAULT now()
);

ALTER TABLE introduction ADD COLUMN IF NOT EXISTS company text;
ALTER TABLE introduction ADD COLUMN IF NOT EXISTS company_website text;
