export type ExamSection = 'grammar' | 'reading';

export type GrammarCategory =
  | '시제'
  | '가정법'
  | 'should 생략'
  | '준동사'
  | '조동사'
  | '접속사'
  | '관계사';

export type ReadingCategory =
  | '독해-주제/목적'
  | '독해-세부정보'
  | '독해-추론'
  | '어휘-동의어';

export type QuestionCategory = GrammarCategory | ReadingCategory;

export type PassageGenre =
  | '인물전기'
  | '시사·과학'
  | '역사·백과'
  | '비즈니스 서신';

export interface ReadingPassage {
  id: string;
  partLabel: string;
  genre: PassageGenre;
  title: string;
  subtitle?: string;
  /** Array of paragraphs; each paragraph is an array of sentences for click-to-highlight */
  paragraphs: string[][];
}

export interface Question {
  id: string;
  number: number;
  section: ExamSection;
  category: QuestionCategory;
  /** Fine-grained sub-type used for exact official quota sampling (e.g. '과거진행', '가정법과거') */
  subType?: string;
  passageId?: string;
  prompt: string;
  targetWord?: string;
  choices: [string, string, string, string];
  answerIndex: number; // 0..3
  formulaRule: string;
  /** Key textual clues inside the prompt or passage that prove the answer */
  clueWords?: string;
  explanation: string;
  /** Explicit per-option elimination analysis for distractors */
  distractorAnalysis?: string;
  translation: string;
  evidenceSentenceIds?: string[]; // e.g. "p1-0-2" (passageId-paraIdx-sentIdx)
}

export interface ExamSet {
  id: string;
  title: string;
  subtitle: string;
  source: 'builtin' | 'ai' | 'retry' | 'random';
  createdAt: string;
  questions: Question[];
  passages: ReadingPassage[];
  grammarMinutes: number;
  readingMinutes: number;
}

export interface QuestionAttempt {
  questionId: string;
  category: QuestionCategory;
  section: ExamSection;
  selectedIndex: number | null;
  answerIndex: number;
  isCorrect: boolean;
  timeSpentSec: number;
  flagged: boolean;
}

export interface ExamRecord {
  id: string;
  examSetId: string;
  examTitle: string;
  completedAt: string;
  grammarCorrect: number;
  grammarTotal: number;
  readingCorrect: number;
  readingTotal: number;
  grammarScore: number; // 0..100
  readingScore: number; // 0..100
  listeningAssumed: number; // 0..100
  averageScore: number; // 0..100
  totalTimeSec: number;
  attempts: QuestionAttempt[];
}

export interface WrongNoteItem {
  question: Question;
  passage?: ReadingPassage;
  wrongCount: number;
  lastWrongAt: string;
  lastSelectedIndex: number | null;
  resolved: boolean;
}

export interface SavedVocabItem {
  id: string;
  term: string;
  meaning: string;
  contextSentence: string;
  sourceLabel: string;
  savedAt: string;
  mastered: boolean;
}

export type NonFiniteGroup =
  | 'to_only'
  | 'ing_only'
  | 'prep_to_ing'
  | 'both_diff'
  | 'obj_to_vs_bare';

export interface NonFiniteVocabItem {
  id: string;
  group: NonFiniteGroup;
  verb: string;
  pattern: 'to V' | 'V-ing' | 'to V / V-ing' | 'O + to V / V원형';
  meaning: string;
  trapNote: string;
  example: string;
  exampleKo: string;
  frequency: '최빈출' | '고빈출' | '함정필수';
}

export type AiProvider = 'gemini' | 'openai';

export interface AiSettings {
  provider: AiProvider;
  geminiApiKey: string;
  geminiModel: string;
  openaiApiKey: string;
  openaiModel: string;
}

export interface SupabaseSettings {
  url: string;
  anonKey: string;
  enabled: boolean;
}

export interface AppState {
  version: number;
  updatedAt: string;
  targetExamDate: string; // YYYY-MM-DD
  expectedListeningScore: number; // 0..100 default 40
  records: ExamRecord[];
  wrongNotes: Record<string, WrongNoteItem>;
  savedVocab: SavedVocabItem[];
  masteredNonFiniteIds: string[];
  aiSets: ExamSet[];
  aiSettings: AiSettings;
  supabaseSettings: SupabaseSettings;
}

export type AppTab =
  | 'dashboard'
  | 'exam'
  | 'vocab'
  | 'wrong'
  | 'ai'
  | 'settings';
