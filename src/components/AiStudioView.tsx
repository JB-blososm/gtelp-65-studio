import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Download,
  Key,
  Play,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { AppState, ExamSet, QuestionCategory } from '../types';
import { ALL_CATEGORIES, GRAMMAR_CATEGORIES } from '../data/builtinExam';
import { generateAiExamSet } from '../lib/aiGenerator';
import { getWeakestCategories } from '../lib/storage';

interface AiStudioViewProps {
  state: AppState;
  onAddAiSet: (set: ExamSet) => void;
  onDeleteAiSet: (id: string) => void;
  onLaunchSet: (set: ExamSet) => void;
  onOpenPdfExport: (set: ExamSet) => void;
  onGoToSettings: () => void;
}

export const AiStudioView: React.FC<AiStudioViewProps> = ({
  state,
  onAddAiSet,
  onDeleteAiSet,
  onLaunchSet,
  onOpenPdfExport,
  onGoToSettings,
}) => {
  const weakest = useMemo(
    () => getWeakestCategories(state.records, 3),
    [state.records]
  );

  const [selectedCategories, setSelectedCategories] = useState<
    QuestionCategory[]
  >(['시제', '가정법', '준동사']);
  const [questionCount, setQuestionCount] = useState<number>(8);
  const [difficulty, setDifficulty] = useState<'standard' | 'intensive'>(
    'standard'
  );
  const [includeReading, setIncludeReading] = useState<boolean>(false);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [loadingMode, setLoadingMode] = useState<
    'sniper' | 'custom' | 'official_grammar_26' | null
  >(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasApiKey =
    state.aiSettings.provider === 'gemini'
      ? Boolean(state.aiSettings.geminiApiKey.trim())
      : Boolean(state.aiSettings.openaiApiKey.trim());

  const toggleCategory = (cat: QuestionCategory) => {
    setSelectedCategories((prev) => {
      if (prev.includes(cat)) {
        return prev.length > 1 ? prev.filter((c) => c !== cat) : prev;
      }
      return [...prev, cat];
    });
  };

  const runSniperGeneration = async () => {
    setErrorMsg(null);
    setLoadingMode('sniper');
    try {
      const hasReadingWeak = weakest.some(
        (c) => c.startsWith('독해-') || c === '어휘-동의어'
      );
      const set = await generateAiExamSet(state.aiSettings, {
        mode: 'sniper',
        title: `AI 취약 저격 세트 (${weakest.join('·')})`,
        categories: weakest,
        questionCount: 10,
        includeReadingPassage: hasReadingWeak,
        difficulty: 'intensive',
      });
      onAddAiSet(set);
      onLaunchSet(set);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '문제 생성 중 오류가 발생했습니다.');
    } finally {
      setLoadingMode(null);
    }
  };

  const runOfficialGrammar26 = async () => {
    setErrorMsg(null);
    setLoadingMode('official_grammar_26');
    try {
      const set = await generateAiExamSet(state.aiSettings, {
        mode: 'official_grammar_26',
        title: `AI 공식 비율 문법 실전 26제 (${new Date().toLocaleDateString('ko-KR')})`,
        categories: [...GRAMMAR_CATEGORIES],
        questionCount: 26,
        includeReadingPassage: false,
        difficulty: 'standard',
      });
      onAddAiSet(set);
      onLaunchSet(set);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '문제 생성 중 오류가 발생했습니다.');
    } finally {
      setLoadingMode(null);
    }
  };

  const runCustomGeneration = async () => {
    setErrorMsg(null);
    setLoadingMode('custom');
    try {
      const hasReadingCat =
        includeReading ||
        selectedCategories.some(
          (c) => c.startsWith('독해-') || c === '어휘-동의어'
        );
      const title =
        customTitle.trim() ||
        `AI 커스텀 훈련 (${selectedCategories.slice(0, 2).join('·')} 등 ${questionCount}문항)`;

      const set = await generateAiExamSet(state.aiSettings, {
        mode: 'custom',
        title,
        categories: selectedCategories,
        questionCount,
        includeReadingPassage: hasReadingCat,
        difficulty,
      });
      onAddAiSet(set);
      onLaunchSet(set);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '문제 생성 중 오류가 발생했습니다.');
    } finally {
      setLoadingMode(null);
    }
  };

  return (
    <div className="stack-lg">
      {/* BYOK Status Banner */}
      {!hasApiKey && (
        <div
          className="card"
          style={{
            background: '#fffbeb',
            borderColor: '#fde68a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Key size={18} color="#d97706" />
            <div style={{ fontSize: '0.9rem', color: '#92400e', fontWeight: 600 }}>
              현재 선택된 AI({state.aiSettings.provider === 'gemini' ? 'Gemini' : 'OpenAI'})의 API 키가
              설정되지 않았습니다. 키는 브라우저 로컬에만 안전하게 저장됩니다.
            </div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={onGoToSettings}>
            설정에서 API 키 등록
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          className="card"
          style={{
            background: '#fef2f2',
            borderColor: '#fecaca',
            color: '#991b1b',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <AlertCircle size={18} />
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{errorMsg}</span>
        </div>
      )}

      {/* One-Click Weak-Category Sniper */}
      <section className="hero-banner" style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 55%, #2563eb 100%)' }}>
        <div className="row-between">
          <div>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#e0e7ff' }}>
              BYOK · {state.aiSettings.provider === 'gemini' ? `Gemini (${state.aiSettings.geminiModel})` : `OpenAI (${state.aiSettings.openaiModel})`}
            </span>
            <h1 style={{ marginTop: 8 }}>원클릭 취약 유형 저격 세트</h1>
            <p>
              대시보드 분석 기반 최약점 TOP 3 유형(<strong>{weakest.join(', ')}</strong>)을
              집중 공략하는 10문항 실전 함정 세트를 즉시 생성하고 CBT로 실행합니다.
            </p>
          </div>
          <div className="row-wrap">
            <button
              className="btn btn-emerald"
              disabled={loadingMode !== null}
              onClick={runSniperGeneration}
            >
              <Zap size={16} />
              {loadingMode === 'sniper'
                ? '취약 세트 생성 중...'
                : '원클릭 취약 저격 10제'}
            </button>
            <button
              className="btn btn-secondary"
              style={{
                background: 'rgba(255,255,255,0.16)',
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.32)',
              }}
              disabled={loadingMode !== null}
              onClick={runOfficialGrammar26}
            >
              <Sparkles size={16} />
              {loadingMode === 'official_grammar_26'
                ? '공식 26제 출제 중...'
                : '공식 비율 AI 문법 26제 풀세트'}
            </button>
          </div>
        </div>
      </section>

      {/* Custom Set Generator */}
      <section className="card">
        <h2 className="card-title">
          <Sparkles size={18} color="#2563eb" /> 커스텀 AI 문제 세트 생성기
        </h2>
        <p className="card-sub">
          원하는 G-TELP 7대 문법 공식이나 독해·동의어 유형을 조합해 나만의 모의고사를 만드세요.
        </p>

        <div className="stack-md">
          <div className="field">
            <label>집중 유형 선택 (복수 선택 가능)</label>
            <div className="row-wrap">
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip-toggle ${
                    selectedCategories.includes(cat) ? 'active' : ''
                  }`}
                  onClick={() => toggleCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="row-wrap" style={{ marginTop: 4 }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedCategories([...GRAMMAR_CATEGORIES])}
              >
                문법 7대 공식 전체 선택
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  setSelectedCategories([
                    '독해-주제/목적',
                    '독해-세부정보',
                    '독해-추론',
                    '어휘-동의어',
                  ])
                }
              >
                독해·어휘만 선택
              </button>
            </div>
          </div>

          <div className="grid-3">
            <div className="field">
              <label>문항 수</label>
              <select
                className="select"
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
              >
                <option value={5}>5문항 (스피드 드릴)</option>
                <option value={8}>8문항 (표준 훈련)</option>
                <option value={10}>10문항 (집중 세트)</option>
                <option value={15}>15문항 (하프 모의고사)</option>
              </select>
            </div>

            <div className="field">
              <label>난이도</label>
              <select
                className="select"
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as 'standard' | 'intensive')
                }
              >
                <option value="standard">실전 표준 (G-TELP Lv.2)</option>
                <option value="intensive">고난도 함정 집중</option>
              </select>
            </div>

            <div className="field">
              <label>세트 제목 (선택)</label>
              <input
                className="input"
                placeholder="예: 가정법+준동사 집중 10제"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
              />
            </div>
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.88rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={includeReading}
              onChange={(e) => setIncludeReading(e.target.checked)}
            />
            독해 지문 1개(문단별 문장 분리 + 동의어 볼드 표시) 함께 생성
          </label>

          <div>
            <button
              className="btn btn-primary"
              disabled={loadingMode !== null}
              onClick={runCustomGeneration}
            >
              <Sparkles size={16} />
              {loadingMode === 'custom'
                ? 'AI가 맞춤 문항을 출제 중입니다...'
                : '커스텀 세트 생성 후 CBT 시작'}
            </button>
          </div>
        </div>
      </section>

      {/* Saved AI Sets */}
      <section className="card">
        <h2 className="card-title">보관된 AI 맞춤 세트 ({state.aiSets.length})</h2>
        <p className="card-sub">
          생성된 세트는 로컬(및 Supabase 동기화 시 클라우드)에 저장되어 언제든 다시 풀 수 있습니다.
        </p>

        {state.aiSets.length === 0 ? (
          <div style={{ padding: 24, textAlign: 'center', background: '#f8fafc', borderRadius: 12, color: '#64748b', fontSize: '0.88rem' }}>
            아직 생성한 AI 문제 세트가 없습니다.
          </div>
        ) : (
          <div className="stack-md">
            {state.aiSets.map((set) => (
              <div
                key={set.id}
                className="row-between"
                style={{
                  padding: '14px 16px',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>{set.title}</div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                    {set.subtitle} · {new Date(set.createdAt).toLocaleString('ko-KR')}
                  </div>
                </div>
                <div className="row-wrap">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => onOpenPdfExport(set)}
                  >
                    <Download size={14} /> PDF
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onLaunchSet(set)}
                  >
                    <Play size={14} /> CBT 풀기
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => onDeleteAiSet(set.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
