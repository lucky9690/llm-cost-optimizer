-- Run once in the Supabase SQL editor.
-- Public report data (no email, no company) lives in `reports`.
-- Private lead data lives in `leads`. Row Level Security is ON with NO policies,
-- so only the server (service role key) can read or write. The browser never talks to the database.

create table if not exists reports (
  id text primary key,
  created_at timestamptz not null default now(),
  payload jsonb not null
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  company text,
  role text,
  spend_band text,
  interest text not null default 'report',
  wants_call boolean not null default false,
  report_id text references reports(id)
);

alter table reports enable row level security;
alter table leads enable row level security;
