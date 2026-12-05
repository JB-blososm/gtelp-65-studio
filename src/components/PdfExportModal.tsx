import React, { useMemo, useState } from 'react';
import { Download, FileText, Printer, RefreshCw, X } from 'lucide-react';
import { ExamSet, Question, ReadingPassage } from '../types';
import { shuffleExamGrammarQuestions } from '../lib/storage';

interface PdfExportModalProps {
  examSet: ExamSet;
  onClose: () => void;
  onToast: (msg: string) => void;
}

type PdfSectionFilter = 'all' | 'grammar' | 'reading';
type PdfAnswerMode = 'questions_with_key' | 'questions_with_explanations' | 'questions_only';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatPassageSentenceHtml(sentence: string): string {
  const escaped = escapeHtml(sentence);
  return escaped.replace(
    /\*\*([^*]+)\*\*/g,
    '<strong style="text-decoration:underline;text-underline-offset:2px;">$1</strong>'
  );
}

function formatPassageSentenceReact(sentence: string): React.ReactNode {
  const parts = sentence.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong
          key={idx}
          style={{ textDecoration: 'underline', textUnderlineOffset: 2 }}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function buildStandaloneHtml(
  title: string,
  subtitle: string,
  grammarQuestions: Question[],
  readingGroups: Array<{ passage?: ReadingPassage; questions: Question[] }>,
  allExportQuestions: Question[],
  answerMode: PdfAnswerMode
): string {
  const grammarHtml =
    grammarQuestions.length > 0
      ? `
      <section class="section-block">
        <h2 class="section-heading">Part I. Grammar (${grammarQuestions.length} Questions)</h2>
        <div class="grammar-grid">
          ${grammarQuestions
            .map(
              (q) => `
            <div class="q-item">
              <div class="q-prompt"><strong>${q.number}.</strong> ${escapeHtml(q.prompt)}</div>
              <ol class="choice-ol">
                ${q.choices
                  .map(
                    (c, idx) =>
                      `<li><span class="opt-letter">(${CHOICE_LETTERS[idx]})</span> ${escapeHtml(c)}</li>`
                  )
                  .join('')}
              </ol>
            </div>`
            )
            .join('')}
        </div>
      </section>`
      : '';

  const readingHtml =
    readingGroups.length > 0
      ? `
      <section class="section-block ${grammarQuestions.length > 0 ? 'page-break' : ''}">
        <h2 class="section-heading">Part II. Reading &amp; Vocabulary</h2>
        ${readingGroups
          .map(
            (group, gIdx) => `
          <div class="reading-group ${gIdx > 0 ? 'page-break' : ''}">
            ${
              group.passage
                ? `
              <div class="passage-box">
                <div class="passage-meta">${escapeHtml(group.passage.partLabel)}</div>
                <h3 class="passage-h3">${escapeHtml(group.passage.title)}</h3>
                ${group.passage.paragraphs
                  .map(
                    (para) =>
                      `<p class="passage-p">${para
                        .map((s) => formatPassageSentenceHtml(s))
                        .join(' ')}</p>`
                  )
                  .join('')}
              </div>`
                : ''
            }
            <div class="reading-q-list">
              ${group.questions
                .map(
                  (q) => `
                <div class="q-item">
                  <div class="q-prompt"><strong>${q.number}.</strong> ${escapeHtml(q.prompt)}</div>
                  <ol class="choice-ol">
                    ${q.choices
                      .map(
                        (c, idx) =>
                          `<li><span class="opt-letter">(${CHOICE_LETTERS[idx]})</span> ${escapeHtml(c)}</li>`
                      )
                      .join('')}
                  </ol>
                </div>`
                )
                .join('')}
            </div>
          </div>`
          )
          .join('')}
      </section>`
      : '';

  const answerKeyHtml =
    answerMode === 'questions_with_key' || answerMode === 'questions_with_explanations'
      ? `
      <section class="section-block page-break">
        <h2 class="section-heading">빠른 정답표 (Answer Key)</h2>
        <div class="key-grid">
          ${allExportQuestions
            .map(
              (q) =>
                `<div class="key-cell"><strong>${q.number}</strong><span>(${CHOICE_LETTERS[q.answerIndex]})</span><em>${escapeHtml(q.category)}</em></div>`
            )
            .join('')}
        </div>
      </section>`
      : '';

  const explanationsHtml =
    answerMode === 'questions_with_explanations'
      ? `
      <section class="section-block page-break">
        <h2 class="section-heading">상세 한국어 공식 해설지</h2>
        ${allExportQuestions
          .map(
            (q) => `
          <div class="exp-item">
            <div class="exp-head">
              <strong>${q.number}번</strong> · 정답 <strong>(${CHOICE_LETTERS[q.answerIndex]}) ${escapeHtml(
                q.choices[q.answerIndex]
              )}</strong> · <span class="cat-tag">${escapeHtml(q.category)}</span>
            </div>
            <div class="exp-rule">공식: ${escapeHtml(q.formulaRule)}</div>
            ${
              q.clueWords
                ? `<div class="exp-rule" style="color:#1e3a8a;">근거 단서: ${escapeHtml(q.clueWords)}</div>`
                : ''
            }
            <div class="exp-body">${escapeHtml(q.explanation)}</div>
            ${
              q.distractorAnalysis
                ? `<div class="exp-trans" style="color:#991b1b;">오답 소거: ${escapeHtml(q.distractorAnalysis)}</div>`
                : ''
            }
            ${
              q.translation
                ? `<div class="exp-trans">해석: ${escapeHtml(q.translation)}</div>`
                : ''
            }
          </div>`
          )
          .join('')}
      </section>`
      : '';

  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)} — G-TELP 65+ Studio 시험지</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;600;700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 14mm 14mm 16mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Noto Sans KR', 'Inter', sans-serif; color: #0f172a; margin: 0; padding: 20px; line-height: 1.55; font-size: 10.5pt; }
    .toolbar { display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 16px; }
    .toolbar button { padding: 8px 14px; border-radius: 8px; border: 1px solid #cbd5e1; background: #2563eb; color: #fff; font-weight: 700; cursor: pointer; }
    .sheet-header { border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; }
    .sheet-title { margin: 0; font-size: 16pt; font-weight: 800; }
    .sheet-sub { margin: 4px 0 0; font-size: 9pt; color: #475569; }
    .section-heading { font-size: 12pt; font-weight: 800; background: #f1f5f9; padding: 6px 10px; border-left: 4px solid #0f172a; margin: 0 0 12px; }
    .grammar-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 20px; }
    .q-item { break-inside: avoid; margin-bottom: 10px; }
    .q-prompt { font-size: 9.8pt; margin-bottom: 5px; }
    .choice-ol { list-style: none; padding: 0; margin: 0; font-size: 9.4pt; }
    .choice-ol li { margin: 2px 0; }
    .opt-letter { font-weight: 700; margin-right: 4px; }
    .passage-box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; background: #f8fafc; margin-bottom: 12px; }
    .passage-meta { font-size: 8.5pt; font-weight: 700; color: #2563eb; }
    .passage-h3 { margin: 4px 0 8px; font-size: 11pt; }
    .passage-p { margin: 0 0 8px; font-size: 9.5pt; line-height: 1.65; }
    .key-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
    .key-cell { border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 8px; display: flex; justify-content: space-between; align-items: center; font-size: 9pt; }
    .key-cell em { font-style: normal; font-size: 7.5pt; color: #64748b; }
    .exp-item { break-inside: avoid; border-bottom: 1px solid #e2e8f0; padding: 8px 0; }
    .exp-head { font-size: 9.6pt; margin-bottom: 3px; }
    .cat-tag { background: #eff6ff; color: #1d4ed8; padding: 1px 6px; border-radius: 4px; font-size: 8pt; font-weight: 700; }
    .exp-rule { font-size: 8.8pt; font-weight: 700; color: #3730a3; margin-bottom: 2px; }
    .exp-body { font-size: 9pt; color: #1e293b; }
    .exp-trans { font-size: 8.6pt; color: #475569; margin-top: 2px; }
    .page-break { page-break-before: always; break-before: page; }
    @media print {
      body { padding: 0; }
      .toolbar { display: none; }
    }
    @media (max-width: 720px) {
      .grammar-grid { grid-template-columns: 1fr; }
      .key-grid { grid-template-columns: repeat(3, 1fr); }
    }
  </style>
</head>
<body>
  <div class="toolbar"><button onclick="window.print()">PDF로 저장 / 인쇄</button></div>
  <header class="sheet-header">
    <div>
      <h1 class="sheet-title">${escapeHtml(title)}</h1>
      <p class="sheet-sub">${escapeHtml(subtitle)} · G-TELP 65+ Studio</p>
    </div>
    <div style="font-size:9pt;text-align:right;color:#475569;">이름: ______________ &nbsp; 점수: _____ / 100</div>
  </header>
  ${grammarHtml}
  ${readingHtml}
  ${answerKeyHtml}
  ${explanationsHtml}
</body>
</html>`;
}

export const PdfExportModal: React.FC<PdfExportModalProps> = ({
  examSet,
  onClose,
  onToast,
}) => {
  const hasGrammar = examSet.questions.some((q) => q.section === 'grammar');
  const hasReading = examSet.questions.some((q) => q.section === 'reading');

  const [sectionFilter, setSectionFilter] = useState<PdfSectionFilter>(
    hasGrammar && hasReading ? 'all' : hasGrammar ? 'grammar' : 'reading'
  );
  const [answerMode, setAnswerMode] = useState<PdfAnswerMode>(
    'questions_with_explanations'
  );
  const [workingSet, setWorkingSet] = useState<ExamSet>(examSet);
  const [shuffled, setShuffled] = useState(false);

  const passageMap = useMemo(() => {
    const map = new Map<string, ReadingPassage>();
    for (const p of workingSet.passages) map.set(p.id, p);
    return map;
  }, [workingSet.passages]);

  const { grammarQuestions, readingGroups, allExportQuestions } = useMemo(() => {
    const rawGrammar =
      sectionFilter === 'reading'
        ? []
        : workingSet.questions.filter((q) => q.section === 'grammar');
    const rawReading =
      sectionFilter === 'grammar'
        ? []
        : workingSet.questions.filter((q) => q.section === 'reading');

    // Renumber sequentially 1..N for the exported exam sheet
    let num = 1;
    const gList = rawGrammar.map((q) => ({ ...q, number: num++ }));

    const groupsMap = new Map<
      string,
      { passage?: ReadingPassage; questions: Question[] }
    >();
    for (const q of rawReading) {
      const key = q.passageId ?? '__no_passage__';
      const entry = groupsMap.get(key) ?? {
        passage: q.passageId ? passageMap.get(q.passageId) : undefined,
        questions: [],
      };
      entry.questions.push({ ...q, number: num++ });
      groupsMap.set(key, entry);
    }

    const rGroups = Array.from(groupsMap.values());
    const allQs = [...gList, ...rGroups.flatMap((g) => g.questions)];

    return {
      grammarQuestions: gList,
      readingGroups: rGroups,
      allExportQuestions: allQs,
    };
  }, [workingSet, sectionFilter, passageMap]);

  const handleShuffleGrammar = () => {
    setWorkingSet(shuffleExamGrammarQuestions(examSet));
    setShuffled(true);
    onToast('PDF 시험지의 문법 문항 순서를 랜덤 셔플했습니다.');
  };

  const handlePrintPdf = () => {
    window.requestAnimationFrame(() => {
      window.print();
    });
  };

  const handleDownloadHtml = () => {
    const html = buildStandaloneHtml(
      workingSet.title,
      `${allExportQuestions.length}문항${shuffled ? ' · 문법 랜덤 셔플' : ''}`,
      grammarQuestions,
      readingGroups,
      allExportQuestions,
      answerMode
    );
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gtelp-65-studio-${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('오프라인 인쇄용 HTML 시험지 파일을 다운로드했습니다.');
  };

  return (
    <>
      {/* On-screen Modal */}
      <div className="modal-backdrop no-print" onClick={onClose}>
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="row-between" style={{ marginBottom: 14 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText size={18} color="#2563eb" /> PDF 시험지 다운로드
              </h3>
              <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                {workingSet.title} · 선택 문항 총 {allExportQuestions.length}문항
              </p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={onClose}>
              <X size={18} />
            </button>
          </div>

          <div className="stack-md">
            {/* Section Filter */}
            {hasGrammar && hasReading && (
              <div className="field">
                <label>포함 영역</label>
                <div className="row-wrap">
                  {(
                    [
                      ['all', `전체 (${examSet.questions.length}문항)`],
                      [
                        'grammar',
                        `문법만 (${examSet.questions.filter((q) => q.section === 'grammar').length}문항)`,
                      ],
                      [
                        'reading',
                        `독해·어휘만 (${examSet.questions.filter((q) => q.section === 'reading').length}문항)`,
                      ],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      className={`chip-toggle ${sectionFilter === val ? 'active' : ''}`}
                      onClick={() => setSectionFilter(val)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Answer Mode */}
            <div className="field">
              <label>정답 및 해설 포함 방식</label>
              <div className="stack-md" style={{ gap: 8 }}>
                {(
                  [
                    [
                      'questions_with_explanations',
                      '문제지 + 빠른 정답표 + 한국어 공식 해설지 (추천)',
                    ],
                    [
                      'questions_with_key',
                      '문제지 + 마지막 장 빠른 정답표만 포함',
                    ],
                    ['questions_only', '실전 문제지만 출력 (정답 미포함)'],
                  ] as const
                ).map(([val, label]) => (
                  <label
                    key={val}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '9px 12px',
                      borderRadius: 10,
                      border: `1.5px solid ${
                        answerMode === val ? '#2563eb' : '#e2e8f0'
                      }`,
                      background: answerMode === val ? '#eff6ff' : '#fff',
                      cursor: 'pointer',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                    }}
                  >
                    <input
                      type="radio"
                      name="pdfAnswerMode"
                      checked={answerMode === val}
                      onChange={() => setAnswerMode(val)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Grammar Shuffle Button */}
            {hasGrammar && sectionFilter !== 'reading' && (
              <div
                className="row-between"
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                }}
              >
                <span style={{ fontSize: '0.84rem', color: '#334155', fontWeight: 600 }}>
                  문법 배치: {shuffled ? '랜덤 셔플 적용됨 (유형 혼합)' : '실전 기출 혼합 배열'}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleShuffleGrammar}
                >
                  <RefreshCw size={13} /> 순서 새로 섞기
                </button>
              </div>
            )}

            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: '#eff6ff',
                color: '#1e3a8a',
                fontSize: '0.82rem',
                lineHeight: 1.5,
              }}
            >
              <strong>PDF 저장 안내:</strong> 아래 <strong>PDF로 저장 / 인쇄</strong> 버튼을 누른 뒤
              인쇄 창에서 대상(프린터)을 <strong>&ldquo;PDF로 저장&rdquo;</strong>으로 선택하면
              PC와 모바일 Chrome 모두에서 한글·영문이 선명한 A4 벡터 PDF 파일로 저장됩니다.
            </div>

            <div className="row-wrap" style={{ justifyContent: 'flex-end', marginTop: 4 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleDownloadHtml}
              >
                <Download size={15} /> 오프라인 HTML 저장
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handlePrintPdf}
              >
                <Printer size={15} /> PDF로 저장 / 인쇄 (A4)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden on screen, visible exclusively during @media print */}
      <div className="print-only-sheet" aria-hidden="true">
        <header className="ps-header">
          <div>
            <h1 className="ps-title">{workingSet.title}</h1>
            <p className="ps-sub">
              G-TELP 65+ Studio · 총 {allExportQuestions.length}문항
              {shuffled ? ' (문법 랜덤 셔플)' : ' (실전 기출 혼합)'}
            </p>
          </div>
          <div className="ps-meta">이름: ____________ &nbsp; 점수: _____ / 100</div>
        </header>

        {grammarQuestions.length > 0 && (
          <section className="ps-section">
            <h2 className="ps-section-title">
              Part I. Grammar ({grammarQuestions.length} Questions)
            </h2>
            <div className="ps-grammar-grid">
              {grammarQuestions.map((q) => (
                <div className="ps-q" key={q.id}>
                  <div className="ps-q-prompt">
                    <strong>{q.number}.</strong> {q.prompt}
                  </div>
                  <ol className="ps-choices">
                    {q.choices.map((choice, idx) => (
                      <li key={idx}>
                        <strong>({CHOICE_LETTERS[idx]})</strong> {choice}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </section>
        )}

        {readingGroups.length > 0 && (
          <section
            className={`ps-section ${
              grammarQuestions.length > 0 ? 'ps-page-break' : ''
            }`}
          >
            <h2 className="ps-section-title">Part II. Reading &amp; Vocabulary</h2>
            {readingGroups.map((group, gIdx) => (
              <div
                key={group.passage?.id ?? `g-${gIdx}`}
                className={gIdx > 0 ? 'ps-page-break' : ''}
              >
                {group.passage && (
                  <div className="ps-passage">
                    <div className="ps-passage-label">{group.passage.partLabel}</div>
                    <h3 className="ps-passage-title">{group.passage.title}</h3>
                    {group.passage.paragraphs.map((para, pIdx) => (
                      <p className="ps-passage-p" key={pIdx}>
                        {para.map((sent, sIdx) => (
                          <React.Fragment key={sIdx}>
                            {formatPassageSentenceReact(sent)}{' '}
                          </React.Fragment>
                        ))}
                      </p>
                    ))}
                  </div>
                )}

                <div>
                  {group.questions.map((q) => (
                    <div className="ps-q" key={q.id}>
                      <div className="ps-q-prompt">
                        <strong>{q.number}.</strong> {q.prompt}
                      </div>
                      <ol className="ps-choices">
                        {q.choices.map((choice, idx) => (
                          <li key={idx}>
                            <strong>({CHOICE_LETTERS[idx]})</strong> {choice}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {(answerMode === 'questions_with_key' ||
          answerMode === 'questions_with_explanations') && (
          <section className="ps-section ps-page-break">
            <h2 className="ps-section-title">빠른 정답표 (Answer Key)</h2>
            <div className="ps-key-grid">
              {allExportQuestions.map((q) => (
                <div className="ps-key-cell" key={q.id}>
                  <strong>{q.number}</strong>
                  <span>({CHOICE_LETTERS[q.answerIndex]})</span>
                  <small>{q.category}</small>
                </div>
              ))}
            </div>
          </section>
        )}

        {answerMode === 'questions_with_explanations' && (
          <section className="ps-section ps-page-break">
            <h2 className="ps-section-title">상세 한국어 공식 해설지</h2>
            {allExportQuestions.map((q) => (
              <div className="ps-exp" key={q.id}>
                <div className="ps-exp-head">
                  <strong>{q.number}번</strong> · 정답{' '}
                  <strong>
                    ({CHOICE_LETTERS[q.answerIndex]}) {q.choices[q.answerIndex]}
                  </strong>{' '}
                  · <span className="ps-exp-cat">{q.category}</span>
                </div>
                <div className="ps-exp-rule">핵심 공식: {q.formulaRule}</div>
                {q.clueWords && (
                  <div className="ps-exp-rule" style={{ color: '#1e3a8a' }}>
                    정답 근거 단서: {q.clueWords}
                  </div>
                )}
                <div className="ps-exp-body">{q.explanation}</div>
                {q.distractorAnalysis && (
                  <div className="ps-exp-trans" style={{ color: '#991b1b' }}>
                    오답 소거 분석: {q.distractorAnalysis}
                  </div>
                )}
                {q.translation && (
                  <div className="ps-exp-trans">해석: {q.translation}</div>
                )}
              </div>
            ))}
          </section>
        )}
      </div>
    </>
  );
};
