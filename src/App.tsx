import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Cloud,
  CloudOff,
  FileText,
  RotateCcw,
  Settings,
  Sparkles,
} from 'lucide-react';
import {
  AiSettings,
  AppState,
  AppTab,
  ExamRecord,
  ExamSet,
  ReadingPassage,
  SavedVocabItem,
  SupabaseSettings,
  WrongNoteItem,
} from './types';
import { BUILTIN_EXAM_SET } from './data/builtinExam';
import {
  buildWrongRetryExamSet,
  createDefaultState,
  generateOfficialRandomExamSet,
  loadAppState,
  saveAppState,
  shuffleExamGrammarQuestions,
} from './lib/storage';
import {
  getCurrentSupabaseUser,
  pushStateToCloud,
} from './lib/supabaseSync';
import { DashboardView } from './components/DashboardView';
import { ExamView } from './components/ExamView';
import { VocabBookView } from './components/VocabBookView';
import { WrongNoteView } from './components/WrongNoteView';
import { AiStudioView } from './components/AiStudioView';
import { SettingsView } from './components/SettingsView';
import { PdfExportModal } from './components/PdfExportModal';

export const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [activeExamSet, setActiveExamSet] = useState<ExamSet>(BUILTIN_EXAM_SET);
  const [pdfExportSet, setPdfExportSet] = useState<ExamSet | null>(null);
  const [supabaseUserId, setSupabaseUserId] = useState<string | null>(null);
  const [supabaseUserEmail, setSupabaseUserEmail] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Check existing Supabase session if configured
  useEffect(() => {
    let mounted = true;
    getCurrentSupabaseUser(state.supabaseSettings)
      .then((user) => {
        if (!mounted) return;
        setSupabaseUserId(user?.id ?? null);
        setSupabaseUserEmail(user?.email ?? null);
      })
      .catch(() => {
        // Ignore silent session check errors
      });
    return () => {
      mounted = false;
    };
  }, [state.supabaseSettings]);

  const updateState = (updater: (prev: AppState) => AppState) => {
    setState((prev) => ({
      ...updater(prev),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleStartExam = (
    baseSet: ExamSet,
    mode: 'full' | 'grammar' | 'reading',
    shuffleGrammar = false
  ) => {
    const preparedBase = shuffleGrammar
      ? shuffleExamGrammarQuestions(baseSet)
      : baseSet;

    if (mode === 'full') {
      setActiveExamSet(preparedBase);
    } else if (mode === 'grammar') {
      const qs = preparedBase.questions
        .filter((q) => q.section === 'grammar')
        .map((q, idx) => ({ ...q, number: idx + 1 }));
      setActiveExamSet({
        ...preparedBase,
        id: `${preparedBase.id}-grammar`,
        title: `${baseSet.title} — 문법 집중${shuffleGrammar ? ' (랜덤 셔플)' : ''}`,
        questions: qs,
        passages: [],
      });
    } else {
      const qs = preparedBase.questions
        .filter((q) => q.section === 'reading')
        .map((q, idx) => ({ ...q, number: idx + 1 }));
      setActiveExamSet({
        ...preparedBase,
        id: `${preparedBase.id}-reading`,
        title: `${baseSet.title} — 독해·어휘 집중`,
        questions: qs,
      });
    }
    setActiveTab('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteExam = (record: ExamRecord, finishedSet: ExamSet) => {
    const passageMap = new Map<string, ReadingPassage>();
    for (const p of finishedSet.passages) passageMap.set(p.id, p);
    const questionMap = new Map(finishedSet.questions.map((q) => [q.id, q]));

    const nextWrongNotes: Record<string, WrongNoteItem> = {
      ...state.wrongNotes,
    };

    for (const att of record.attempts) {
      const q = questionMap.get(att.questionId);
      if (!q) continue;

      if (!att.isCorrect) {
        const existing = nextWrongNotes[q.id];
        nextWrongNotes[q.id] = {
          question: q,
          passage: q.passageId ? passageMap.get(q.passageId) : undefined,
          wrongCount: (existing?.wrongCount ?? 0) + 1,
          lastWrongAt: record.completedAt,
          lastSelectedIndex: att.selectedIndex,
          resolved: false,
        };
      } else if (nextWrongNotes[q.id]) {
        // Automatically resolve wrong note when answered correctly on retry
        nextWrongNotes[q.id] = {
          ...nextWrongNotes[q.id],
          resolved: true,
        };
      }
    }

    const nextState: AppState = {
      ...state,
      updatedAt: new Date().toISOString(),
      records: [...state.records, record],
      wrongNotes: nextWrongNotes,
    };

    setState(nextState);
    showToast('채점이 완료되었고 학습 기록과 오답노트에 저장되었습니다.');

    if (supabaseUserId) {
      pushStateToCloud(
        state.supabaseSettings,
        supabaseUserId,
        nextState
      ).catch(() => {
        // Silent background cloud push failure
      });
    }
  };

  const handleStartOfficialRandom = (mode: 'full' | 'grammar') => {
    const randomSet = generateOfficialRandomExamSet(mode);
    setActiveExamSet(randomSet);
    setActiveTab('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      '실제 G-TELP 공식 비율(시제6·가정법6·준동사5·should3·조동사2·접속사2·관계사2) 랜덤 세트를 출제했습니다!'
    );
  };

  const handleSaveVocab = (
    draft: Omit<SavedVocabItem, 'id' | 'savedAt' | 'mastered'>
  ) => {
    const normalized = draft.term.trim().toLowerCase();
    if (!normalized) return;
    const exists = state.savedVocab.some(
      (v) => v.term.trim().toLowerCase() === normalized
    );
    if (exists) {
      showToast(`"${draft.term}"은(는) 이미 단어장에 저장되어 있습니다.`);
      return;
    }
    const nextItem: SavedVocabItem = {
      ...draft,
      id: `voc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      mastered: false,
    };
    updateState((prev) => ({
      ...prev,
      savedVocab: [nextItem, ...prev.savedVocab],
    }));
    showToast(`"${draft.term}"을(를) 나만의 단어장에 저장했습니다.`);
  };

  const handleRetryWrongNotes = (items: WrongNoteItem[]) => {
    if (items.length === 0) return;
    const retrySet = buildWrongRetryExamSet(items);
    setActiveExamSet(retrySet);
    setActiveTab('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const unresolvedWrongCount = Object.values(state.wrongNotes).filter(
    (w) => !w.resolved
  ).length;

  const navItems: Array<{
    id: AppTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: 'dashboard', label: '대시보드', icon: <BarChart3 size={17} /> },
    { id: 'exam', label: '실전 CBT', icon: <BookOpen size={17} /> },
    {
      id: 'vocab',
      label: '단어장',
      icon: <FileText size={17} />,
      badge: state.savedVocab.filter((v) => !v.mastered).length,
    },
    {
      id: 'wrong',
      label: '오답노트',
      icon: <RotateCcw size={17} />,
      badge: unresolvedWrongCount,
    },
    { id: 'ai', label: 'AI 생성', icon: <Sparkles size={17} /> },
    { id: 'settings', label: '설정', icon: <Settings size={17} /> },
  ];

  return (
    <div className="app-shell">
      {/* Top Navigation */}
      <header className="topbar">
        <div className="topbar-inner">
          <button
            className="brand"
            onClick={() => setActiveTab('dashboard')}
          >
            <span className="brand-badge">65+</span>
            <span>G-TELP 65 Studio</span>
          </button>

          <nav className="desktop-nav" aria-label="주 메뉴">
            {navItems.map((item) => (
              <button
                key={item.id}
                className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    style={{
                      background: '#ef4444',
                      color: '#fff',
                      fontSize: '0.7rem',
                      padding: '1px 6px',
                      borderRadius: 999,
                      fontWeight: 800,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <button
            className={`sync-pill ${supabaseUserEmail ? 'synced' : ''}`}
            onClick={() => setActiveTab('settings')}
            style={{ cursor: 'pointer' }}
            title="동기화 설정 열기"
          >
            {supabaseUserEmail ? <Cloud size={14} /> : <CloudOff size={14} />}
            <span>{supabaseUserEmail ? '클라우드 동기화' : '로컬 모드'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {activeTab === 'dashboard' && (
          <DashboardView
            state={state}
            onUpdateTargetDate={(date) =>
              updateState((prev) => ({ ...prev, targetExamDate: date }))
            }
            onUpdateExpectedListening={(score) =>
              updateState((prev) => ({
                ...prev,
                expectedListeningScore: score,
              }))
            }
            onStartExam={handleStartExam}
            onStartOfficialRandom={handleStartOfficialRandom}
            onOpenPdfExport={(set) => setPdfExportSet(set)}
            onGoToVocab={() => setActiveTab('vocab')}
            onGoToAiSniper={() => setActiveTab('ai')}
            onGoToWrongNotes={() => setActiveTab('wrong')}
          />
        )}

        {activeTab === 'exam' && (
          <ExamView
            examSet={activeExamSet}
            expectedListeningScore={state.expectedListeningScore}
            onUpdateExpectedListening={(score) =>
              updateState((prev) => ({
                ...prev,
                expectedListeningScore: score,
              }))
            }
            onCompleteExam={handleCompleteExam}
            onOpenPdfExport={(set) => setPdfExportSet(set)}
            onSaveVocab={handleSaveVocab}
            onExitExam={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'vocab' && (
          <VocabBookView
            savedVocab={state.savedVocab}
            masteredNonFiniteIds={state.masteredNonFiniteIds}
            onAddVocab={handleSaveVocab}
            onUpdateVocabMeaning={(id, meaning) =>
              updateState((prev) => ({
                ...prev,
                savedVocab: prev.savedVocab.map((v) =>
                  v.id === id ? { ...v, meaning } : v
                ),
              }))
            }
            onToggleVocabMastered={(id) =>
              updateState((prev) => ({
                ...prev,
                savedVocab: prev.savedVocab.map((v) =>
                  v.id === id ? { ...v, mastered: !v.mastered } : v
                ),
              }))
            }
            onDeleteVocab={(id) =>
              updateState((prev) => ({
                ...prev,
                savedVocab: prev.savedVocab.filter((v) => v.id !== id),
              }))
            }
            onToggleNonFiniteMastered={(id) =>
              updateState((prev) => {
                const exists = prev.masteredNonFiniteIds.includes(id);
                return {
                  ...prev,
                  masteredNonFiniteIds: exists
                    ? prev.masteredNonFiniteIds.filter((x) => x !== id)
                    : [...prev.masteredNonFiniteIds, id],
                };
              })
            }
            onToast={showToast}
          />
        )}

        {activeTab === 'wrong' && (
          <WrongNoteView
            wrongNotes={state.wrongNotes}
            onRetryWrongNotes={handleRetryWrongNotes}
            onExportWrongPdf={(items) => {
              if (items.length === 0) return;
              setPdfExportSet(buildWrongRetryExamSet(items, 'G-TELP 오답노트 복습 시험지'));
            }}
            onToggleResolved={(qid) =>
              updateState((prev) => {
                const target = prev.wrongNotes[qid];
                if (!target) return prev;
                return {
                  ...prev,
                  wrongNotes: {
                    ...prev.wrongNotes,
                    [qid]: { ...target, resolved: !target.resolved },
                  },
                };
              })
            }
            onDeleteWrongNote={(qid) =>
              updateState((prev) => {
                const next = { ...prev.wrongNotes };
                delete next[qid];
                return { ...prev, wrongNotes: next };
              })
            }
          />
        )}

        {activeTab === 'ai' && (
          <AiStudioView
            state={state}
            onAddAiSet={(set) =>
              updateState((prev) => ({
                ...prev,
                aiSets: [set, ...prev.aiSets],
              }))
            }
            onDeleteAiSet={(id) =>
              updateState((prev) => ({
                ...prev,
                aiSets: prev.aiSets.filter((s) => s.id !== id),
              }))
            }
            onLaunchSet={(set) => {
              setActiveExamSet(set);
              setActiveTab('exam');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenPdfExport={(set) => setPdfExportSet(set)}
            onGoToSettings={() => setActiveTab('settings')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            state={state}
            supabaseUserEmail={supabaseUserEmail}
            supabaseUserId={supabaseUserId}
            onUpdateAiSettings={(ai: AiSettings) =>
              updateState((prev) => ({ ...prev, aiSettings: ai }))
            }
            onUpdateSupabaseSettings={(sb: SupabaseSettings) =>
              updateState((prev) => ({ ...prev, supabaseSettings: sb }))
            }
            onReplaceState={(next) => setState(next)}
            onResetAllData={() => {
              const fresh = createDefaultState();
              setState({
                ...fresh,
                aiSettings: state.aiSettings,
                supabaseSettings: state.supabaseSettings,
              });
              showToast('모든 학습 기록을 초기화했습니다.');
            }}
            onAuthChanged={(uid, email) => {
              setSupabaseUserId(uid);
              setSupabaseUserEmail(email);
            }}
            onToast={showToast}
          />
        )}
      </main>

      {pdfExportSet && (
        <PdfExportModal
          examSet={pdfExportSet}
          onClose={() => setPdfExportSet(null)}
          onToast={showToast}
        />
      )}

      {/* Mobile Bottom Tab Bar */}
      <nav className="mobile-nav" aria-label="모바일 하단 메뉴">
        <div className="mobile-nav-grid">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`mobile-nav-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
};

export default App;
