import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  EyeOff,
  FileText,
  Flag,
  Grid,
  Highlighter,
  Pause,
  Play,
  Plus,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import {
  ExamRecord,
  ExamSet,
  Question,
  QuestionAttempt,
  ReadingPassage,
  SavedVocabItem,
} from '../types';
import { calculatePassSimulation } from '../lib/storage';
import { lookupGtelpTerm } from '../data/gtelpDictionary';

interface ExamViewProps {
  examSet: ExamSet;
  expectedListeningScore: number;
  onUpdateExpectedListening: (score: number) => void;
  onCompleteExam: (
    record: ExamRecord,
    examSet: ExamSet
  ) => void;
  onOpenPdfExport: (examSet: ExamSet) => void;
  onSaveVocab: (item: Omit<SavedVocabItem, 'id' | 'savedAt' | 'mastered'>) => void;
  onExitExam: () => void;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatTimer(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderFormattedSentence(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <span key={idx} className="target-word-mark">
          {part.slice(2, -2)}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const ExamView: React.FC<ExamViewProps> = ({
  examSet,
  expectedListeningScore,
  onUpdateExpectedListening,
  onCompleteExam,
  onOpenPdfExport,
  onSaveVocab,
  onExitExam,
}) => {
  const questions = examSet.questions;
  const passageMap = useMemo(() => {
    const m = new Map<string, ReadingPassage>();
    for (const p of examSet.passages) m.set(p.id, p);
    return m;
  }, [examSet.passages]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [eliminated, setEliminated] = useState<Record<string, number[]>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [highlightedSentences, setHighlightedSentences] = useState<
    Record<string, boolean>
  >({});
  const [timeSpentMap, setTimeSpentMap] = useState<Record<string, number>>({});

  const [grammarLeftSec, setGrammarLeftSec] = useState(
    examSet.grammarMinutes * 60
  );
  const [readingLeftSec, setReadingLeftSec] = useState(
    examSet.readingMinutes * 60
  );
  const [paused, setPaused] = useState(false);
  const [showOmr, setShowOmr] = useState(false);
  const [showCategoryHint, setShowCategoryHint] = useState(false);
  const [mobilePane, setMobilePane] = useState<'passage' | 'question'>(
    'question'
  );
  const [submittedRecord, setSubmittedRecord] = useState<ExamRecord | null>(
    null
  );
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'flagged'>(
    'all'
  );
  const [capturedVocab, setCapturedVocab] = useState<{
    term: string;
    meaning: string;
    contextSentence: string;
    sourceLabel: string;
  } | null>(null);

  const examAreaRef = useRef<HTMLDivElement | null>(null);
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({
    time: 0,
    x: 0,
    y: 0,
  });

  // Reset state if examSet changes
  useEffect(() => {
    setCurrentIdx(0);
    setAnswers({});
    setEliminated({});
    setFlagged({});
    setHighlightedSentences({});
    setTimeSpentMap({});
    setGrammarLeftSec(examSet.grammarMinutes * 60);
    setReadingLeftSec(examSet.readingMinutes * 60);
    setPaused(false);
    setShowOmr(false);
    setSubmittedRecord(null);
    setReviewFilter('all');
  }, [examSet]);

  const currentQuestion: Question | undefined = questions[currentIdx];
  const currentPassage: ReadingPassage | undefined =
    currentQuestion?.passageId
      ? passageMap.get(currentQuestion.passageId)
      : undefined;

  const activeQuestionRef = useRef<Question | undefined>(currentQuestion);
  activeQuestionRef.current = currentQuestion;

  // Section-specific countdown timer & per-question time tracking
  useEffect(() => {
    if (paused || submittedRecord) return;
    const timer = window.setInterval(() => {
      const q = activeQuestionRef.current;
      if (!q) return;
      if (q.section === 'grammar') {
        setGrammarLeftSec((prev) => Math.max(0, prev - 1));
      } else {
        setReadingLeftSec((prev) => Math.max(0, prev - 1));
      }
      setTimeSpentMap((prev) => ({
        ...prev,
        [q.id]: (prev[q.id] ?? 0) + 1,
      }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paused, submittedRecord]);

  const selectChoice = (questionId: string, choiceIdx: number) => {
    if (submittedRecord) return;
    setAnswers((prev) => ({ ...prev, [questionId]: choiceIdx }));
  };

  const toggleEliminate = (questionId: string, choiceIdx: number) => {
    if (submittedRecord) return;
    setEliminated((prev) => {
      const list = prev[questionId] ?? [];
      const next = list.includes(choiceIdx)
        ? list.filter((i) => i !== choiceIdx)
        : [...list, choiceIdx];
      return { ...prev, [questionId]: next };
    });
  };

  const toggleFlag = (questionId: string) => {
    setFlagged((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const toggleSentenceHighlight = (sentenceKey: string) => {
    const sel = window.getSelection()?.toString().trim();
    if (sel && sel.length >= 2) return;
    setHighlightedSentences((prev) => ({
      ...prev,
      [sentenceKey]: !prev[sentenceKey],
    }));
  };

  const captureTextSelection = (fallbackContext?: string) => {
    const selection = window.getSelection();
    const raw = selection?.toString().trim() ?? '';
    if (!raw || raw.length < 2 || raw.length > 75) return;
    // Only capture English words/idioms (contains at least 2 Latin letters)
    if (!/[A-Za-z]{2,}/.test(raw)) return;

    const cleaned = raw
      .replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, '')
      .replace(/\s+/g, ' ');
    if (cleaned.length < 2) return;

    const q = activeQuestionRef.current;
    const anchorText = selection?.anchorNode?.textContent?.trim() ?? '';
    const context =
      fallbackContext ||
      (anchorText.length > cleaned.length ? anchorText : q?.prompt ?? '');

    const sourceLabel = q
      ? `${q.section === 'grammar' ? '문법' : '독해'} Q${q.number}`
      : '실전 CBT';

    setCapturedVocab({
      term: cleaned,
      meaning: lookupGtelpTerm(cleaned),
      contextSentence: context.replace(/\*\*/g, '').slice(0, 260),
      sourceLabel,
    });
  };

  // Listen to mobile & desktop selection changes inside the exam area
  useEffect(() => {
    let debounceTimer: number | undefined;
    const onSelectionChange = () => {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) return;
        const container = examAreaRef.current;
        if (!container || !sel.anchorNode || !container.contains(sel.anchorNode)) {
          return;
        }
        captureTextSelection();
      }, 220);
    };
    document.addEventListener('selectionchange', onSelectionChange);
    return () => {
      window.clearTimeout(debounceTimer);
      document.removeEventListener('selectionchange', onSelectionChange);
    };
  }, []);

  const handleTouchDoubleTap = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    const now = Date.now();
    const prev = lastTapRef.current;
    const isDoubleTap =
      now - prev.time < 340 &&
      Math.hypot(touch.clientX - prev.x, touch.clientY - prev.y) < 36;
    lastTapRef.current = { time: now, x: touch.clientX, y: touch.clientY };

    if (isDoubleTap) {
      window.setTimeout(() => captureTextSelection(), 80);
    }
  };

  // Keyboard shortcuts: 1-4 select choice, ArrowLeft/ArrowRight navigate, F toggle flag
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (showOmr) {
        if (e.key === 'Escape') setShowOmr(false);
        return;
      }

      const q = activeQuestionRef.current;
      if (!q) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIdx((idx) => Math.min(questions.length - 1, idx + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIdx((idx) => Math.max(0, idx - 1));
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFlag(q.id);
      } else if (!submittedRecord && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        selectChoice(q.id, Number(e.key) - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [questions.length, showOmr, submittedRecord]);

  const handleSubmit = () => {
    const unanswered = questions.length - Object.keys(answers).length;
    if (
      unanswered > 0 &&
      !window.confirm(
        `아직 풀지 않은 문항이 ${unanswered}개 있습니다. 그대로 채점할까요?`
      )
    ) {
      return;
    }

    const attempts: QuestionAttempt[] = questions.map((q) => {
      const sel = answers[q.id] !== undefined ? answers[q.id] : null;
      return {
        questionId: q.id,
        category: q.category,
        section: q.section,
        selectedIndex: sel,
        answerIndex: q.answerIndex,
        isCorrect: sel === q.answerIndex,
        timeSpentSec: timeSpentMap[q.id] ?? 0,
        flagged: Boolean(flagged[q.id]),
      };
    });

    const grammarAttempts = attempts.filter((a) => a.section === 'grammar');
    const readingAttempts = attempts.filter((a) => a.section === 'reading');
    const grammarCorrect = grammarAttempts.filter((a) => a.isCorrect).length;
    const readingCorrect = readingAttempts.filter((a) => a.isCorrect).length;

    const grammarScore =
      grammarAttempts.length > 0
        ? Math.round((grammarCorrect / grammarAttempts.length) * 100)
        : 0;
    const readingScore =
      readingAttempts.length > 0
        ? Math.round((readingCorrect / readingAttempts.length) * 100)
        : 0;

    // For single-section runs, estimate average cleanly using that section + listening
    const effectiveGrammar =
      grammarAttempts.length > 0 ? grammarScore : readingScore;
    const effectiveReading =
      readingAttempts.length > 0 ? readingScore : grammarScore;
    const avgScore =
      Math.round(
        ((effectiveGrammar + effectiveReading + expectedListeningScore) / 3) *
          10
      ) / 10;

    const totalTimeSec = Object.values(timeSpentMap).reduce((a, b) => a + b, 0);

    const record: ExamRecord = {
      id: `rec-${Date.now()}`,
      examSetId: examSet.id,
      examTitle: examSet.title,
      completedAt: new Date().toISOString(),
      grammarCorrect,
      grammarTotal: grammarAttempts.length,
      readingCorrect,
      readingTotal: readingAttempts.length,
      grammarScore,
      readingScore,
      listeningAssumed: expectedListeningScore,
      averageScore: avgScore,
      totalTimeSec,
      attempts,
    };

    setSubmittedRecord(record);
    setShowOmr(false);
    onCompleteExam(record, examSet);
  };

  if (!currentQuestion) {
    return (
      <div className="card">
        <p>표시할 문항이 없습니다.</p>
        <button className="btn btn-primary" onClick={onExitExam}>
          대시보드로 돌아가기
        </button>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const activeTimerSec =
    currentQuestion.section === 'grammar' ? grammarLeftSec : readingLeftSec;

  const liveSim = submittedRecord
    ? calculatePassSimulation(
        submittedRecord.grammarTotal > 0
          ? submittedRecord.grammarCorrect
          : Math.round((submittedRecord.readingScore / 100) * 26),
        submittedRecord.grammarTotal > 0 ? submittedRecord.grammarTotal : 26,
        submittedRecord.readingTotal > 0
          ? submittedRecord.readingCorrect
          : Math.round((submittedRecord.grammarScore / 100) * 28),
        submittedRecord.readingTotal > 0 ? submittedRecord.readingTotal : 28,
        expectedListeningScore
      )
    : null;

  const filteredReviewIndices = questions
    .map((q, i) => ({ q, i }))
    .filter(({ q }) => {
      if (reviewFilter === 'wrong') return answers[q.id] !== q.answerIndex;
      if (reviewFilter === 'flagged') return Boolean(flagged[q.id]);
      return true;
    })
    .map((item) => item.i);

  const evidenceSet = new Set(currentQuestion.evidenceSentenceIds ?? []);

  return (
    <div className="stack-md">
      {/* Sticky CBT Header */}
      <div className="exam-header-bar">
        <div className="row-wrap">
          <button className="btn btn-ghost btn-sm" onClick={onExitExam}>
            <ChevronLeft size={16} /> 나가기
          </button>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{examSet.title}</div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
              {currentQuestion.section === 'grammar' ? '문법 영역' : '독해·어휘 영역'} ·{' '}
              <strong>
                {currentIdx + 1} / {questions.length}
              </strong>{' '}
              (응답 {answeredCount} · 재검토 {flaggedCount})
            </div>
          </div>
        </div>

        <div className="row-wrap">
          {!submittedRecord && (
            <>
              <div className={`timer-chip ${activeTimerSec <= 180 ? 'low' : ''}`}>
                <Clock size={15} />
                <span>
                  {currentQuestion.section === 'grammar' ? '문법' : '독해'}{' '}
                  {formatTimer(activeTimerSec)}
                </span>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPaused((p) => !p)}
                title="타이머 일시정지/재개"
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
                {paused ? '재개' : '정지'}
              </button>
            </>
          )}

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onOpenPdfExport(examSet)}
            title="현재 시험지를 A4 PDF로 다운로드"
          >
            <Download size={14} /> PDF
          </button>

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setShowOmr(true)}
          >
            <Grid size={14} /> OMR 답안지
          </button>

          {!submittedRecord ? (
            <button className="btn btn-emerald btn-sm" onClick={handleSubmit}>
              최종 제출 &amp; 채점
            </button>
          ) : (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                setSubmittedRecord(null);
                setAnswers({});
                setEliminated({});
                setFlagged({});
                setTimeSpentMap({});
                setCurrentIdx(0);
              }}
            >
              <RotateCcw size={14} /> 다시 풀기
            </button>
          )}
        </div>
      </div>

      {/* Post-Submit Summary & Live 65-Point Pass Simulator */}
      {submittedRecord && liveSim && (
        <div className="card" style={{ borderColor: liveSim.passed ? '#a7f3d0' : '#fde68a' }}>
          <div className="row-between" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="card-title">
                <Award size={20} color={liveSim.passed ? '#059669' : '#d97706'} />
                채점 완료 — 예상 3영역 평균 {liveSim.averageScore.toFixed(1)}점
              </h2>
              <p className="card-sub" style={{ marginBottom: 0 }}>
                총 소요 시간 {formatTimer(submittedRecord.totalTimeSec)} · 오답은 오답노트에 자동 저장되었습니다.
              </p>
            </div>
            <span className={`badge ${liveSim.passed ? 'badge-emerald' : 'badge-amber'}`}>
              {liveSim.passed ? '65점 합격 달성!' : `합격까지 ${liveSim.pointsNeededTotal}점 부족`}
            </span>
          </div>

          <div className="grid-3" style={{ gap: 10, marginBottom: 14 }}>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 12 }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>문법 성적</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#2563eb' }}>
                {submittedRecord.grammarTotal > 0
                  ? `${submittedRecord.grammarScore}점 (${submittedRecord.grammarCorrect}/${submittedRecord.grammarTotal})`
                  : '미포함'}
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 12 }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>독해·어휘 성적</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#059669' }}>
                {submittedRecord.readingTotal > 0
                  ? `${submittedRecord.readingScore}점 (${submittedRecord.readingCorrect}/${submittedRecord.readingTotal})`
                  : '미포함'}
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 12 }}>
              <div className="row-between" style={{ fontSize: '0.78rem', color: '#64748b' }}>
                <span>예상 청해 점수</span>
                <strong style={{ color: '#7c3aed' }}>{expectedListeningScore}점</strong>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={2}
                value={expectedListeningScore}
                onChange={(e) => onUpdateExpectedListening(Number(e.target.value))}
                className="slider"
                style={{ marginTop: 8 }}
              />
            </div>
          </div>

          <div className={`prescription-box ${liveSim.passed ? 'pass' : 'fail'}`}>
            {liveSim.prescription}
          </div>

          <div className="row-wrap" style={{ marginTop: 14 }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#475569' }}>
              해설 필터:
            </span>
            {(['all', 'wrong', 'flagged'] as const).map((f) => (
              <button
                key={f}
                className={`chip-toggle ${reviewFilter === f ? 'active' : ''}`}
                onClick={() => {
                  setReviewFilter(f);
                  const firstMatch = questions.findIndex((q) => {
                    if (f === 'wrong') return answers[q.id] !== q.answerIndex;
                    if (f === 'flagged') return Boolean(flagged[q.id]);
                    return true;
                  });
                  if (firstMatch !== -1) setCurrentIdx(firstMatch);
                }}
              >
                {f === 'all'
                  ? `전체 (${questions.length})`
                  : f === 'wrong'
                    ? `오답만 (${questions.filter((q) => answers[q.id] !== q.answerIndex).length})`
                    : `재검토 (${flaggedCount})`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Passage / Question Tab Switcher */}
      {currentPassage && (
        <div className="mobile-cbt-tabs">
          <button
            className={`mobile-cbt-tab ${mobilePane === 'passage' ? 'active' : ''}`}
            onClick={() => setMobilePane('passage')}
          >
            <BookOpen size={14} style={{ verticalAlign: -2, marginRight: 4 }} />
            지문 보기 ({currentPassage.genre})
          </button>
          <button
            className={`mobile-cbt-tab ${mobilePane === 'question' ? 'active' : ''}`}
            onClick={() => setMobilePane('question')}
          >
            <FileText size={14} style={{ verticalAlign: -2, marginRight: 4 }} />
            문제 풀기 (Q{currentQuestion.number})
          </button>
        </div>
      )}

      {/* Main CBT Area: Split-Screen for Reading, Centered Single for Grammar */}
      <div
        ref={examAreaRef}
        className={currentPassage ? 'cbt-split' : 'cbt-single'}
        onMouseUp={() => captureTextSelection()}
        onDoubleClick={() => captureTextSelection()}
        onTouchEnd={handleTouchDoubleTap}
      >
        {/* Left: Reading Passage Pane */}
        {currentPassage && (
          <article
            className={`passage-pane ${
              mobilePane !== 'passage' ? 'mobile-hidden' : ''
            }`}
          >
            <div className="row-between">
              <span className="badge badge-blue">{currentPassage.partLabel}</span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setHighlightedSentences({})}
                title="문장 형광펜 초기화"
              >
                <Highlighter size={14} /> 형광펜 지우기
              </button>
            </div>
            <h2 className="passage-title">{currentPassage.title}</h2>
            {currentPassage.subtitle && (
              <p style={{ margin: '0 0 14px', fontSize: '0.82rem', color: '#64748b' }}>
                {currentPassage.subtitle} · 문장을 클릭하면 형광펜이 표시됩니다.
              </p>
            )}

            {currentPassage.paragraphs.map((sentences, pIdx) => (
              <p className="passage-para" key={`${currentPassage.id}-p-${pIdx}`}>
                {sentences.map((sent, sIdx) => {
                  const key = `${currentPassage.id}-${pIdx}-${sIdx}`;
                  const isHighlighted = Boolean(highlightedSentences[key]);
                  const isEvidence = Boolean(submittedRecord && evidenceSet.has(key));
                  return (
                    <React.Fragment key={key}>
                      <span
                        className={`sentence-span ${
                          isEvidence
                            ? 'evidence'
                            : isHighlighted
                              ? 'highlighted'
                              : ''
                        }`}
                        onClick={() => toggleSentenceHighlight(key)}
                        title="클릭하여 형광펜 표시/해제"
                      >
                        {renderFormattedSentence(sent)}
                      </span>{' '}
                    </React.Fragment>
                  );
                })}
              </p>
            ))}
          </article>
        )}

        {/* Right (or Center): Question Pane */}
        <section
          className={`question-pane ${
            currentPassage && mobilePane !== 'question' ? 'mobile-hidden' : ''
          }`}
        >
          <div className="row-between">
            <div className="row-wrap">
              <span className="badge badge-slate">Q{currentQuestion.number}</span>
              {submittedRecord || showCategoryHint ? (
                <span className="badge badge-blue">{currentQuestion.category}</span>
              ) : (
                <button
                  type="button"
                  className="badge badge-slate"
                  style={{ border: '1px dashed #cbd5e1', cursor: 'pointer' }}
                  onClick={() => setShowCategoryHint(true)}
                  title="실전 모드에서는 유형이 숨겨집니다. 클릭 시 유형 힌트 표시"
                >
                  {currentQuestion.section === 'grammar' ? '문법 (유형 숨김)' : '독해·어휘 (유형 숨김)'}
                </button>
              )}
              {!submittedRecord && showCategoryHint && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: '2px 8px', fontSize: '0.75rem' }}
                  onClick={() => setShowCategoryHint(false)}
                >
                  힌트 숨기기
                </button>
              )}
              {submittedRecord && (
                <span
                  className={`badge ${
                    answers[currentQuestion.id] === currentQuestion.answerIndex
                      ? 'badge-emerald'
                      : 'badge-danger'
                  }`}
                >
                  {answers[currentQuestion.id] === currentQuestion.answerIndex ? (
                    <>
                      <CheckCircle2 size={13} /> 정답
                    </>
                  ) : (
                    <>
                      <XCircle size={13} /> 오답
                    </>
                  )}
                </span>
              )}
            </div>

            <button
              className={`btn btn-sm ${
                flagged[currentQuestion.id] ? 'btn-danger' : 'btn-secondary'
              }`}
              onClick={() => toggleFlag(currentQuestion.id)}
              title="재검토 플래그 (단축키 F)"
            >
              <Flag size={14} />
              {flagged[currentQuestion.id] ? '재검토 표시됨' : '재검토'}
            </button>
          </div>

          <div className="question-prompt">{currentQuestion.prompt}</div>

          <div className="choice-list">
            {currentQuestion.choices.map((choiceText, idx) => {
              const isSelected = answers[currentQuestion.id] === idx;
              const isEliminated = (eliminated[currentQuestion.id] ?? []).includes(
                idx
              );
              const isCorrectChoice =
                Boolean(submittedRecord) && idx === currentQuestion.answerIndex;
              const isWrongSelection =
                Boolean(submittedRecord) &&
                isSelected &&
                idx !== currentQuestion.answerIndex;

              return (
                <div className="choice-row" key={idx}>
                  <button
                    type="button"
                    className={`choice-btn ${isSelected ? 'selected' : ''} ${
                      isEliminated ? 'eliminated' : ''
                    } ${isCorrectChoice ? 'correct' : ''} ${
                      isWrongSelection ? 'wrong' : ''
                    }`}
                    onClick={() => selectChoice(currentQuestion.id, idx)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      toggleEliminate(currentQuestion.id, idx);
                    }}
                  >
                    <span className="choice-letter">{CHOICE_LETTERS[idx]}</span>
                    <span>{choiceText}</span>
                  </button>
                  {!submittedRecord && (
                    <button
                      type="button"
                      className={`strike-btn ${isEliminated ? 'active' : ''}`}
                      onClick={() => toggleEliminate(currentQuestion.id, idx)}
                      title="선택지 소거 (우클릭 가능)"
                      aria-label={`선택지 ${CHOICE_LETTERS[idx]} 소거`}
                    >
                      <EyeOff size={15} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Post-submit Korean 4-Part Evidence-Based Explanation */}
          {submittedRecord && (
            <div className="explain-box">
              <div>
                <span className="formula-pill">핵심 공식 · {currentQuestion.formulaRule}</span>
              </div>
              <div style={{ fontSize: '0.93rem', color: '#0f172a' }}>
                <strong>정답: ({CHOICE_LETTERS[currentQuestion.answerIndex]})</strong>{' '}
                {currentQuestion.choices[currentQuestion.answerIndex]}
              </div>
              {currentQuestion.clueWords && (
                <div
                  style={{
                    fontSize: '0.86rem',
                    background: '#eff6ff',
                    color: '#1e3a8a',
                    padding: '7px 10px',
                    borderRadius: 8,
                    fontWeight: 600,
                  }}
                >
                  <strong>정답 근거 단서:</strong> {currentQuestion.clueWords}
                </div>
              )}
              <div style={{ fontSize: '0.9rem', color: '#1e293b' }}>
                <strong>정답 이유:</strong> {currentQuestion.explanation}
              </div>
              {currentQuestion.distractorAnalysis && (
                <div
                  style={{
                    fontSize: '0.86rem',
                    color: '#7f1d1d',
                    background: '#fef2f2',
                    padding: '8px 10px',
                    borderRadius: 8,
                  }}
                >
                  <strong>오답 소거 분석:</strong> {currentQuestion.distractorAnalysis}
                </div>
              )}
              {currentQuestion.translation && (
                <div
                  style={{
                    fontSize: '0.85rem',
                    color: '#475569',
                    paddingTop: 8,
                    borderTop: '1px dashed #cbd5e1',
                  }}
                >
                  <strong>해석:</strong> {currentQuestion.translation}
                </div>
              )}
              {currentPassage && evidenceSet.size > 0 && (
                <div style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 600 }}>
                  * 지문의 초록색 강조 문장이 정답 근거 문장입니다.
                </div>
              )}
            </div>
          )}

          {/* Navigation Footer */}
          <div className="row-between" style={{ marginTop: 20 }}>
            <button
              className="btn btn-secondary"
              disabled={currentIdx === 0}
              onClick={() => {
                if (submittedRecord && reviewFilter !== 'all') {
                  const pos = filteredReviewIndices.indexOf(currentIdx);
                  if (pos > 0) setCurrentIdx(filteredReviewIndices[pos - 1]);
                  else setCurrentIdx((i) => Math.max(0, i - 1));
                } else {
                  setCurrentIdx((i) => Math.max(0, i - 1));
                }
              }}
            >
              <ChevronLeft size={16} /> 이전 문항
            </button>

            <span style={{ fontSize: '0.84rem', color: '#64748b', fontWeight: 600 }}>
              풀이시간 {timeSpentMap[currentQuestion.id] ?? 0}초
            </span>

            {currentIdx < questions.length - 1 ? (
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (submittedRecord && reviewFilter !== 'all') {
                    const pos = filteredReviewIndices.indexOf(currentIdx);
                    if (pos !== -1 && pos < filteredReviewIndices.length - 1) {
                      setCurrentIdx(filteredReviewIndices[pos + 1]);
                      return;
                    }
                  }
                  setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
                }}
              >
                다음 문항 <ChevronRight size={16} />
              </button>
            ) : !submittedRecord ? (
              <button className="btn btn-emerald" onClick={handleSubmit}>
                최종 제출 &amp; 채점
              </button>
            ) : (
              <button className="btn btn-primary" onClick={onExitExam}>
                대시보드로 이동
              </button>
            )}
          </div>

          <div className="kbd-hint">
            <span>
              <span className="kbd">1</span>–<span className="kbd">4</span> 선택지
            </span>
            <span>
              <span className="kbd">←</span> / <span className="kbd">→</span> 문항 이동
            </span>
            <span>
              <span className="kbd">F</span> 재검토 플래그
            </span>
            <span>단어·숙어 더블탭/드래그: 단어장 저장</span>
          </div>
        </section>
      </div>

      {/* Floating Double-Tap / Drag Vocabulary Capture Bar */}
      {capturedVocab && (
        <div className="vocab-capture-bar no-print">
          <div className="row-between" style={{ marginBottom: 8 }}>
            <div className="row-wrap">
              <span className="badge badge-blue">단어장 스크랩</span>
              <strong style={{ fontSize: '1rem', color: '#0f172a' }}>
                {capturedVocab.term}
              </strong>
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                ({capturedVocab.sourceLabel})
              </span>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setCapturedVocab(null)}
              aria-label="닫기"
            >
              <X size={16} />
            </button>
          </div>

          <div className="row-wrap" style={{ alignItems: 'stretch' }}>
            <input
              className="input"
              style={{ flex: 1, minWidth: 180, padding: '8px 10px', fontSize: '0.88rem' }}
              placeholder="뜻 자동 조회됨 · 직접 입력/수정 가능"
              value={capturedVocab.meaning}
              onChange={(e) =>
                setCapturedVocab((prev) =>
                  prev ? { ...prev, meaning: e.target.value } : null
                )
              }
            />
            <a
              href={`https://en.dict.naver.com/#/search?query=${encodeURIComponent(
                capturedVocab.term
              )}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              네이버 사전
            </a>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                onSaveVocab(capturedVocab);
                setCapturedVocab(null);
              }}
            >
              <Plus size={14} /> 단어장 저장
            </button>
          </div>
        </div>
      )}

      {/* OMR Answer Sheet Modal */}
      {showOmr && (
        <div className="modal-backdrop" onClick={() => setShowOmr(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="row-between" style={{ marginBottom: 14 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>
                  OMR 답안지 ({answeredCount} / {questions.length})
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                  번호를 클릭하면 해당 문항으로 바로 이동합니다. 주황색 점은 재검토 표시입니다.
                </p>
              </div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setShowOmr(false)}
              >
                <X size={18} />
              </button>
            </div>

            {(['grammar', 'reading'] as const).map((sec) => {
              const secQs = questions
                .map((q, idx) => ({ q, idx }))
                .filter(({ q }) => q.section === sec);
              if (secQs.length === 0) return null;

              return (
                <div key={sec} style={{ marginBottom: 18 }}>
                  <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#334155' }}>
                    {sec === 'grammar' ? '문법 (Grammar)' : '독해·어휘 (Reading & Vocab)'} (
                    {secQs.length}문항)
                  </div>
                  <div className="omr-grid">
                    {secQs.map(({ q, idx }) => {
                      const sel = answers[q.id];
                      const isFlagged = Boolean(flagged[q.id]);
                      const isCurrent = idx === currentIdx;
                      return (
                        <button
                          key={q.id}
                          className={`omr-cell ${sel !== undefined ? 'answered' : ''} ${
                            isFlagged ? 'flagged' : ''
                          } ${isCurrent ? 'current' : ''}`}
                          onClick={() => {
                            setCurrentIdx(idx);
                            setShowOmr(false);
                          }}
                        >
                          <span>{q.number}</span>
                          <span style={{ fontSize: '0.75rem', opacity: 0.85 }}>
                            {sel !== undefined ? CHOICE_LETTERS[sel] : '—'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {!submittedRecord && (
              <div className="row-between" style={{ marginTop: 12 }}>
                <span style={{ fontSize: '0.84rem', color: '#64748b' }}>
                  미응답: {questions.length - answeredCount}문항
                </span>
                <button className="btn btn-emerald" onClick={handleSubmit}>
                  지금 최종 제출
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
