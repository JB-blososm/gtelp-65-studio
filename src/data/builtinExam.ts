import { ExamSet, GrammarCategory, Question, QuestionCategory } from '../types';
import {
  BUILTIN_GRAMMAR_QUESTIONS,
  FULL_GRAMMAR_BANK,
  OFFICIAL_GRAMMAR_QUOTA,
} from './grammarQuestions';
import { BUILTIN_READING_PASSAGES, BUILTIN_READING_QUESTIONS } from './readingPassages';
import { READING_DEEP_NOTES } from './readingDeepNotes';

export const GRAMMAR_CATEGORIES: GrammarCategory[] = [
  '시제',
  '가정법',
  '준동사',
  'should 생략',
  '조동사',
  '접속사',
  '관계사',
];

export const ALL_CATEGORIES: QuestionCategory[] = [
  ...GRAMMAR_CATEGORIES,
  '독해-주제/목적',
  '독해-세부정보',
  '독해-추론',
  '어휘-동의어',
];

export const ENRICHED_READING_QUESTIONS: Question[] =
  BUILTIN_READING_QUESTIONS.map((q) => {
    const deep = READING_DEEP_NOTES[q.id];
    return deep
      ? {
          ...q,
          clueWords: deep.clueWords,
          distractorAnalysis: deep.distractorAnalysis,
        }
      : q;
  });

export const BUILTIN_EXAM_SET: ExamSet = {
  id: 'builtin-mock-01',
  title: 'G-TELP Lv.2 실전 모의고사 1회 풀세트',
  subtitle:
    '공식 비율 문법 26문항(시제6·가정법6·준동사5·should생략3·조동사2·접속사2·관계사2) + 독해·어휘 28문항',
  source: 'builtin',
  createdAt: '2026-01-01T00:00:00.000Z',
  questions: [...BUILTIN_GRAMMAR_QUESTIONS, ...ENRICHED_READING_QUESTIONS],
  passages: BUILTIN_READING_PASSAGES,
  grammarMinutes: 20,
  readingMinutes: 40,
};

export { FULL_GRAMMAR_BANK, OFFICIAL_GRAMMAR_QUOTA };
