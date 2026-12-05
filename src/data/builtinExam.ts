import { ExamSet, GrammarCategory, QuestionCategory } from '../types';
import { BUILTIN_GRAMMAR_QUESTIONS } from './grammarQuestions';
import { BUILTIN_READING_PASSAGES, BUILTIN_READING_QUESTIONS } from './readingPassages';

export const GRAMMAR_CATEGORIES: GrammarCategory[] = [
  '시제',
  '가정법',
  'should 생략',
  '준동사',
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

export const BUILTIN_EXAM_SET: ExamSet = {
  id: 'builtin-mock-01',
  title: 'G-TELP Lv.2 실전 모의고사 1회 풀세트',
  subtitle: '문법 26문항(20분) + 독해·어휘 4지문 28문항(40분) · 65점 돌파 실전형',
  source: 'builtin',
  createdAt: '2026-01-01T00:00:00.000Z',
  questions: [...BUILTIN_GRAMMAR_QUESTIONS, ...BUILTIN_READING_QUESTIONS],
  passages: BUILTIN_READING_PASSAGES,
  grammarMinutes: 20,
  readingMinutes: 40,
};
