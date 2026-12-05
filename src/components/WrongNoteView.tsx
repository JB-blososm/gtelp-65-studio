import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { QuestionCategory, WrongNoteItem } from '../types';
import { ALL_CATEGORIES } from '../data/builtinExam';

interface WrongNoteViewProps {
  wrongNotes: Record<string, WrongNoteItem>;
  onRetryWrongNotes: (items: WrongNoteItem[]) => void;
  onExportWrongPdf: (items: WrongNoteItem[]) => void;
  onToggleResolved: (questionId: string) => void;
  onDeleteWrongNote: (questionId: string) => void;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const WrongNoteView: React.FC<WrongNoteViewProps> = ({
  wrongNotes,
  onRetryWrongNotes,
  onExportWrongPdf,
  onToggleResolved,
  onDeleteWrongNote,
}) => {
  const [statusFilter, setStatusFilter] = useState<'unresolved' | 'all' | 'resolved'>(
    'unresolved'
  );
  const [categoryFilter, setCategoryFilter] = useState<QuestionCategory | 'all'>('all');
  const [expandedPassageId, setExpandedPassageId] = useState<string | null>(null);

  const allItems = useMemo(
    () =>
      Object.values(wrongNotes).sort(
        (a, b) =>
          new Date(b.lastWrongAt).getTime() - new Date(a.lastWrongAt).getTime()
      ),
    [wrongNotes]
  );

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (statusFilter === 'unresolved' && item.resolved) return false;
      if (statusFilter === 'resolved' && !item.resolved) return false;
      if (categoryFilter !== 'all' && item.question.category !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [allItems, statusFilter, categoryFilter]);

  const unresolvedCount = allItems.filter((i) => !i.resolved).length;

  return (
    <div className="stack-lg">
      <section className="card">
        <div className="row-between">
          <div>
            <h1 className="card-title">
              <RotateCcw size={19} color="#2563eb" /> 오답노트 &amp; 다시 풀기
            </h1>
            <p className="card-sub" style={{ marginBottom: 0 }}>
              틀린 문항이 자동 누적됩니다. CBT 다시 풀기에서 맞히면 자동으로 해결 처리됩니다.
            </p>
          </div>
          <div className="row-wrap">
            <button
              className="btn btn-secondary"
              disabled={filteredItems.length === 0}
              onClick={() => onExportWrongPdf(filteredItems)}
            >
              <Download size={15} /> 오답 PDF 저장
            </button>
            <button
              className="btn btn-primary"
              disabled={filteredItems.length === 0}
              onClick={() => onRetryWrongNotes(filteredItems)}
            >
              <Play size={15} /> 현재 목록 다시 풀기 ({filteredItems.length}문항)
            </button>
          </div>
        </div>

        <div className="row-wrap" style={{ marginTop: 16 }}>
          {(['unresolved', 'all', 'resolved'] as const).map((s) => (
            <button
              key={s}
              className={`chip-toggle ${statusFilter === s ? 'active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === 'unresolved'
                ? `미해결 (${unresolvedCount})`
                : s === 'all'
                  ? `전체 (${allItems.length})`
                  : `해결됨 (${allItems.length - unresolvedCount})`}
            </button>
          ))}

          <select
            className="select"
            style={{ width: 'auto', minWidth: 160, padding: '6px 10px', fontSize: '0.84rem' }}
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as QuestionCategory | 'all')
            }
          >
            <option value="all">모든 유형</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '42px 20px', color: '#64748b' }}>
          {allItems.length === 0
            ? '아직 저장된 오답이 없습니다. 실전 모의고사를 풀고 채점하면 오답이 이곳에 모입니다.'
            : '선택한 필터에 해당하는 오답 문항이 없습니다.'}
        </div>
      ) : (
        <div className="stack-md">
          {filteredItems.map((item) => {
            const q = item.question;
            const isPassageOpen = expandedPassageId === q.id;
            return (
              <article className="card" key={q.id}>
                <div className="row-between" style={{ marginBottom: 10 }}>
                  <div className="row-wrap">
                    <span className="badge badge-blue">{q.category}</span>
                    <span className="badge badge-danger">오답 {item.wrongCount}회</span>
                    {item.resolved && (
                      <span className="badge badge-emerald">
                        <CheckCircle2 size={13} /> 해결 완료
                      </span>
                    )}
                  </div>
                  <div className="row-wrap">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onRetryWrongNotes([item])}
                    >
                      <Play size={13} /> 이 문항 풀기
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => onToggleResolved(q.id)}
                    >
                      {item.resolved ? '미해결로 변경' : '해결 표시'}
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => onDeleteWrongNote(q.id)}
                      title="오답노트에서 삭제"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {item.passage && (
                  <div style={{ marginBottom: 12 }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        setExpandedPassageId(isPassageOpen ? null : q.id)
                      }
                    >
                      <BookOpen size={14} />
                      {isPassageOpen ? '연결 지문 닫기' : `연결 지문 보기 (${item.passage.title})`}
                    </button>
                    {isPassageOpen && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: 14,
                          borderRadius: 12,
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          fontSize: '0.88rem',
                          lineHeight: 1.7,
                        }}
                      >
                        <strong>{item.passage.title}</strong>
                        {item.passage.paragraphs.map((para, idx) => (
                          <p key={idx} style={{ margin: '8px 0 0' }}>
                            {para.join(' ').replace(/\*\*/g, '')}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div style={{ fontWeight: 700, fontSize: '0.98rem', marginBottom: 10 }}>
                  {q.prompt}
                </div>

                <div className="row-wrap" style={{ fontSize: '0.86rem', marginBottom: 10 }}>
                  <span className="badge badge-emerald">
                    정답 ({CHOICE_LETTERS[q.answerIndex]}): {q.choices[q.answerIndex]}
                  </span>
                  {item.lastSelectedIndex !== null && (
                    <span className="badge badge-danger">
                      내 선택 ({CHOICE_LETTERS[item.lastSelectedIndex]}):{' '}
                      {q.choices[item.lastSelectedIndex]}
                    </span>
                  )}
                </div>

                <div className="explain-box" style={{ marginTop: 8 }}>
                  <div>
                    <span className="formula-pill">{q.formulaRule}</span>
                  </div>
                  {q.clueWords && (
                    <div style={{ fontSize: '0.84rem', color: '#1e3a8a', fontWeight: 600 }}>
                      <strong>정답 근거 단서:</strong> {q.clueWords}
                    </div>
                  )}
                  <div style={{ fontSize: '0.88rem', color: '#334155' }}>
                    {q.explanation}
                  </div>
                  {q.distractorAnalysis && (
                    <div style={{ fontSize: '0.84rem', color: '#991b1b' }}>
                      <strong>오답 소거:</strong> {q.distractorAnalysis}
                    </div>
                  )}
                  {q.translation && (
                    <div style={{ fontSize: '0.84rem', color: '#64748b' }}>
                      <strong>해석:</strong> {q.translation}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
