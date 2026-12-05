import React, { useRef, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Download,
  Key,
  LogIn,
  LogOut,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { AiProvider, AiSettings, AppState, SupabaseSettings } from '../types';
import {
  SUPABASE_SCHEMA_SQL,
  pullStateFromCloud,
  pushStateToCloud,
  signInSupabase,
  signOutSupabase,
  signUpSupabase,
} from '../lib/supabaseSync';
import { exportStateJson, parseImportedState } from '../lib/storage';

interface SettingsViewProps {
  state: AppState;
  supabaseUserEmail: string | null;
  supabaseUserId: string | null;
  onUpdateAiSettings: (ai: AiSettings) => void;
  onUpdateSupabaseSettings: (sb: SupabaseSettings) => void;
  onReplaceState: (next: AppState) => void;
  onResetAllData: () => void;
  onAuthChanged: (userId: string | null, email: string | null) => void;
  onToast: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  supabaseUserEmail,
  supabaseUserId,
  onUpdateAiSettings,
  onUpdateSupabaseSettings,
  onReplaceState,
  onResetAllData,
  onAuthChanged,
  onToast,
}) => {
  const [aiDraft, setAiDraft] = useState<AiSettings>(state.aiSettings);
  const [sbDraft, setSbDraft] = useState<SupabaseSettings>(state.supabaseSettings);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveAi = () => {
    onUpdateAiSettings(aiDraft);
    onToast('AI BYOK 설정이 브라우저 로컬에 저장되었습니다.');
  };

  const handleSaveSupabase = () => {
    onUpdateSupabaseSettings(sbDraft);
    onToast('Supabase 연결 설정이 저장되었습니다.');
  };

  const handleDownloadBackup = () => {
    const json = exportStateJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gtelp-65-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('JSON 백업 파일을 다운로드했습니다 (API 키는 보안상 제외).');
  };

  const handleUploadBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const next = parseImportedState(String(reader.result || ''), state);
        onReplaceState(next);
        onToast('JSON 백업에서 학습 기록을 복원했습니다.');
      } catch (err) {
        onToast(
          err instanceof Error ? err.message : 'JSON 백업 파일 복원에 실패했습니다.'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SCHEMA_SQL);
      setCopiedSql(true);
      onToast('Supabase SQL 스키마를 클립보드에 복사했습니다.');
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      onToast('클립보드 복사에 실패했습니다. 아래 코드를 직접 복사해 주세요.');
    }
  };

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      onToast('이메일과 비밀번호를 입력해 주세요.');
      return;
    }
    setBusy(true);
    try {
      onUpdateSupabaseSettings({ ...sbDraft, enabled: true });
      const user = await signInSupabase(
        { ...sbDraft, enabled: true },
        email.trim(),
        password
      );
      onAuthChanged(user.id, user.email ?? email.trim());
      onToast('Supabase 로그인 성공! PC·모바일 동기화가 활성화되었습니다.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : '로그인 실패');
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = async () => {
    if (!email.trim() || password.length < 6) {
      onToast('이메일과 6자 이상의 비밀번호를 입력해 주세요.');
      return;
    }
    setBusy(true);
    try {
      onUpdateSupabaseSettings({ ...sbDraft, enabled: true });
      const msg = await signUpSupabase(
        { ...sbDraft, enabled: true },
        email.trim(),
        password
      );
      onToast(msg);
    } catch (err) {
      onToast(err instanceof Error ? err.message : '회원가입 실패');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOutSupabase(state.supabaseSettings);
      onAuthChanged(null, null);
      onToast('Supabase 로그아웃 완료 (로컬 모드로 전환).');
    } finally {
      setBusy(false);
    }
  };

  const handlePushCloud = async () => {
    if (!supabaseUserId) return;
    setBusy(true);
    try {
      await pushStateToCloud(state.supabaseSettings, supabaseUserId, state);
      onToast('현재 기기 학습 데이터를 클라우드에 업로드했습니다.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : '업로드 실패');
    } finally {
      setBusy(false);
    }
  };

  const handlePullCloud = async () => {
    if (!supabaseUserId) return;
    setBusy(true);
    try {
      const merged = await pullStateFromCloud(
        state.supabaseSettings,
        supabaseUserId,
        state
      );
      if (!merged) {
        onToast('클라우드에 아직 저장된 데이터가 없습니다. 먼저 업로드를 실행해 주세요.');
      } else {
        onReplaceState(merged);
        onToast('클라우드에서 최신 학습 데이터를 불러왔습니다.');
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : '불러오기 실패');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack-lg">
      {/* AI BYOK Configuration */}
      <section className="card">
        <h2 className="card-title">
          <Key size={18} color="#2563eb" /> AI 맞춤 문제 생성 (BYOK) 설정
        </h2>
        <p className="card-sub">
          API 키는 서버로 전송되지 않으며 현재 기기의 브라우저 localStorage에만 저장됩니다.
        </p>

        <div className="stack-md">
          <div className="row-wrap">
            {(['gemini', 'openai'] as AiProvider[]).map((prov) => (
              <button
                key={prov}
                type="button"
                className={`chip-toggle ${aiDraft.provider === prov ? 'active' : ''}`}
                onClick={() => setAiDraft((prev) => ({ ...prev, provider: prov }))}
              >
                {prov === 'gemini' ? 'Google Gemini' : 'OpenAI GPT'}
              </button>
            ))}
          </div>

          {aiDraft.provider === 'gemini' ? (
            <div className="grid-2">
              <div className="field">
                <label>Gemini API Key</label>
                <input
                  type="password"
                  className="input"
                  placeholder="AIza..."
                  value={aiDraft.geminiApiKey}
                  onChange={(e) =>
                    setAiDraft((prev) => ({ ...prev, geminiApiKey: e.target.value }))
                  }
                />
              </div>
              <div className="field">
                <label>Gemini 모델</label>
                <input
                  className="input"
                  value={aiDraft.geminiModel}
                  onChange={(e) =>
                    setAiDraft((prev) => ({ ...prev, geminiModel: e.target.value }))
                  }
                  placeholder="gemini-2.5-flash"
                />
              </div>
            </div>
          ) : (
            <div className="grid-2">
              <div className="field">
                <label>OpenAI API Key</label>
                <input
                  type="password"
                  className="input"
                  placeholder="sk-..."
                  value={aiDraft.openaiApiKey}
                  onChange={(e) =>
                    setAiDraft((prev) => ({ ...prev, openaiApiKey: e.target.value }))
                  }
                />
              </div>
              <div className="field">
                <label>OpenAI 모델</label>
                <input
                  className="input"
                  value={aiDraft.openaiModel}
                  onChange={(e) =>
                    setAiDraft((prev) => ({ ...prev, openaiModel: e.target.value }))
                  }
                  placeholder="gpt-4o-mini"
                />
              </div>
            </div>
          )}

          <div>
            <button className="btn btn-primary" onClick={handleSaveAi}>
              AI 설정 저장
            </button>
          </div>
        </div>
      </section>

      {/* Local JSON Backup & Restore */}
      <section className="card">
        <h2 className="card-title">
          <Download size={18} color="#2563eb" /> 로컬 데이터 백업 &amp; 복원 (JSON)
        </h2>
        <p className="card-sub">
          Supabase를 연결하지 않아도 모든 성적·오답노트·AI 세트는 localStorage에 자동 저장되며,
          JSON 파일로 PC↔모바일 간 손쉽게 백업/복원할 수 있습니다.
        </p>

        <div className="row-wrap">
          <button className="btn btn-secondary" onClick={handleDownloadBackup}>
            <Download size={15} /> JSON 백업 내보내기
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} /> JSON 백업 불러오기
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleUploadBackup}
          />
          <button
            className="btn btn-danger"
            onClick={() => {
              if (
                window.confirm(
                  '저장된 응시 기록, 오답노트, AI 세트를 모두 초기화할까요?'
                )
              ) {
                onResetAllData();
              }
            }}
          >
            <Trash2 size={15} /> 전체 학습 기록 초기화
          </button>
        </div>
      </section>

      {/* Supabase Hybrid Sync */}
      <section className="card">
        <div className="row-between">
          <div>
            <h2 className="card-title">
              <Cloud size={18} color="#059669" /> Supabase 하이브리드 동기화 (PC·모바일)
            </h2>
            <p className="card-sub">
              미설정 시 로컬 모드로 동작하며, 본인의 Supabase 프로젝트 정보를 입력하고 이메일 로그인하면
              PC와 모바일 Chrome 간 성적과 오답노트를 동기화합니다.
            </p>
          </div>
          <span className={`badge ${supabaseUserEmail ? 'badge-emerald' : 'badge-slate'}`}>
            {supabaseUserEmail ? `동기화됨: ${supabaseUserEmail}` : '로컬 전용 모드'}
          </span>
        </div>

        <div className="stack-md">
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.88rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={sbDraft.enabled}
              onChange={(e) =>
                setSbDraft((prev) => ({ ...prev, enabled: e.target.checked }))
              }
            />
            Supabase 클라우드 동기화 사용
          </label>

          <div className="grid-2">
            <div className="field">
              <label>Supabase Project URL</label>
              <input
                className="input"
                placeholder="https://xxxxx.supabase.co"
                value={sbDraft.url}
                onChange={(e) =>
                  setSbDraft((prev) => ({ ...prev, url: e.target.value }))
                }
              />
            </div>
            <div className="field">
              <label>Supabase Anon Public Key</label>
              <input
                type="password"
                className="input"
                placeholder="eyJhbGciOi..."
                value={sbDraft.anonKey}
                onChange={(e) =>
                  setSbDraft((prev) => ({ ...prev, anonKey: e.target.value }))
                }
              />
            </div>
          </div>

          <div>
            <button className="btn btn-secondary" onClick={handleSaveSupabase}>
              Supabase 연결 정보 저장
            </button>
          </div>

          {/* Auth + Sync Actions */}
          <div
            style={{
              padding: 16,
              borderRadius: 14,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          >
            {supabaseUserEmail ? (
              <div className="row-between">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    로그인 계정: {supabaseUserEmail}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    모의고사 제출 시 클라우드에 자동 업로드되며, 아래 버튼으로 수동 동기화도 가능합니다.
                  </div>
                </div>
                <div className="row-wrap">
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={busy}
                    onClick={handlePushCloud}
                  >
                    <Upload size={14} /> 클라우드 업로드
                  </button>
                  <button
                    className="btn btn-emerald btn-sm"
                    disabled={busy}
                    onClick={handlePullCloud}
                  >
                    <RefreshCw size={14} /> 클라우드 불러오기
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={busy}
                    onClick={handleSignOut}
                  >
                    <LogOut size={14} /> 로그아웃
                  </button>
                </div>
              </div>
            ) : (
              <div className="stack-md">
                <div className="grid-2">
                  <div className="field">
                    <label>이메일</label>
                    <input
                      type="email"
                      className="input"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>비밀번호 (6자 이상)</label>
                    <input
                      type="password"
                      className="input"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                <div className="row-wrap">
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={busy}
                    onClick={handleSignIn}
                  >
                    <LogIn size={14} /> 이메일 로그인
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={busy}
                    onClick={handleSignUp}
                  >
                    신규 계정 가입
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* SQL Schema Copy Section */}
          <div>
            <div className="row-between" style={{ marginBottom: 8 }}>
              <strong style={{ fontSize: '0.88rem' }}>
                Supabase SQL 스키마 (최초 1회 SQL Editor에서 실행)
              </strong>
              <button className="btn btn-secondary btn-sm" onClick={handleCopySql}>
                {copiedSql ? <Check size={14} /> : <Copy size={14} />}
                {copiedSql ? '복사됨' : 'SQL 복사'}
              </button>
            </div>
            <pre className="code-block">{SUPABASE_SCHEMA_SQL}</pre>
          </div>
        </div>
      </section>
    </div>
  );
};
