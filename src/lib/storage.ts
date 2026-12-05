import {
  AppState,
  ExamRecord,
  ExamSet,
  Question,
  QuestionCategory,
  ReadingPassage,
  WrongNoteItem,
} from '../types';
import {
  ALL_CATEGORIES,
  ENRICHED_READING_QUESTIONS,
  FULL_GRAMMAR_BANK,
} from '../data/builtinExam';
import { BUILTIN_READING_PASSAGES } from '../data/readingPassages';

const STORAGE_KEY = 'gtelp_65_studio_state_v1';

function defaultTargetDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 21);
  return d.toISOString().slice(0, 10);
}

export function createDefaultState(): AppState {
  return {
    version: 2,
    updatedAt: new Date().toISOString(),
    targetExamDate: defaultTargetDate(),
    expectedListeningScore: 40,
    records: [],
    wrongNotes: {},
    savedVocab: [],
    masteredNonFiniteIds: [],
    aiSets: [],
    aiSettings: {
      provider: 'gemini',
      geminiApiKey: '',
      geminiModel: 'gemini-2.5-flash',
      openaiApiKey: '',
      openaiModel: 'gpt-4o-mini',
    },
    supabaseSettings: {
      url: '',
      anonKey: '',
      enabled: false,
    },
  };
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      aiSettings: {
        ...defaults.aiSettings,
        ...(parsed.aiSettings ?? {}),
      },
      supabaseSettings: {
        ...defaults.supabaseSettings,
        ...(parsed.supabaseSettings ?? {}),
      },
      records: Array.isArray(parsed.records) ? parsed.records : [],
      wrongNotes:
        parsed.wrongNotes && typeof parsed.wrongNotes === 'object'
          ? parsed.wrongNotes
          : {},
      savedVocab: Array.isArray(parsed.savedVocab) ? parsed.savedVocab : [],
      masteredNonFiniteIds: Array.isArray(parsed.masteredNonFiniteIds)
        ? parsed.masteredNonFiniteIds
        : [],
      aiSets: Array.isArray(parsed.aiSets) ? parsed.aiSets : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function exportStateJson(state: AppState): string {
  const safeCopy: AppState = {
    ...state,
    aiSettings: {
      ...state.aiSettings,
      geminiApiKey: '',
      openaiApiKey: '',
    },
  };
  return JSON.stringify(safeCopy, null, 2);
}

export function parseImportedState(raw: string, current: AppState): AppState {
  const parsed = JSON.parse(raw) as Partial<AppState>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('올바른 JSON 백업 파일이 아닙니다.');
  }
  const defaults = createDefaultState();
  return {
    ...defaults,
    ...parsed,
    updatedAt: new Date().toISOString(),
    aiSettings: {
      ...defaults.aiSettings,
      ...(parsed.aiSettings ?? {}),
      geminiApiKey:
        parsed.aiSettings?.geminiApiKey || current.aiSettings.geminiApiKey,
      openaiApiKey:
        parsed.aiSettings?.openaiApiKey || current.aiSettings.openaiApiKey,
    },
    supabaseSettings: {
      ...defaults.supabaseSettings,
      ...(parsed.supabaseSettings ?? {}),
    },
    records: Array.isArray(parsed.records) ? parsed.records : current.records,
    wrongNotes:
      parsed.wrongNotes && typeof parsed.wrongNotes === 'object'
        ? parsed.wrongNotes
        : current.wrongNotes,
    savedVocab: Array.isArray(parsed.savedVocab)
      ? parsed.savedVocab
      : current.savedVocab,
    masteredNonFiniteIds: Array.isArray(parsed.masteredNonFiniteIds)
      ? parsed.masteredNonFiniteIds
      : current.masteredNonFiniteIds,
    aiSets: Array.isArray(parsed.aiSets) ? parsed.aiSets : current.aiSets,
  };
}

export interface PassSimulationResult {
  grammarScore: number;
  readingScore: number;
  listeningScore: number;
  averageScore: number;
  passed: boolean;
  pointsNeededTotal: number;
  extraGrammarQuestionsNeeded: number;
  extraReadingQuestionsNeeded: number;
  canPassWithGrammarReadingOnly: boolean;
  balancedGrammarAdd: number;
  balancedReadingAdd: number;
  prescription: string;
}

export function calculatePassSimulation(
  grammarCorrect: number,
  grammarTotal: number,
  readingCorrect: number,
  readingTotal: number,
  listeningScore: number
): PassSimulationResult {
  const gTotal = Math.max(1, grammarTotal);
  const rTotal = Math.max(1, readingTotal);

  const grammarScore = Math.round((grammarCorrect / gTotal) * 100);
  const readingScore = Math.round((readingCorrect / rTotal) * 100);
  const clampedListening = Math.max(0, Math.min(100, Math.round(listeningScore)));

  const totalThree = grammarScore + readingScore + clampedListening;
  const averageScore = Math.round((totalThree / 3) * 10) / 10;
  const targetSum = 195;
  const pointsNeededTotal = Math.max(0, targetSum - totalThree);
  const passed = averageScore >= 65;

  const grammarPtsPerQ = 100 / gTotal;
  const readingPtsPerQ = 100 / rTotal;

  const grammarRoom = Math.max(0, gTotal - grammarCorrect);
  const readingRoom = Math.max(0, rTotal - readingCorrect);

  const extraGrammarQuestionsNeeded = Math.ceil(pointsNeededTotal / grammarPtsPerQ);
  const extraReadingQuestionsNeeded = Math.ceil(pointsNeededTotal / readingPtsPerQ);

  const maxAdditionalPts =
    grammarRoom * grammarPtsPerQ + readingRoom * readingPtsPerQ;
  const canPassWithGrammarReadingOnly = maxAdditionalPts + 0.001 >= pointsNeededTotal;

  let balancedGrammarAdd = 0;
  let balancedReadingAdd = 0;
  if (!passed && pointsNeededTotal > 0) {
    let rem = pointsNeededTotal;
    const grammarTargetAdd = Math.min(
      grammarRoom,
      Math.ceil((rem * 0.6) / grammarPtsPerQ)
    );
    balancedGrammarAdd = grammarTargetAdd;
    rem = Math.max(0, rem - balancedGrammarAdd * grammarPtsPerQ);

    balancedReadingAdd = Math.min(readingRoom, Math.ceil(rem / readingPtsPerQ));
    rem = Math.max(0, rem - balancedReadingAdd * readingPtsPerQ);

    if (rem > 0 && balancedGrammarAdd < grammarRoom) {
      const moreG = Math.min(
        grammarRoom - balancedGrammarAdd,
        Math.ceil(rem / grammarPtsPerQ)
      );
      balancedGrammarAdd += moreG;
    }
  }

  let prescription = '';
  if (passed) {
    prescription = `축하합니다! 현재 실력 기준 예상 평균 ${averageScore}점으로 65점 합격권입니다. (여유 점수 +${(averageScore - 65).toFixed(1)}점)`;
  } else if (!canPassWithGrammarReadingOnly) {
    const neededListening = Math.max(
      0,
      Math.ceil(targetSum - 200 - clampedListening)
    );
    prescription = `현재 청해 ${clampedListening}점 기준으로는 문법·독해 만점으로도 ${pointsNeededTotal}점이 부족합니다. 문법·독해 극대화와 함께 청해 최소 +${Math.max(1, neededListening)}점 보완이 필요합니다.`;
  } else if (balancedGrammarAdd > 0 && balancedReadingAdd > 0) {
    prescription = `합격까지 총점 ${pointsNeededTotal}점 부족! 단기 고효율 처방: 문법 +${balancedGrammarAdd}문항 & 독해·어휘 +${balancedReadingAdd}문항 추가 정답 시 65점 돌파!`;
  } else if (balancedGrammarAdd > 0) {
    prescription = `합격까지 총점 ${pointsNeededTotal}점 부족! 문법에서 +${balancedGrammarAdd}문항만 더 맞히면 65점 합격입니다.`;
  } else {
    prescription = `합격까지 총점 ${pointsNeededTotal}점 부족! 독해·어휘에서 +${balancedReadingAdd}문항만 더 맞히면 65점 합격입니다.`;
  }

  return {
    grammarScore,
    readingScore,
    listeningScore: clampedListening,
    averageScore,
    passed,
    pointsNeededTotal,
    extraGrammarQuestionsNeeded,
    extraReadingQuestionsNeeded,
    canPassWithGrammarReadingOnly,
    balancedGrammarAdd,
    balancedReadingAdd,
    prescription,
  };
}

export interface CategoryStat {
  category: QuestionCategory;
  total: number;
  correct: number;
  accuracy: number;
  avgTimeSec: number;
}

export function computeCategoryStats(records: ExamRecord[]): CategoryStat[] {
  const map = new Map<
    QuestionCategory,
    { total: number; correct: number; totalTime: number }
  >();

  for (const cat of ALL_CATEGORIES) {
    map.set(cat, { total: 0, correct: 0, totalTime: 0 });
  }

  for (const rec of records) {
    for (const att of rec.attempts) {
      const prev = map.get(att.category) ?? { total: 0, correct: 0, totalTime: 0 };
      prev.total += 1;
      if (att.isCorrect) prev.correct += 1;
      prev.totalTime += att.timeSpentSec;
      map.set(att.category, prev);
    }
  }

  return ALL_CATEGORIES.map((category) => {
    const row = map.get(category) ?? { total: 0, correct: 0, totalTime: 0 };
    return {
      category,
      total: row.total,
      correct: row.correct,
      accuracy: row.total > 0 ? Math.round((row.correct / row.total) * 100) : 0,
      avgTimeSec: row.total > 0 ? Math.round(row.totalTime / row.total) : 0,
    };
  });
}

export function getWeakestCategories(
  records: ExamRecord[],
  count = 3
): QuestionCategory[] {
  const stats = computeCategoryStats(records).filter((s) => s.total > 0);
  if (stats.length === 0) {
    return ['시제', '가정법', '준동사'];
  }
  return [...stats]
    .sort((a, b) => a.accuracy - b.accuracy || b.avgTimeSec - a.avgTimeSec)
    .slice(0, count)
    .map((s) => s.category);
}

export function buildWrongRetryExamSet(
  items: WrongNoteItem[],
  title = '오답노트 집중 복습 세트'
): ExamSet {
  const passagesMap = new Map<string, ReadingPassage>();
  const questions: Question[] = items.map((item, idx) => {
    if (item.passage) {
      passagesMap.set(item.passage.id, item.passage);
    }
    return {
      ...item.question,
      number: idx + 1,
    };
  });

  const grammarCount = questions.filter((q) => q.section === 'grammar').length;
  const readingCount = questions.filter((q) => q.section === 'reading').length;

  return {
    id: `retry-${Date.now()}`,
    title,
    subtitle: `오답 집중 복습 · 총 ${questions.length}문항`,
    source: 'retry',
    createdAt: new Date().toISOString(),
    questions,
    passages: Array.from(passagesMap.values()),
    grammarMinutes: Math.max(5, Math.ceil(grammarCount * 0.8)),
    readingMinutes: Math.max(5, Math.ceil(readingCount * 1.5)),
  };
}

export function computeDDay(targetDateStr: string): number {
  const today = new Date();
  const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const parts = targetDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return 0;
  const targetMid = new Date(parts[0], parts[1] - 1, parts[2]);
  return Math.round((targetMid.getTime() - todayMid.getTime()) / (1000 * 60 * 60 * 24));
}

function pickRandom<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy.slice(0, count);
}

function interleaveWithoutAdjacentCategory(qs: Question[]): Question[] {
  if (qs.length <= 1) return qs;
  let bestOrder = [...qs];
  let bestAdj = Number.POSITIVE_INFINITY;

  for (let attempt = 0; attempt < 40; attempt++) {
    const cand = pickRandom(qs, qs.length);
    let dup = 0;
    for (let i = 1; i < cand.length; i++) {
      if (cand[i].category === cand[i - 1].category) dup += 1;
    }
    if (dup < bestAdj) {
      bestAdj = dup;
      bestOrder = cand;
      if (dup === 0) break;
    }
  }
  return bestOrder;
}

export function shuffleExamGrammarQuestions(examSet: ExamSet): ExamSet {
  const grammarQs = examSet.questions.filter((q) => q.section === 'grammar');
  const readingQs = examSet.questions.filter((q) => q.section === 'reading');
  if (grammarQs.length <= 1) return examSet;

  const interleaved = interleaveWithoutAdjacentCategory(grammarQs);
  const combined = [...interleaved, ...readingQs].map((q, idx) => ({
    ...q,
    number: idx + 1,
  }));

  return {
    ...examSet,
    id: `${examSet.id}-shuffled-${Date.now()}`,
    questions: combined,
  };
}

/**
 * 공식 G-TELP Level 2 출제 비율을 엄수하여 52문항 문제은행에서 실전 기출형 랜덤 26문항을 추출합니다.
 * - 시제 6문항: 6대 진행시제 각 1문항
 * - 가정법 6문항: 가정법 과거 3 + 가정법 과거완료/혼합/도치 3
 * - 준동사 5문항: to부정사 2 + 동명사 2 + 전치사 to+-ing 1
 * - should 생략 3문항, 조동사 2문항, 접속사 2문항, 관계사 2문항
 */
export function generateOfficialRandomExamSet(
  mode: 'full' | 'grammar'
): ExamSet {
  const bank = FULL_GRAMMAR_BANK;

  const tenseSubTypes = [
    '현재진행',
    '과거진행',
    '미래진행',
    '현재완료진행',
    '과거완료진행',
    '미래완료진행',
  ];
  const pickedTenses = tenseSubTypes.flatMap((st) =>
    pickRandom(
      bank.filter((q) => q.category === '시제' && q.subType === st),
      1
    )
  );

  const subPast = pickRandom(
    bank.filter((q) => q.category === '가정법' && q.subType === '가정법과거'),
    3
  );
  const subPastPerf = pickRandom(
    bank.filter((q) => q.category === '가정법' && q.subType !== '가정법과거'),
    3
  );

  const vTo = pickRandom(
    bank.filter((q) => q.category === '준동사' && q.subType === 'to부정사'),
    2
  );
  const vIng = pickRandom(
    bank.filter((q) => q.category === '준동사' && q.subType === '동명사'),
    2
  );
  const vPrep = pickRandom(
    bank.filter((q) => q.category === '준동사' && q.subType === '전치사to+ing'),
    1
  );

  const pickedShould = pickRandom(
    bank.filter((q) => q.category === 'should 생략'),
    3
  );
  const pickedModals = pickRandom(
    bank.filter((q) => q.category === '조동사'),
    2
  );
  const pickedConj = pickRandom(
    bank.filter((q) => q.category === '접속사'),
    2
  );
  const pickedRel = pickRandom(
    bank.filter((q) => q.category === '관계사'),
    2
  );

  const raw26 = [
    ...pickedTenses,
    ...subPast,
    ...subPastPerf,
    ...vTo,
    ...vIng,
    ...vPrep,
    ...pickedShould,
    ...pickedModals,
    ...pickedConj,
    ...pickedRel,
  ];

  const interleavedGrammar = interleaveWithoutAdjacentCategory(raw26);
  const questions = (
    mode === 'full'
      ? [...interleavedGrammar, ...ENRICHED_READING_QUESTIONS]
      : interleavedGrammar
  ).map((q, idx) => ({
    ...q,
    number: idx + 1,
  }));

  return {
    id: `official-random-${mode}-${Date.now()}`,
    title:
      mode === 'full'
        ? 'G-TELP Lv.2 실전 기출형 랜덤 풀세트 (54문항)'
        : 'G-TELP Lv.2 실전 기출형 랜덤 문법 26제',
    subtitle:
      '공식 비율 엄수(시제6·가정법6·준동사5·should3·조동사2·접속사2·관계사2) · 유형 연속 중복 0',
    source: 'random',
    createdAt: new Date().toISOString(),
    questions,
    passages: mode === 'full' ? BUILTIN_READING_PASSAGES : [],
    grammarMinutes: 20,
    readingMinutes: 40,
  };
}
