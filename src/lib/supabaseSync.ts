import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { AppState, SupabaseSettings } from '../types';

export const SUPABASE_SCHEMA_SQL = `-- G-TELP 65+ Studio — Supabase Hybrid Sync Schema
-- Supabase Dashboard > SQL Editor에 붙여넣어 실행하세요.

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
  with check (auth.uid() = user_id);`;

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

export function getSupabaseClient(
  settings: SupabaseSettings
): SupabaseClient | null {
  const url = settings.url.trim();
  const anonKey = settings.anonKey.trim();
  if (!settings.enabled || !url || !anonKey) return null;
  const sig = `${url}|${anonKey}`;
  if (cachedClient && cachedKey === sig) return cachedClient;
  cachedClient = createClient(url, anonKey);
  cachedKey = sig;
  return cachedClient;
}

export async function getCurrentSupabaseUser(
  settings: SupabaseSettings
): Promise<User | null> {
  const client = getSupabaseClient(settings);
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session?.user ?? null;
}

export async function signInSupabase(
  settings: SupabaseSettings,
  email: string,
  password: string
): Promise<User> {
  const client = getSupabaseClient(settings);
  if (!client) throw new Error('Supabase URL과 Anon Key를 먼저 저장해 주세요.');
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (error || !data.user) {
    throw new Error(error?.message || '이메일 로그인에 실패했습니다.');
  }
  return data.user;
}

export async function signUpSupabase(
  settings: SupabaseSettings,
  email: string,
  password: string
): Promise<string> {
  const client = getSupabaseClient(settings);
  if (!client) throw new Error('Supabase URL과 Anon Key를 먼저 저장해 주세요.');
  const { data, error } = await client.auth.signUp({ email, password });
  if (error) {
    throw new Error(error.message);
  }
  if (data.session) {
    return '회원가입 및 자동 로그인 완료!';
  }
  return '가입 확인 메일을 발송했습니다. 이메일 인증 후 로그인해 주세요.';
}

export async function signOutSupabase(settings: SupabaseSettings): Promise<void> {
  const client = getSupabaseClient(settings);
  if (!client) return;
  await client.auth.signOut();
}

export async function pushStateToCloud(
  settings: SupabaseSettings,
  userId: string,
  state: AppState
): Promise<void> {
  const client = getSupabaseClient(settings);
  if (!client) throw new Error('Supabase가 비활성화되어 있습니다.');

  // Strip local BYOK API keys before pushing to cloud for security
  const cloudPayload: AppState = {
    ...state,
    updatedAt: new Date().toISOString(),
    aiSettings: {
      ...state.aiSettings,
      geminiApiKey: '',
      openaiApiKey: '',
    },
  };

  const { error } = await client.from('gtelp_user_state').upsert({
    user_id: userId,
    payload: cloudPayload,
    updated_at: cloudPayload.updatedAt,
  });

  if (error) {
    throw new Error(`클라우드 업로드 실패: ${error.message}`);
  }
}

export async function pullStateFromCloud(
  settings: SupabaseSettings,
  userId: string,
  currentState: AppState
): Promise<AppState | null> {
  const client = getSupabaseClient(settings);
  if (!client) throw new Error('Supabase가 비활성화되어 있습니다.');

  const { data, error } = await client
    .from('gtelp_user_state')
    .select('payload, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(`클라우드 불러오기 실패: ${error.message}`);
  }
  if (!data || !data.payload) return null;

  const remote = data.payload as Partial<AppState>;
  return {
    ...currentState,
    ...remote,
    updatedAt: data.updated_at || new Date().toISOString(),
    // Preserve local API keys & Supabase settings
    aiSettings: {
      ...currentState.aiSettings,
      ...(remote.aiSettings ?? {}),
      geminiApiKey: currentState.aiSettings.geminiApiKey,
      openaiApiKey: currentState.aiSettings.openaiApiKey,
    },
    supabaseSettings: currentState.supabaseSettings,
  };
}
