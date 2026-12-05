import {
  AppState,
  ExamRecord,
  ExamSet,
  Question,
  QuestionCategory,
  ReadingPassage,
  WrongNoteItem,
} from '../types';
import { ALL_CATEGORIES } from '../data/builtinExam';

const STORAGE_KEY = 'gtelp_65_studio_state_v1';

function defaultTargetDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 21);
  return d.toISOString().slice(0, 10);
}

export function createDefaultState(): AppState {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    targetExamDate: defaultTargetDate(),
    expectedListeningScore: 40,
    records: [],
    wrongNotes: {},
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
    // Keep existing local API keys if backup has empty keys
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
  const targetSum = 195; // 65 * 3 = 195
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

  // Balanced prescription: prioritize grammar first (high ROI in G-TELP), then reading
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
  accuracy: number; // 0..100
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

/**
 * 문법 문항을 매번 새로운 실전 랜덤 순서로 섞되,
 * 가능하면 같은 문법 유형이 연속으로 나오지 않도록 배치합니다.
 */
export function shuffleExamGrammarQuestions(examSet: ExamSet): ExamSet {
  const grammarQs = examSet.questions.filter((q) => q.section === 'grammar');
  const readingQs = examSet.questions.filter((q) => q.section === 'reading');

  if (grammarQs.length <= 1) return examSet;

  // Fisher-Yates shuffle with adjacent-category avoidance (best of 25 tries)
  let bestOrder = [...grammarQs];
  let bestAdjacentDuplicates = Number.POSITIVE_INFINITY;

  for (let attempt = 0; attempt < 25; attempt++) {
    const candidate = [...grammarQs];
    for (let i = candidate.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = candidate[i];
      candidate[i] = candidate[j];
      candidate[j] = tmp;
    }
    let dup = 0;
    for (let i = 1; i < candidate.length; i++) {
      if (candidate[i].category === candidate[i - 1].category) dup += 1;
    }
    if (dup < bestAdjacentDuplicates) {
      bestAdjacentDuplicates = dup;
      bestOrder = candidate;
      if (dup === 0) break;
    }
  }

  const combined = [...bestOrder, ...readingQs].map((q, idx) => ({
    ...q,
    number: idx + 1,
  }));

  return {
    ...examSet,
    id: `${examSet.id}-shuffled-${Date.now()}`,
    questions: combined,
  };
}
