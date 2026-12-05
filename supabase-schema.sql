-- G-TELP 65+ Studio — Supabase Hybrid Sync Schema
-- Supabase Dashboard > SQL Editor에 그대로 붙여넣어 실행하세요.

create table if not exists public.gtelp_user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.gtelp_user_state enable row level security;

create policy "Users can view their own gtelp state"
  on public.gtelp_user_state
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own gtelp state"
  on public.gtelp_user_state
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own gtelp state"
  on public.gtelp_user_state
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
