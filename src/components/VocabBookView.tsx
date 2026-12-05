import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Plus,
  Printer,
  RefreshCw,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  NonFiniteGroup,
  NonFiniteVocabItem,
  SavedVocabItem,
} from '../types';
import {
  NON_FINITE_GROUP_META,
  NON_FINITE_VOCAB_LIST,
} from '../data/nonFiniteVocab';
import { lookupGtelpTerm } from '../data/gtelpDictionary';

interface VocabBookViewProps {
  savedVocab: SavedVocabItem[];
  masteredNonFiniteIds: string[];
  onAddVocab: (item: Omit<SavedVocabItem, 'id' | 'savedAt' | 'mastered'>) => void;
  onUpdateVocabMeaning: (id: string, meaning: string) => void;
  onToggleVocabMastered: (id: string) => void;
  onDeleteVocab: (id: string) => void;
  onToggleNonFiniteMastered: (id: string) => void;
  onToast: (msg: string) => void;
}

const NON_FINITE_GROUPS: NonFiniteGroup[] = [
  'to_only',
  'ing_only',
  'prep_to_ing',
  'both_diff',
  'obj_to_vs_bare',
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function downloadVocabHtmlSheet(
  title: string,
  rows: Array<{ term: string; tag: string; meaning: string; example: string }>
) {
  const html = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: 'Noto Sans KR', sans-serif; color: #0f172a; margin: 0; padding: 20px; font-size: 9.8pt; }
    .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 14px; }
    .top button { padding: 7px 14px; border-radius: 8px; border: none; background: #2563eb; color: #fff; font-weight: 700; cursor: pointer; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 9px; text-align: left; vertical-align: top; }
    th { background: #f1f5f9; font-weight: 800; }
    .term { font-weight: 800; color: #1e3a8a; }
    .tag { display: inline-block; padding: 1px 6px; border-radius: 4px; background: #eff6ff; color: #1d4ed8; font-size: 8pt; font-weight: 700; }
    .ex { font-size: 8.6pt; color: #475569; margin-top: 3px; }
    @media print { body { padding: 0; } .top button { display: none; } }
  </style>
</head>
<body>
  <div class="top">
    <div><h1 style="margin:0;font-size:15pt;">${escapeHtml(title)}</h1><div style="font-size:8.8pt;color:#64748b;">G-TELP 65+ Studio · 총 ${rows.length}개 항목</div></div>
    <button onclick="window.print()">PDF로 저장 / 인쇄</button>
  </div>
  <table>
    <thead><tr><th style="width:24%">단어 · 숙어</th><th style="width:16%">유형</th><th style="width:60%">뜻 &amp; 출제 예문</th></tr></thead>
    <tbody>
      ${rows
        .map(
          (r) => `<tr>
            <td class="term">${escapeHtml(r.term)}</td>
            <td><span class="tag">${escapeHtml(r.tag)}</span></td>
            <td><strong>${escapeHtml(r.meaning || '(뜻 미입력)')}</strong>${
              r.example ? `<div class="ex">${escapeHtml(r.example)}</div>` : ''
            }</td>
          </tr>`
        )
        .join('')}
    </tbody>
  </table>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  if (!win) {
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '-')}.html`;
    a.click();
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 15000);
}

export const VocabBookView: React.FC<VocabBookViewProps> = ({
  savedVocab,
  masteredNonFiniteIds,
  onAddVocab,
  onUpdateVocabMeaning,
  onToggleVocabMastered,
  onDeleteVocab,
  onToggleNonFiniteMastered,
  onToast,
}) => {
  const [subTab, setSubTab] = useState<'personal' | 'nonfinite'>('personal');

  // Personal Vocab state
  const [personalFilter, setPersonalFilter] = useState<'all' | 'learning' | 'mastered'>('learning');
  const [personalSearch, setPersonalSearch] = useState('');
  const [hideMeanings, setHideMeanings] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [newTerm, setNewTerm] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newContext, setNewContext] = useState('');

  // Non-finite Vocab state
  const [nfGroup, setNfGroup] = useState<NonFiniteGroup | 'all'>('all');
  const [nfSearch, setNfSearch] = useState('');
  const [hideNfPattern, setHideNfPattern] = useState(false);
  const [revealedNfIds, setRevealedNfIds] = useState<Record<string, boolean>>({});

  // Non-finite Instant Speed Quiz (to V vs V-ing)
  const [quizActive, setQuizActive] = useState(false);
  const [quizPool, setQuizPool] = useState<NonFiniteVocabItem[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<{
    correct: boolean;
    item: NonFiniteVocabItem;
  } | null>(null);

  const masteredNfSet = useMemo(
    () => new Set(masteredNonFiniteIds),
    [masteredNonFiniteIds]
  );

  const filteredPersonal = useMemo(() => {
    const q = personalSearch.trim().toLowerCase();
    return savedVocab.filter((item) => {
      if (personalFilter === 'learning' && item.mastered) return false;
      if (personalFilter === 'mastered' && !item.mastered) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.contextSentence.toLowerCase().includes(q)
      );
    });
  }, [savedVocab, personalFilter, personalSearch]);

  const filteredNonFinite = useMemo(() => {
    const q = nfSearch.trim().toLowerCase();
    return NON_FINITE_VOCAB_LIST.filter((item) => {
      if (nfGroup !== 'all' && item.group !== nfGroup) return false;
      if (!q) return true;
      return (
        item.verb.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.trapNote.toLowerCase().includes(q)
      );
    });
  }, [nfGroup, nfSearch]);

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTerm.trim();
    if (!cleaned) return;
    const autoMeaning = newMeaning.trim() || lookupGtelpTerm(cleaned);
    onAddVocab({
      term: cleaned,
      meaning: autoMeaning,
      contextSentence: newContext.trim(),
      sourceLabel: '직접 추가',
    });
    setNewTerm('');
    setNewMeaning('');
    setNewContext('');
  };

  const startNonFiniteQuiz = () => {
    const binaryItems = NON_FINITE_VOCAB_LIST.filter(
      (i) => i.group === 'to_only' || i.group === 'ing_only' || i.group === 'prep_to_ing'
    );
    const shuffled = [...binaryItems].sort(() => Math.random() - 0.5).slice(0, 15);
    setQuizPool(shuffled);
    setQuizIdx(0);
    setQuizStreak(0);
    setQuizCorrectCount(0);
    setQuizFeedback(null);
    setQuizActive(true);
  };

  const answerNonFiniteQuiz = (pick: 'to V' | 'V-ing') => {
    const item = quizPool[quizIdx];
    if (!item || quizFeedback) return;
    const isCorrect = item.pattern === pick;
    setQuizFeedback({ correct: isCorrect, item });
    if (isCorrect) {
      setQuizStreak((s) => s + 1);
      setQuizCorrectCount((c) => c + 1);
    } else {
      setQuizStreak(0);
    }
  };

  const nextQuizItem = () => {
    if (quizIdx + 1 >= quizPool.length) {
      onToast(
        `준동사 스피드 퀴즈 완료! ${quizPool.length}문항 중 ${quizCorrectCount}개 정답!`
      );
      setQuizActive(false);
      setQuizFeedback(null);
    } else {
      setQuizIdx((i) => i + 1);
      setQuizFeedback(null);
    }
  };

  const personalLearningCount = savedVocab.filter((v) => !v.mastered).length;

  return (
    <div className="stack-lg">
      {/* Header & Sub-tabs */}
      <section className="card">
        <div className="row-between">
          <div>
            <h1 className="card-title">
              <BookOpen size={19} color="#2563eb" /> G-TELP 전용 단어장
            </h1>
            <p className="card-sub" style={{ marginBottom: 0 }}>
              문제 풀이 중 <strong>단어·숙어·관용구를 더블탭하거나 드래그</strong>해 모은 나만의 단어장과
              G-TELP 필수 <strong>준동사(to V vs -ing)</strong> 암기장을 한곳에서 관리하세요.
            </p>
          </div>
          <div className="row-wrap">
            <button
              className={`chip-toggle ${subTab === 'personal' ? 'active' : ''}`}
              onClick={() => setSubTab('personal')}
            >
              나만의 스크랩 단어장 ({savedVocab.length})
            </button>
            <button
              className={`chip-toggle ${subTab === 'nonfinite' ? 'active' : ''}`}
              onClick={() => setSubTab('nonfinite')}
            >
              준동사 단어장 to V / -ing ({NON_FINITE_VOCAB_LIST.length})
            </button>
          </div>
        </div>
      </section>

      {/* SUB-TAB 1: PERSONAL SCRAPED VOCAB */}
      {subTab === 'personal' && (
        <div className="stack-lg">
          {/* Manual Add + Controls */}
          <section className="card">
            <div className="row-between" style={{ marginBottom: 12 }}>
              <div className="row-wrap">
                {(['learning', 'all', 'mastered'] as const).map((f) => (
                  <button
                    key={f}
                    className={`chip-toggle ${personalFilter === f ? 'active' : ''}`}
                    onClick={() => setPersonalFilter(f)}
                  >
                    {f === 'learning'
                      ? `암기 중 (${personalLearningCount})`
                      : f === 'all'
                        ? `전체 (${savedVocab.length})`
                        : `암기 완료 (${savedVocab.length - personalLearningCount})`}
                  </button>
                ))}
              </div>
              <div className="row-wrap">
                <button
                  className={`btn btn-sm ${hideMeanings ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => {
                    setHideMeanings((h) => !h);
                    setRevealedIds({});
                  }}
                >
                  {hideMeanings ? <Eye size={14} /> : <EyeOff size={14} />}
                  {hideMeanings ? '뜻 모두 보이기' : '뜻 가림막 테스트'}
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={filteredPersonal.length === 0}
                  onClick={() =>
                    downloadVocabHtmlSheet(
                      'G-TELP 나만의 단어장',
                      filteredPersonal.map((v) => ({
                        term: v.term,
                        tag: v.sourceLabel,
                        meaning: v.meaning,
                        example: v.contextSentence,
                      }))
                    )
                  }
                >
                  <Printer size={14} /> PDF 인쇄/저장
                </button>
              </div>
            </div>

            <div className="grid-2" style={{ gap: 12, marginBottom: 14 }}>
              <input
                className="input"
                placeholder="저장된 단어·숙어·뜻·예문 검색..."
                value={personalSearch}
                onChange={(e) => setPersonalSearch(e.target.value)}
              />
              <form onSubmit={handleManualAdd} className="row-wrap" style={{ flexWrap: 'nowrap' }}>
                <input
                  className="input"
                  placeholder="단어/숙어 직접 추가 (예: drag on)"
                  value={newTerm}
                  onChange={(e) => {
                    setNewTerm(e.target.value);
                    const auto = lookupGtelpTerm(e.target.value);
                    if (auto && !newMeaning) setNewMeaning(auto);
                  }}
                />
                <input
                  className="input"
                  placeholder="한국어 뜻"
                  value={newMeaning}
                  onChange={(e) => setNewMeaning(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
                  <Plus size={15} /> 추가
                </button>
              </form>
            </div>

            <div
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                background: '#eff6ff',
                color: '#1e3a8a',
                fontSize: '0.84rem',
              }}
            >
              <strong>사용 팁:</strong> <strong>실전 CBT</strong>에서 문제를 풀거나 해설을 볼 때 모르는 영단어를{' '}
              <strong>두 번 탭(더블클릭)</strong>하거나 숙어·관용구를 <strong>드래그</strong>하면 화면 하단에 즉시
              단어장 저장 바가 나타납니다.
            </div>
          </section>

          {filteredPersonal.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '42px 20px', color: '#64748b' }}>
              {savedVocab.length === 0
                ? '아직 스크랩한 단어가 없습니다. 실전 CBT에서 모르는 단어나 숙어를 더블탭/드래그해 저장해 보세요!'
                : '조건에 맞는 단어가 없습니다.'}
            </div>
          ) : (
            <div className="grid-2">
              {filteredPersonal.map((item) => {
                const isMasked = hideMeanings && !revealedIds[item.id];
                return (
                  <article className="card" key={item.id} style={{ padding: 16 }}>
                    <div className="row-between" style={{ marginBottom: 8 }}>
                      <div className="row-wrap">
                        <strong style={{ fontSize: '1.08rem', color: '#1e3a8a' }}>
                          {item.term}
                        </strong>
                        <span className="badge badge-slate">{item.sourceLabel}</span>
                        {item.mastered && (
                          <span className="badge badge-emerald">
                            <CheckCircle2 size={12} /> 암기완료
                          </span>
                        )}
                      </div>
                      <div className="row-wrap" style={{ gap: 6 }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => onToggleVocabMastered(item.id)}
                        >
                          {item.mastered ? '복습' : '암기'}
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => onDeleteVocab(item.id)}
                          title="삭제"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {isMasked ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ width: '100%', marginBottom: 8 }}
                        onClick={() =>
                          setRevealedIds((prev) => ({ ...prev, [item.id]: true }))
                        }
                      >
                        터치하여 뜻 확인하기
                      </button>
                    ) : (
                      <input
                        className="input"
                        style={{ marginBottom: 8, fontSize: '0.9rem', fontWeight: 600 }}
                        placeholder="한국어 뜻 또는 암기 메모 입력..."
                        value={item.meaning}
                        onChange={(e) =>
                          onUpdateVocabMeaning(item.id, e.target.value)
                        }
                      />
                    )}

                    {item.contextSentence && (
                      <div
                        style={{
                          fontSize: '0.83rem',
                          color: '#475569',
                          background: '#f8fafc',
                          padding: '8px 10px',
                          borderRadius: 8,
                          lineHeight: 1.5,
                        }}
                      >
                        {item.contextSentence}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: NON-FINITE VOCAB (to V vs V-ing) */}
      {subTab === 'nonfinite' && (
        <div className="stack-lg">
          {/* Speed Quiz Banner */}
          <section
            className="hero-banner"
            style={{
              background: 'linear-gradient(135deg, #064e3b 0%, #047857 55%, #0f766e 100%)',
            }}
          >
            <div className="row-between">
              <div>
                <span
                  className="badge"
                  style={{ background: 'rgba(255,255,255,0.18)', color: '#d1fae5' }}
                >
                  매 시험 5문항 고정 출제 · 암기하면 5초 컷!
                </span>
                <h2 style={{ margin: '8px 0 4px', fontSize: '1.3rem', fontWeight: 800 }}>
                  준동사 마스터 단어장 (to부정사 vs 동명사 -ing)
                </h2>
                <p style={{ margin: 0, color: '#d1fae5', fontSize: '0.9rem' }}>
                  암기 완료: <strong>{masteredNonFiniteIds.length}</strong> /{' '}
                  {NON_FINITE_VOCAB_LIST.length}개 · MEGAFEPS-DA 동명사 전용 동사와 전치사 to 함정을 완벽 정리했습니다.
                </p>
              </div>
              <div className="row-wrap">
                <button className="btn btn-primary" onClick={startNonFiniteQuiz}>
                  <Zap size={16} /> to V vs -ing 15제 스피드 퀴즈
                </button>
                <button
                  className="btn btn-secondary"
                  style={{
                    background: 'rgba(255,255,255,0.16)',
                    color: '#fff',
                    borderColor: 'rgba(255,255,255,0.3)',
                  }}
                  onClick={() =>
                    downloadVocabHtmlSheet(
                      'G-TELP 준동사 마스터 단어장 (to V vs -ing)',
                      filteredNonFinite.map((v) => ({
                        term: v.verb,
                        tag: `${v.pattern} · ${v.frequency}`,
                        meaning: `${v.meaning} (${v.trapNote})`,
                        example: `${v.example} — ${v.exampleKo}`,
                      }))
                    )
                  }
                >
                  <Printer size={15} /> 준동사 PDF 인쇄/저장
                </button>
              </div>
            </div>
          </section>

          {/* Interactive to V vs V-ing Speed Quiz Card */}
          {quizActive && quizPool[quizIdx] && (
            <section className="card" style={{ borderColor: '#2563eb', borderWidth: 2 }}>
              <div className="row-between" style={{ marginBottom: 12 }}>
                <span className="badge badge-blue">
                  스피드 퀴즈 {quizIdx + 1} / {quizPool.length} · 연속 정답 {quizStreak}🔥
                </span>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setQuizActive(false)}
                >
                  퀴즈 종료
                </button>
              </div>

              <div style={{ textAlign: 'center', padding: '14px 8px' }}>
                <div style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: 4 }}>
                  다음 동사/표현 뒤에 목적어로 오는 준동사 형태는?
                </div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' }}>
                  {quizPool[quizIdx].verb}
                </div>
                <div style={{ fontSize: '0.95rem', color: '#475569', marginTop: 4 }}>
                  ({quizPool[quizIdx].meaning})
                </div>

                <div
                  className="row-wrap"
                  style={{ justifyContent: 'center', marginTop: 18, gap: 14 }}
                >
                  <button
                    className="btn btn-primary"
                    style={{ minWidth: 150, padding: '14px 20px', fontSize: '1rem' }}
                    disabled={Boolean(quizFeedback)}
                    onClick={() => answerNonFiniteQuiz('to V')}
                  >
                    to부정사 (to V)
                  </button>
                  <button
                    className="btn btn-emerald"
                    style={{ minWidth: 150, padding: '14px 20px', fontSize: '1rem' }}
                    disabled={Boolean(quizFeedback)}
                    onClick={() => answerNonFiniteQuiz('V-ing')}
                  >
                    동명사 (V-ing)
                  </button>
                </div>
              </div>

              {quizFeedback && (
                <div
                  className={`prescription-box ${quizFeedback.correct ? 'pass' : 'fail'}`}
                  style={{ marginTop: 14 }}
                >
                  <div className="row-between">
                    <strong>
                      {quizFeedback.correct ? '정답입니다!' : '아쉽습니다!'} 정답:{' '}
                      {quizFeedback.item.verb} + {quizFeedback.item.pattern}
                    </strong>
                    <button className="btn btn-primary btn-sm" onClick={nextQuizItem}>
                      <RefreshCw size={13} />{' '}
                      {quizIdx + 1 >= quizPool.length ? '결과 보기' : '다음 문제'}
                    </button>
                  </div>
                  <div style={{ fontSize: '0.86rem', marginTop: 6, fontWeight: 500 }}>
                    • 포인트: {quizFeedback.item.trapNote}
                    <br />• 예문: {quizFeedback.item.example} ({quizFeedback.item.exampleKo})
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Filters */}
          <section className="card">
            <div className="row-wrap" style={{ marginBottom: 12 }}>
              <button
                className={`chip-toggle ${nfGroup === 'all' ? 'active' : ''}`}
                onClick={() => setNfGroup('all')}
              >
                전체 ({NON_FINITE_VOCAB_LIST.length})
              </button>
              {NON_FINITE_GROUPS.map((g) => (
                <button
                  key={g}
                  className={`chip-toggle ${nfGroup === g ? 'active' : ''}`}
                  onClick={() => setNfGroup(g)}
                >
                  {NON_FINITE_GROUP_META[g].label}
                </button>
              ))}
            </div>

            {nfGroup !== 'all' && (
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  fontSize: '0.85rem',
                  color: '#334155',
                  marginBottom: 12,
                }}
              >
                <strong>{NON_FINITE_GROUP_META[nfGroup].badge}:</strong>{' '}
                {NON_FINITE_GROUP_META[nfGroup].tip}
              </div>
            )}

            <div className="row-between">
              <input
                className="input"
                style={{ maxWidth: 340 }}
                placeholder="동사·뜻·함정 키워드 검색 (예: avoid, look forward)..."
                value={nfSearch}
                onChange={(e) => setNfSearch(e.target.value)}
              />
              <button
                className={`btn btn-sm ${hideNfPattern ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  setHideNfPattern((h) => !h);
                  setRevealedNfIds({});
                }}
              >
                {hideNfPattern ? <Eye size={14} /> : <EyeOff size={14} />}
                {hideNfPattern ? 'to V / -ing 모두 보기' : 'to V / -ing 가림막 테스트'}
              </button>
            </div>
          </section>

          {/* Non-finite Cards */}
          <div className="grid-2">
            {filteredNonFinite.map((item) => {
              const isMastered = masteredNfSet.has(item.id);
              const isPatternHidden = hideNfPattern && !revealedNfIds[item.id];
              const patternBadgeClass =
                item.pattern === 'to V'
                  ? 'badge-blue'
                  : item.pattern === 'V-ing'
                    ? 'badge-emerald'
                    : 'badge-amber';

              return (
                <article
                  className="card"
                  key={item.id}
                  style={{
                    padding: 16,
                    opacity: isMastered ? 0.78 : 1,
                    borderColor: isMastered ? '#a7f3d0' : undefined,
                  }}
                >
                  <div className="row-between" style={{ marginBottom: 8 }}>
                    <div className="row-wrap">
                      <strong style={{ fontSize: '1.08rem', color: '#0f172a' }}>
                        {item.verb}
                      </strong>
                      {isPatternHidden ? (
                        <button
                          type="button"
                          className="badge badge-slate"
                          style={{ cursor: 'pointer', border: '1px dashed #94a3b8' }}
                          onClick={() =>
                            setRevealedNfIds((prev) => ({ ...prev, [item.id]: true }))
                          }
                        >
                          터치해 형태 확인
                        </button>
                      ) : (
                        <span className={`badge ${patternBadgeClass}`}>
                          + {item.pattern}
                        </span>
                      )}
                      <span
                        className={`badge ${
                          item.frequency === '함정필수'
                            ? 'badge-danger'
                            : item.frequency === '최빈출'
                              ? 'badge-amber'
                              : 'badge-slate'
                        }`}
                      >
                        {item.frequency}
                      </span>
                    </div>

                    <button
                      className={`btn btn-sm ${
                        isMastered ? 'btn-emerald' : 'btn-secondary'
                      }`}
                      onClick={() => onToggleNonFiniteMastered(item.id)}
                    >
                      <CheckCircle2 size={13} /> {isMastered ? '암기됨' : '암기 체크'}
                    </button>
                  </div>

                  <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 4 }}>
                    {item.meaning}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#b45309', marginBottom: 8 }}>
                    • 함정/공식 포인트: {item.trapNote}
                  </div>
                  <div
                    style={{
                      fontSize: '0.83rem',
                      color: '#334155',
                      background: '#f8fafc',
                      padding: '8px 10px',
                      borderRadius: 8,
                    }}
                  >
                    <div>{item.example}</div>
                    <div style={{ color: '#64748b', marginTop: 2 }}>{item.exampleKo}</div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
