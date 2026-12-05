import {
  AiSettings,
  ExamSet,
  Question,
  QuestionCategory,
  ReadingPassage,
} from '../types';

export interface AiGenerationRequest {
  mode: 'sniper' | 'custom' | 'official_grammar_26';
  title: string;
  categories: QuestionCategory[];
  questionCount: number;
  includeReadingPassage: boolean;
  difficulty: 'standard' | 'intensive';
}

interface RawAiQuestion {
  section?: 'grammar' | 'reading';
  category?: string;
  passageId?: string;
  prompt?: string;
  targetWord?: string;
  choices?: string[];
  answerIndex?: number;
  formulaRule?: string;
  clueWords?: string;
  explanation?: string;
  distractorAnalysis?: string;
  translation?: string;
}

interface RawAiPassage {
  id?: string;
  genre?: string;
  title?: string;
  paragraphs?: string[][];
}

interface RawAiResponse {
  title?: string;
  passages?: RawAiPassage[];
  questions?: RawAiQuestion[];
}

const VALID_CATEGORIES: QuestionCategory[] = [
  '시제',
  '가정법',
  'should 생략',
  '준동사',
  '조동사',
  '접속사',
  '관계사',
  '독해-주제/목적',
  '독해-세부정보',
  '독해-추론',
  '어휘-동의어',
];

function buildPrompt(req: AiGenerationRequest): string {
  const officialQuotaRule =
    req.mode === 'official_grammar_26'
      ? `STRICT OFFICIAL G-TELP LEVEL 2 GRAMMAR QUOTA (26 questions total, interleaved with NO two adjacent questions sharing the same category, including 4-6 A/B dialogue questions):
- 시제: EXACTLY 6 questions (1 Present Progressive, 1 Past Progressive, 1 Future Progressive, 1 Present Perfect Progressive, 1 Past Perfect Progressive, 1 Future Perfect Progressive)
- 가정법: EXACTLY 6 questions (3 Subjunctive Past, 3 Subjunctive Past Perfect / Mixed / Inversion)
- 준동사: EXACTLY 5 questions (balanced to-infinitive vs gerund -ing + preposition to + -ing)
- should 생략: EXACTLY 3 questions (recommend/insist/demand/imperative/essential that + S + V원형)
- 조동사: EXACTLY 2 questions (contextual modal + past deduction/regret have p.p.)
- 접속사: EXACTLY 2 questions (conjunction vs preposition + conjunctive adverb)
- 관계사: EXACTLY 2 questions (relative pronouns who/whose/which/what or relative adverb where)`
      : `Create exactly ${req.questionCount} original G-TELP Level 2 practice questions.
Target focus categories: ${req.categories.join(', ')}.
Interleave categories randomly so no two consecutive questions share the same category.`;

  const readingNote = req.includeReadingPassage
    ? `Include 1 authentic G-TELP Level 2 reading passage (3 paragraphs, each paragraph as an array of 2-3 individual English sentences, with **bold** around 1-2 synonym target words) and attach reading/synonym questions to it using passageId "ai-p1".`
    : `Focus strictly on G-TELP Level 2 Grammar fill-in-the-blank questions (passages must be an empty array []). Include realistic G-TELP workplace/academic contexts and occasional A:/B: short dialogues.`;

  return `You are an expert G-TELP Level 2 official exam author for Korean test takers aiming for 65+ points.
${officialQuotaRule}
Difficulty: ${
    req.difficulty === 'intensive'
      ? 'Intensive real-exam trap patterns'
      : 'Authentic official G-TELP Level 2 difficulty'
  }.
${readingNote}

Return ONLY valid JSON matching this exact schema (no markdown fences, no commentary):
{
  "title": "${req.title}",
  "passages": [
    {
      "id": "ai-p1",
      "genre": "시사·과학",
      "title": "Passage Title in English",
      "paragraphs": [
        ["Sentence 1.", "Sentence 2 with **targetWord**."]
      ]
    }
  ],
  "questions": [
    {
      "section": "grammar",
      "category": "시제",
      "passageId": null,
      "prompt": "English question with ________ blank",
      "targetWord": null,
      "choices": ["Option A", "Option B", "Option C", "Option D"],
      "answerIndex": 0,
      "formulaRule": "핵심 공식 1줄 요약 (한국어)",
      "clueWords": "문장 내 정답 결정 단서 표현 (예: By next Friday + for 3 weeks)",
      "explanation": "정답이 되는 문법적·논리적 근거 상세 분석 (한국어 2-3문장)",
      "distractorAnalysis": "(B) ... 불가 / (C) ... 시제 불일치 / (D) ... 품사 오류 등 모든 오답 소거 근거 (한국어)",
      "translation": "자연스러운 한국어 해석"
    }
  ]
}

Rules:
- "category" MUST be one of: ${VALID_CATEGORIES.join(', ')}.
- "choices" MUST contain exactly 4 distinct strings.
- "answerIndex" MUST be integer 0, 1, 2, or 3 matching the single unambiguously correct choice.
- "formulaRule", "clueWords", "explanation", "distractorAnalysis", and "translation" MUST be detailed and written in accurate Korean.`;
}

function extractJsonText(rawText: string): string {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) return fenced[1].trim();
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function sanitizeCategory(
  raw: string | undefined,
  fallback: QuestionCategory
): QuestionCategory {
  if (raw && VALID_CATEGORIES.includes(raw as QuestionCategory)) {
    return raw as QuestionCategory;
  }
  return fallback;
}

async function callGemini(settings: AiSettings, prompt: string): Promise<string> {
  const model = settings.geminiModel.trim() || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(settings.geminiApiKey.trim())}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.6,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Gemini API 오류 (${res.status}): ${errBody.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini API 응답에서 문제 JSON을 찾지 못했습니다.');
  }
  return text;
}

async function callOpenAI(settings: AiSettings, prompt: string): Promise<string> {
  const model = settings.openaiModel.trim() || 'gpt-4o-mini';
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.openaiApiKey.trim()}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.6,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are a G-TELP Level 2 test author. Always respond with valid JSON only.',
        },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`OpenAI API 오류 (${res.status}): ${errBody.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error('OpenAI API 응답에서 문제 JSON을 찾지 못했습니다.');
  }
  return text;
}

export async function generateAiExamSet(
  settings: AiSettings,
  req: AiGenerationRequest
): Promise<ExamSet> {
  if (settings.provider === 'gemini' && !settings.geminiApiKey.trim()) {
    throw new Error('설정 탭에서 Gemini API 키를 먼저 입력하고 저장해 주세요.');
  }
  if (settings.provider === 'openai' && !settings.openaiApiKey.trim()) {
    throw new Error('설정 탭에서 OpenAI API 키를 먼저 입력하고 저장해 주세요.');
  }

  const prompt = buildPrompt(req);
  const rawText =
    settings.provider === 'gemini'
      ? await callGemini(settings, prompt)
      : await callOpenAI(settings, prompt);

  const jsonText = extractJsonText(rawText);
  const parsed = JSON.parse(jsonText) as RawAiResponse;

  const uid = `ai-${Date.now()}`;
  const passages: ReadingPassage[] = Array.isArray(parsed.passages)
    ? parsed.passages
        .filter((p) => p && Array.isArray(p.paragraphs) && p.paragraphs.length > 0)
        .map((p, idx) => ({
          id: p.id || `${uid}-p${idx + 1}`,
          partLabel: `AI 지문 ${idx + 1}`,
          genre:
            p.genre === '인물전기' ||
            p.genre === '시사·과학' ||
            p.genre === '역사·백과' ||
            p.genre === '비즈니스 서신'
              ? p.genre
              : '시사·과학',
          title: p.title || 'AI Generated G-TELP Passage',
          subtitle: 'AI Custom Passage',
          paragraphs: (p.paragraphs ?? []).map((para) =>
            Array.isArray(para) ? para.map(String) : [String(para)]
          ),
        }))
    : [];

  const passageIds = new Set(passages.map((p) => p.id));
  const fallbackCat: QuestionCategory = req.categories[0] ?? '시제';

  const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
  if (rawQuestions.length === 0) {
    throw new Error('AI가 유효한 문항 배열을 생성하지 못했습니다. 다시 시도해 주세요.');
  }

  const questions: Question[] = rawQuestions.map((q, idx) => {
    const rawChoices = Array.isArray(q.choices) ? q.choices.map(String) : [];
    const paddedChoices: [string, string, string, string] = [
      rawChoices[0] ?? 'Option A',
      rawChoices[1] ?? 'Option B',
      rawChoices[2] ?? 'Option C',
      rawChoices[3] ?? 'Option D',
    ];
    const ansIdx =
      typeof q.answerIndex === 'number' && q.answerIndex >= 0 && q.answerIndex <= 3
        ? Math.floor(q.answerIndex)
        : 0;

    const category = sanitizeCategory(q.category, fallbackCat);
    const hasValidPassage = Boolean(q.passageId && passageIds.has(q.passageId));
    const isReadingCategory =
      category.startsWith('독해-') || category === '어휘-동의어';
    const section: 'grammar' | 'reading' =
      hasValidPassage || (isReadingCategory && passages.length > 0)
        ? 'reading'
        : 'grammar';

    return {
      id: `${uid}-q${idx + 1}`,
      number: idx + 1,
      section,
      category,
      passageId:
        section === 'reading'
          ? hasValidPassage
            ? q.passageId
            : passages[0]?.id
          : undefined,
      prompt: String(q.prompt || 'Choose the best answer.'),
      targetWord: q.targetWord ? String(q.targetWord) : undefined,
      choices: paddedChoices,
      answerIndex: ansIdx,
      formulaRule: String(q.formulaRule || `${category} 핵심 공식 적용`),
      clueWords: q.clueWords ? String(q.clueWords) : undefined,
      explanation: String(q.explanation || '공식 해설을 참고해 정답을 확인하세요.'),
      distractorAnalysis: q.distractorAnalysis
        ? String(q.distractorAnalysis)
        : undefined,
      translation: String(q.translation || ''),
    };
  });

  const grammarCount = questions.filter((q) => q.section === 'grammar').length;
  const readingCount = questions.filter((q) => q.section === 'reading').length;

  return {
    id: uid,
    title: parsed.title || req.title,
    subtitle: `${
      settings.provider === 'gemini' ? 'Gemini' : 'OpenAI'
    } 맞춤 생성 · ${
      req.mode === 'official_grammar_26'
        ? '공식 기출 비율 26문항'
        : `${req.categories.slice(0, 3).join(', ')} (${questions.length}문항)`
    }`,
    source: 'ai',
    createdAt: new Date().toISOString(),
    questions,
    passages,
    grammarMinutes:
      req.mode === 'official_grammar_26'
        ? 20
        : Math.max(5, Math.ceil(grammarCount * 0.9)),
    readingMinutes: Math.max(5, Math.ceil(readingCount * 1.5)),
  };
}
