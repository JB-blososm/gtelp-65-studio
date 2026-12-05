import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Clock,
  Download,
  Play,
  RefreshCw,
  Sliders,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { AppState, ExamSet } from '../types';
import {
  BUILTIN_EXAM_SET,
  OFFICIAL_GRAMMAR_QUOTA,
} from '../data/builtinExam';
import {
  calculatePassSimulation,
  computeCategoryStats,
  computeDDay,
} from '../lib/storage';

interface DashboardViewProps {
  state: AppState;
  onUpdateTargetDate: (date: string) => void;
  onUpdateExpectedListening: (score: number) => void;
  onStartExam: (
    examSet: ExamSet,
    mode: 'full' | 'grammar' | 'reading',
    shuffleGrammar?: boolean
  ) => void;
  onStartOfficialRandom: (mode: 'full' | 'grammar') => void;
  onOpenPdfExport: (examSet: ExamSet) => void;
  onGoToVocab: () => void;
  onGoToAiSniper: () => void;
  onGoToWrongNotes: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  onUpdateTargetDate,
  onUpdateExpectedListening,
  onStartExam,
  onStartOfficialRandom,
  onOpenPdfExport,
  onGoToVocab,
  onGoToAiSniper,
  onGoToWrongNotes,
}) => {
  const latestRecord = state.records[state.records.length - 1] ?? null;

  // Allow user to tweak grammar/reading counts in simulator independently, seeded from latest record
  const [simGrammarCorrect, setSimGrammarCorrect] = useState<number>(
    latestRecord && latestRecord.grammarTotal > 0
      ? Math.round((latestRecord.grammarCorrect / latestRecord.grammarTotal) * 26)
      : 19
  );
  const [simReadingCorrect, setSimReadingCorrect] = useState<number>(
    latestRecord && latestRecord.readingTotal > 0
      ? Math.round((latestRecord.readingCorrect / latestRecord.readingTotal) * 28)
      : 18
  );

  const sim = useMemo(
    () =>
      calculatePassSimulation(
        simGrammarCorrect,
        26,
        simReadingCorrect,
        28,
        state.expectedListeningScore
      ),
    [simGrammarCorrect, simReadingCorrect, state.expectedListeningScore]
  );

  const dDay = computeDDay(state.targetExamDate);
  const dDayText =
    dDay > 0 ? `D-${dDay}` : dDay === 0 ? 'D-Day' : `D+${Math.abs(dDay)}`;

  const categoryStats = useMemo(
    () => computeCategoryStats(state.records),
    [state.records]
  );

  const unresolvedWrongCount = useMemo(
    () =>
      Object.values(state.wrongNotes).filter((item) => !item.resolved).length,
    [state.wrongNotes]
  );

  // SVG semi-circle gauge math (r = 76, semi-circumference = PI * 76 ≈ 238.76)
  const radius = 76;
  const semiCircumference = Math.PI * radius;
  const clampedAvg = Math.max(0, Math.min(100, sim.averageScore));
  const dashOffset = semiCircumference * (1 - clampedAvg / 100);
  const gaugeColor = sim.passed
    ? '#059669'
    : sim.averageScore >= 58
      ? '#d97706'
      : '#dc2626';

  return (
    <div className="stack-lg">
      {/* Hero Section */}
      <section className="hero-banner">
        <div className="row-between">
          <div>
            <span className="badge badge-blue" style={{ background: 'rgba(59,130,246,0.22)', color: '#bfdbfe' }}>
              G-TELP Level 2 · 65점 단기 합격 스튜디오
            </span>
            <h1 style={{ marginTop: 10 }}>실전 CBT 모의고사 &amp; 65점 합격 처방전</h1>
            <p>
              문법 26문항(7대 공식) + 독해·어휘 4지문 28문항 풀세트로 실전 감각을 익히고,
              취약 유형만 AI로 집중 저격하세요.
            </p>
          </div>
          <div
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.16)',
              borderRadius: 16,
              padding: '12px 16px',
              minWidth: 185,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#cbd5e1' }}>
              <Calendar size={14} /> 목표 시험일
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1.2, margin: '4px 0 8px' }}>
              {dDayText}
            </div>
            <input
              type="date"
              value={state.targetExamDate}
              onChange={(e) => onUpdateTargetDate(e.target.value)}
              style={{
                width: '100%',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(15,23,42,0.55)',
                color: '#fff',
                padding: '5px 8px',
                fontSize: '0.8rem',
              }}
            />
          </div>
        </div>

        <div className="row-wrap">
          <button
            className="btn btn-emerald"
            onClick={() => onStartOfficialRandom('full')}
          >
            <RefreshCw size={16} /> 기출 비율 랜덤 풀세트 (54문항 · 60분)
          </button>
          <button
            className="btn btn-primary"
            onClick={() => onStartOfficialRandom('grammar')}
            title="52문항 문제은행에서 공식 비율(시제6·가정법6·준동사5·should3·조동사2·접속사2·관계사2)로 매회 새 26문항 출제"
          >
            <Zap size={16} /> 기출 비율 랜덤 문법 26제 (20분)
          </button>
          <button
            className="btn btn-secondary"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.22)' }}
            onClick={() => onStartExam(BUILTIN_EXAM_SET, 'full', false)}
          >
            <Play size={15} /> 기본 1회차 고정 풀세트
          </button>
          <button
            className="btn btn-secondary"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.22)' }}
            onClick={() => onStartExam(BUILTIN_EXAM_SET, 'reading', false)}
          >
            <BookOpen size={16} /> 독해·어휘 28문항만 (40분)
          </button>
          <button
            className="btn btn-secondary"
            style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', borderColor: 'rgba(255,255,255,0.34)' }}
            onClick={() => onOpenPdfExport(BUILTIN_EXAM_SET)}
          >
            <Download size={15} /> PDF 시험지 다운로드
          </button>
          <button
            className="btn btn-secondary"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.22)' }}
            onClick={onGoToVocab}
          >
            단어장 · 준동사 ({state.savedVocab.length})
          </button>
          <button
            className="btn btn-secondary"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.22)' }}
            onClick={onGoToWrongNotes}
          >
            오답노트 ({unresolvedWrongCount})
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
            paddingTop: 10,
            borderTop: '1px solid rgba(255,255,255,0.14)',
            fontSize: '0.78rem',
            color: '#cbd5e1',
          }}
        >
          <strong style={{ color: '#fff' }}>공식 문법 26문항 출제 비율 엄수:</strong>
          {(Object.entries(OFFICIAL_GRAMMAR_QUOTA) as Array<[string, number]>).map(
            ([cat, cnt]) => (
              <span
                key={cat}
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  padding: '2px 8px',
                  borderRadius: 999,
                }}
              >
                {cat} {cnt}
              </span>
            )
          )}
        </div>
      </section>

      {/* Row 1: Pass Gauge + 65-Point Pass Simulator */}
      <section className="grid-2">
        {/* Gauge Card */}
        <div className="card">
          <div className="row-between">
            <div>
              <h2 className="card-title">
                <Target size={18} color="#2563eb" /> 65점 합격 예측 게이지
              </h2>
              <p className="card-sub">
                {latestRecord
                  ? `최근 응시 기록(${new Date(latestRecord.completedAt).toLocaleDateString('ko-KR')}) + 시뮬레이터 연동`
                  : '아직 응시 기록이 없어 기본 예측값으로 표시 중입니다.'}
              </p>
            </div>
            <span className={`badge ${sim.passed ? 'badge-emerald' : 'badge-amber'}`}>
              {sim.passed ? '65점 합격권' : `${sim.pointsNeededTotal}점 부족`}
            </span>
          </div>

          <div className="gauge-wrap">
            <svg viewBox="0 0 200 122" style={{ width: '100%', maxWidth: 255 }}>
              {/* Background Track */}
              <path
                d="M 24 104 A 76 76 0 0 1 176 104"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="16"
                strokeLinecap="round"
              />
              {/* Active Arc */}
              <path
                d="M 24 104 A 76 76 0 0 1 176 104"
                fill="none"
                stroke={gaugeColor}
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={semiCircumference}
                strokeDashoffset={dashOffset}
              />
              {/* 65-point threshold tick (65% of 180 deg = 117 deg from left) */}
              <line
                x1="134.5"
                y1="26"
                x2="139"
                y2="17"
                stroke="#0f172a"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <text
                x="146"
                y="18"
                fontSize="10"
                fontWeight="700"
                fill="#0f172a"
              >
                65점
              </text>
              <text
                x="100"
                y="84"
                textAnchor="middle"
                fontSize="30"
                fontWeight="800"
                fill="#0f172a"
              >
                {sim.averageScore.toFixed(1)}
              </text>
              <text
                x="100"
                y="104"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#64748b"
              >
                3영역 예상 평균 / 100
              </text>
            </svg>
          </div>

          <div className="grid-3" style={{ gap: 10, marginTop: 8 }}>
            <div style={{ background: '#f8fafc', borderRadius: 12, padding: 12, textAlign: 'center' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>문법 (26)</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#2563eb' }}>{sim.grammarScore}점</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{simGrammarCorrect}/26 정답</div>
            </div>
            <div style={{ background: '#f8fafc', borderRadius: 12, padding: 12, textAlign: 'center' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>청해 (예상)</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#7c3aed' }}>{sim.listeningScore}점</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>슬라이더 기준</div>
            </div>
            <div style={{ background: '#f8fafc', borderRadius: 12, padding: 12, textAlign: 'center' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>독해·어휘 (28)</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#059669' }}>{sim.readingScore}점</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{simReadingCorrect}/28 정답</div>
            </div>
          </div>
        </div>

        {/* 65-Point Pass Simulator Card */}
        <div className="card">
          <div className="row-between">
            <div>
              <h2 className="card-title">
                <Sliders size={18} color="#2563eb" /> 65점 합격 시뮬레이터
              </h2>
              <p className="card-sub">
                예상 청해 점수(기본 40점)와 문법/독해 정답 수를 조절해 합격 처방전을 확인하세요.
              </p>
            </div>
            {latestRecord && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setSimGrammarCorrect(
                    latestRecord.grammarTotal > 0
                      ? Math.round((latestRecord.grammarCorrect / latestRecord.grammarTotal) * 26)
                      : 19
                  );
                  setSimReadingCorrect(
                    latestRecord.readingTotal > 0
                      ? Math.round((latestRecord.readingCorrect / latestRecord.readingTotal) * 28)
                      : 18
                  );
                }}
              >
                최근 성적 반영
              </button>
            )}
          </div>

          <div className="stack-md">
            <div className="field">
              <div className="row-between">
                <label>예상 청해 점수 (Listening)</label>
                <strong style={{ color: '#7c3aed' }}>{state.expectedListeningScore}점</strong>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={2}
                value={state.expectedListeningScore}
                onChange={(e) => onUpdateExpectedListening(Number(e.target.value))}
                className="slider"
              />
            </div>

            <div className="field">
              <div className="row-between">
                <label>문법 정답 문항 수 (26문항 중)</label>
                <strong style={{ color: '#2563eb' }}>
                  {simGrammarCorrect}문항 ({sim.grammarScore}점)
                </strong>
              </div>
              <input
                type="range"
                min={0}
                max={26}
                step={1}
                value={simGrammarCorrect}
                onChange={(e) => setSimGrammarCorrect(Number(e.target.value))}
                className="slider"
              />
            </div>

            <div className="field">
              <div className="row-between">
                <label>독해·어휘 정답 문항 수 (28문항 중)</label>
                <strong style={{ color: '#059669' }}>
                  {simReadingCorrect}문항 ({sim.readingScore}점)
                </strong>
              </div>
              <input
                type="range"
                min={0}
                max={28}
                step={1}
                value={simReadingCorrect}
                onChange={(e) => setSimReadingCorrect(Number(e.target.value))}
                className="slider"
              />
            </div>

            <div className={`prescription-box ${sim.passed ? 'pass' : 'fail'}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <Award size={16} /> 실시간 합격 처방전
              </div>
              <div>{sim.prescription}</div>
              {!sim.passed && sim.canPassWithGrammarReadingOnly && (
                <div style={{ fontSize: '0.82rem', fontWeight: 500, marginTop: 6 }}>
                  • 문법 단독 보완 시: +{sim.extraGrammarQuestionsNeeded}문항 필요 &nbsp;|&nbsp;
                  독해 단독 보완 시: +{sim.extraReadingQuestionsNeeded}문항 필요
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: Score Trend Chart + Category Analysis */}
      <section className="grid-2">
        {/* Score Trend */}
        <div className="card">
          <h2 className="card-title">
            <BarChart3 size={18} color="#2563eb" /> 점수 추이 그래프
          </h2>
          <p className="card-sub">
            모의고사 응시 회차별 3영역 예상 평균(청해 반영)과 65점 합격선 추이입니다.
          </p>

          {state.records.length === 0 ? (
            <div
              style={{
                padding: '36px 16px',
                textAlign: 'center',
                background: '#f8fafc',
                borderRadius: 14,
                color: '#64748b',
                fontSize: '0.9rem',
              }}
            >
              아직 완료된 응시 기록이 없습니다.<br />
              위에서 모의고사를 1회 풀면 점수 추이 그래프가 자동으로 그려집니다.
            </div>
          ) : (
            <div>
              <ScoreTrendSvg records={state.records.slice(-8)} />
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[...state.records]
                  .reverse()
                  .slice(0, 4)
                  .map((rec) => (
                    <div
                      key={rec.id}
                      className="row-between"
                      style={{
                        padding: '8px 12px',
                        borderRadius: 10,
                        background: '#f8fafc',
                        fontSize: '0.84rem',
                      }}
                    >
                      <div>
                        <strong>{rec.examTitle}</strong>
                        <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                          {new Date(rec.completedAt).toLocaleString('ko-KR')}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span
                          className={`badge ${
                            rec.averageScore >= 65 ? 'badge-emerald' : 'badge-amber'
                          }`}
                        >
                          평균 {rec.averageScore.toFixed(1)}점
                        </span>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                          문 {rec.grammarScore} · 독 {rec.readingScore} · 청 {rec.listeningAssumed}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Category Accuracy & Time Analysis */}
        <div className="card">
          <div className="row-between">
            <div>
              <h2 className="card-title">
                <Clock size={18} color="#2563eb" /> 유형별 정답률 &amp; 풀이시간 분석
              </h2>
              <p className="card-sub">
                7대 문법 공식과 독해·어휘 유형별 약점을 한눈에 확인하세요.
              </p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={onGoToAiSniper}>
              <Sparkles size={14} /> AI 취약 저격
            </button>
          </div>

          <div>
            {categoryStats.map((stat) => {
              const fillColor =
                stat.total === 0
                  ? '#cbd5e1'
                  : stat.accuracy >= 80
                    ? '#059669'
                    : stat.accuracy >= 60
                      ? '#d97706'
                      : '#dc2626';

              return (
                <div className="cat-row" key={stat.category}>
                  <div className="row-between" style={{ fontSize: '0.86rem' }}>
                    <span style={{ fontWeight: 700 }}>{stat.category}</span>
                    <span style={{ color: '#475569', fontSize: '0.82rem' }}>
                      {stat.total > 0 ? (
                        <>
                          <strong style={{ color: fillColor }}>{stat.accuracy}%</strong> ({stat.correct}/
                          {stat.total}) · 평균 {stat.avgTimeSec}초
                        </>
                      ) : (
                        '미응시'
                      )}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${stat.total > 0 ? Math.max(4, stat.accuracy) : 0}%`,
                        backgroundColor: fillColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

const ScoreTrendSvg: React.FC<{ records: AppState['records'] }> = ({ records }) => {
  const width = 460;
  const height = 180;
  const padX = 36;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const yFor = (score: number) =>
    padY + innerH - (Math.max(0, Math.min(100, score)) / 100) * innerH;
  const xFor = (i: number) =>
    records.length <= 1
      ? padX + innerW / 2
      : padX + (i / (records.length - 1)) * innerW;

  const points = records.map((r, i) => `${xFor(i)},${yFor(r.averageScore)}`).join(' ');
  const passY = yFor(65);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line
            x1={padX}
            y1={yFor(v)}
            x2={width - padX}
            y2={yFor(v)}
            stroke="#e2e8f0"
            strokeWidth="1"
          />
          <text x={6} y={yFor(v) + 4} fontSize="10" fill="#64748b">
            {v}
          </text>
        </g>
      ))}
      {/* 65-point pass line */}
      <line
        x1={padX}
        y1={passY}
        x2={width - padX}
        y2={passY}
        stroke="#059669"
        strokeWidth="1.5"
        strokeDasharray="5 4"
      />
      <text x={width - padX + 4} y={passY + 4} fontSize="10" fontWeight="700" fill="#059669">
        65
      </text>

      {records.length > 1 && (
        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={points}
        />
      )}

      {records.map((r, i) => (
        <g key={r.id}>
          <circle
            cx={xFor(i)}
            cy={yFor(r.averageScore)}
            r="5"
            fill={r.averageScore >= 65 ? '#059669' : '#2563eb'}
            stroke="#ffffff"
            strokeWidth="2"
          />
          <text
            x={xFor(i)}
            y={yFor(r.averageScore) - 10}
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="#0f172a"
          >
            {r.averageScore.toFixed(0)}
          </text>
          <text
            x={xFor(i)}
            y={height - 3}
            textAnchor="middle"
            fontSize="10"
            fill="#64748b"
          >
            {i + 1}회
          </text>
        </g>
      ))}
    </svg>
  );
};
