create table if not exists apps (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null default 'other',
  site_url text not null,
  admin_url text,
  connector_url text,
  connector_secret text,
  created_at timestamptz not null default now()
);

-- Safe to run again on an existing project: adds the permission / credential columns.
alter table apps add column if not exists app_id text unique;
alter table apps add column if not exists api_key_hash text;
alter table apps add column if not exists logo text;
alter table apps add column if not exists permissions jsonb not null default '[]'::jsonb;
alter table apps add column if not exists last_seen timestamptz;

-- No policies on purpose: only the server (service role key) can read or write.
alter table apps enable row level security;
