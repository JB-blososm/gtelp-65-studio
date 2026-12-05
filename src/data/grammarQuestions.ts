import { GrammarCategory, Question } from '../types';

/**
 * 실제 G-TELP Level 2 공식 문법 26문항 분야별 출제 개수 (고정)
 * - 시제: 6문항 (현재진행·과거진행·미래진행·현재완료진행·과거완료진행·미래완료진행 각 1문항)
 * - 가정법: 6문항 (가정법 과거 3 + 가정법 과거완료/혼합/도치 3)
 * - 준동사: 5문항 (to부정사 / 동명사 균형 + 전치사 to+-ing / 분사·사역)
 * - should 생략: 3문항 (제안·요구·명령·주장 동사 + 필수 형용사)
 * - 조동사: 2문항 (문맥 조동사 + 과거 추측/유감 have p.p.)
 * - 접속사: 2문항 (부사절 접속사 vs 전치사 + 접속부사/연결어)
 * - 관계사: 2문항 (관계대명사/소유격/계속적 + 관계부사/선행사포함 what)
 * 총 26문항
 */
export const OFFICIAL_GRAMMAR_QUOTA: Record<GrammarCategory, number> = {
  시제: 6,
  가정법: 6,
  준동사: 5,
  'should 생략': 3,
  조동사: 2,
  접속사: 2,
  관계사: 2,
};

/**
 * Set A (26문항) — 실전 모의고사 1회 기본 세트
 * 공식 출제 개수(시제6·가정법6·준동사5·should생략3·조동사2·접속사2·관계사2 = 26) 엄수,
 * 실제 기출처럼 연속 동일 유형 없이 혼합 배치 + 대화문(A/B) 유형 포함.
 */
export const BUILTIN_GRAMMAR_QUESTIONS: Question[] = [
  {
    id: 'g-01',
    number: 1,
    section: 'grammar',
    category: '시제',
    subType: '과거진행',
    prompt:
      'When the power suddenly went out at 8 p.m. last night, Maya ________ the final chapter of her thesis.',
    choices: ['revises', 'has revised', 'was revising', 'will revise'],
    answerIndex: 2,
    formulaRule: 'When + 과거시점 동작 → 주절 과거진행 (was/were -ing)',
    clueWords: 'When the power suddenly went out at 8 p.m. last night (과거 특정 순간)',
    explanation:
      '종속절에 과거의 특정 순간(어젯밤 8시 정전 발생 시점)이 제시되어 있으므로, 그 순간에 진행 중이던 동작을 나타내는 과거진행형(was revising)이 정답입니다. G-TELP 시제 6문항 중 과거진행 대표 패턴입니다.',
    distractorAnalysis:
      '(A) revises: 현재시제로 과거 시점(last night)과 불일치 / (B) has revised: 현재완료는 명백한 과거 부사구(last night)와 함께 불가 / (D) will revise: 미래시제로 과거 문맥과 모순',
    translation:
      '어젯밤 8시에 갑자기 정전이 되었을 때, 마야는 논문의 마지막 장을 수정하고 있었다.',
  },
  {
    id: 'g-02',
    number: 2,
    section: 'grammar',
    category: '가정법',
    subType: '가정법과거',
    prompt:
      'If the coastal ferry ________ a larger fuel reserve, it could complete the round trip without stopping at the outer island.',
    choices: ['has', 'had', 'has had', 'will have'],
    answerIndex: 1,
    formulaRule: '가정법 과거: If + S + 과거동사(were), S + would/could/might + 동사원형',
    clueWords: 'If ~ , it could complete (조동사 과거 + 동사원형)',
    explanation:
      '주절에 "could complete(조동사 과거 + 동사원형)"가 쓰였으므로 현재 사실의 반대를 가정하는 가정법 과거입니다. 따라서 If절의 동사 자리는 반드시 과거동사 "had"가 들어가야 합니다.',
    distractorAnalysis:
      '(A) has: 직설법 현재 조건문이면 주절이 will/can complete여야 함 / (C) has had: 현재완료는 가정법 If절에 쓰지 않음 / (D) will have: 조건·가정 부사절 If절에는 미래조동사 will 불가',
    translation:
      '그 연안 페리에 더 큰 연료 탱크가 있다면, 외곽 섬에 기항하지 않고 왕복 운항을 마칠 수 있을 텐데.',
  },
  {
    id: 'g-03',
    number: 3,
    section: 'grammar',
    category: '시제',
    subType: '현재완료진행',
    prompt:
      'Ever since the municipal library opened its digital archive in 2021, local historians ________ thousands of rare photographs online.',
    choices: [
      'have been cataloguing',
      'had catalogued',
      'were cataloguing',
      'will be cataloguing',
    ],
    answerIndex: 0,
    formulaRule: 'Ever since + 과거시점 → 주절 현재완료진행 (have/has been -ing)',
    clueWords: 'Ever since ~ opened in 2021 (과거 시작 → 현재까지 지속)',
    explanation:
      '"Ever since + 과거동사(2021년 개관 이래로)"는 과거에 시작된 일이 현재까지 계속 진행 중임을 가리키는 결정적 단서입니다. 복수 주어(local historians)에 맞춰 현재완료진행형 "have been cataloguing"을 선택합니다.',
    distractorAnalysis:
      '(B) had catalogued: 과거완료는 과거 기준 시점이 따로 있어야 함 / (C) were cataloguing: 과거진행은 현재까지의 계속을 표현 불가 / (D) will be cataloguing: 미래진행으로 since 절과 시제 호응 불가',
    translation:
      '시립 도서관이 2021년에 디지털 아카이브를 개관한 이래로, 지역 역사가들은 수천 장의 희귀 사진을 온라인으로 목록화해 오고 있다.',
  },
  {
    id: 'g-04',
    number: 4,
    section: 'grammar',
    category: '준동사',
    subType: 'to부정사',
    prompt:
      'Because the negotiations dragged on past midnight, the two delegations agreed ________ the final tariff clause until morning.',
    choices: ['postponing', 'to postpone', 'postponed', 'postpone'],
    answerIndex: 1,
    formulaRule: 'to부정사 전용 목적어 동사: agree / decide / plan / refuse / hope / expect + to V',
    clueWords: 'agreed ________ (미래 지향적 합의 동사)',
    explanation:
      '동사 "agree"는 앞으로 할 일에 합의한다는 미래 지향적 의미를 지녀 목적어로 반드시 to부정사(to postpone)만 취합니다. G-TELP 준동사 문제에서 동사 암기만으로 5초 컷이 가능한 최빈출 패턴입니다.',
    distractorAnalysis:
      '(A) postponing: agree는 동명사를 목적어로 취하지 않음 / (C) postponed: 과거분사/과거동사는 타동사 목적어 불가 / (D) postpone: 원형부정사는 사역·지각동사 구문에만 사용',
    translation:
      '협상이 자정을 넘겨 길어졌기 때문에, 양국 대표단은 최종 관세 조항을 아침까지 연기하기로 합의했다.',
  },
  {
    id: 'g-05',
    number: 5,
    section: 'grammar',
    category: '조동사',
    subType: '과거추측',
    prompt:
      'A: Has the product team already gone home?\nB: The conference room lights are still on and their laptops are open; they ________ left the building yet.',
    choices: ['must have', 'cannot have', 'should have', 'would have'],
    answerIndex: 1,
    formulaRule: '과거 사실에 대한 강한 부정 추측: cannot have p.p. (~했을 리가 없다)',
    clueWords: 'lights are still on + laptops are open + yet (강한 부정 근거)',
    explanation:
      '실제 G-TELP에서 자주 나오는 A/B 대화문 형식입니다. 회의실 불이 켜져 있고 노트북이 열려 있다는 확실한 반대 근거와 문미 "yet"을 통해 "아직 떠났을 리가 없다"는 강한 부정 추측 "cannot have (left)"가 정답입니다.',
    distractorAnalysis:
      '(A) must have: "~했음에 틀림없다"로 긍정 추측이며 yet과 충돌 / (C) should have: "~했어야 했는데 하지 않았다(유감)"로 문맥 불일치 / (D) would have: 가정법 주절 표현으로 근거 없는 추측 불가',
    translation:
      'A: 제품팀이 벌써 퇴근했나요? / B: 회의실 불이 여전히 켜져 있고 노트북도 열려 있어요. 아직 건물을 떠났을 리가 없어요.',
  },
  {
    id: 'g-06',
    number: 6,
    section: 'grammar',
    category: 'should 생략',
    subType: '제안동사',
    prompt:
      'The safety inspector firmly recommended that every warehouse exit ________ kept completely unobstructed at all times.',
    choices: ['is', 'was', 'be', 'has been'],
    answerIndex: 2,
    formulaRule: '제안·요구·명령·주장 동사(recommend 등) + that + S + (should) + 동사원형',
    clueWords: 'recommended that + every warehouse exit ________ kept (당위성 수동태)',
    explanation:
      '주절 동사 "recommended(권고했다)"가 뒤따르는 that절의 당위성("~되어야 한다")을 요구하므로, should가 생략된 동사원형 "be"가 와야 합니다. 주절이 과거(recommended)이고 주어가 단수(every warehouse exit)여도 수·시제 일치를 무시하고 원형 be를 고릅니다.',
    distractorAnalysis:
      '(A) is: 직설법 현재 단수동사로 당위성 should 생략 규칙 위반 / (B) was: 시제 일치 함정 오답 / (D) has been: 현재완료로 당위 표현 불가',
    translation:
      '안전 점검관은 모든 창고 비상구가 항상 전혀 막히지 않은 상태로 유지되어야 한다고 강력히 권고했다.',
  },
  {
    id: 'g-07',
    number: 7,
    section: 'grammar',
    category: '접속사',
    subType: '접속사vs전치사',
    prompt:
      '________ the severe winter storm forced three regional airports to close, the high-speed rail service continued operating on schedule.',
    choices: ['Despite', 'Although', 'During', 'Because of'],
    answerIndex: 1,
    formulaRule: '접속사(Although/Even though) + 주어+동사 vs 전치사(Despite/Because of/During) + 명사구',
    clueWords: 'the severe winter storm(주어) + forced(동사) + 양보 대조 문맥',
    explanation:
      '빈칸 뒤에 주어(the severe winter storm)와 동사(forced)를 갖춘 완전한 절이 이어지므로 품사상 반드시 접속사가 필요합니다. 공항 폐쇄에도 불구하고 고속철도는 정상 운행했다는 역접·양보 문맥이므로 "Although"가 정답입니다.',
    distractorAnalysis:
      '(A) Despite: 의미는 양보이나 전치사이므로 뒤에 명사구만 가능 / (C) During: 시간 전치사로 절 연결 불가 / (D) Because of: 이유 전치사로 품사·의미 모두 불일치',
    translation:
      '극심한 겨울 폭풍으로 인해 세 곳의 지방 공항이 폐쇄되었음에도 불구하고, 고속철도 운행은 예정대로 계속되었다.',
  },
  {
    id: 'g-08',
    number: 8,
    section: 'grammar',
    category: '가정법',
    subType: '가정법과거완료',
    prompt:
      'If the software engineers had detected the memory leak during beta testing, the launch ________ delayed by two weeks.',
    choices: [
      'would not have been',
      'will not be',
      'would not be',
      'had not been',
    ],
    answerIndex: 0,
    formulaRule: '가정법 과거완료: If + S + had p.p., S + would/could/might + have p.p.',
    clueWords: 'If ~ had detected (과거완료) + 주절 시제 일치',
    explanation:
      'If절에 "had detected(had + p.p.)"가 왔고 주절에 현재 시점 부사(now/today)가 없으므로 순수 가정법 과거완료입니다. 출시가 지연되지 않았을 것이라는 수동 의미까지 결합해 "would not have been (delayed)"가 정답입니다.',
    distractorAnalysis:
      '(B) will not be: 직설법 미래로 If절의 had p.p.와 호응 불가 / (C) would not be: 혼합 가정법은 now/today 같은 현재 시점 부사가 필수 / (D) had not been: 가정법 주절에는 반드시 조동사 과거(would/could/might)가 필요',
    translation:
      '소프트웨어 엔지니어들이 베타 테스트 중에 메모리 누수를 발견했더라면, 출시가 2주나 지연되지 않았을 것이다.',
  },
  {
    id: 'g-09',
    number: 9,
    section: 'grammar',
    category: '관계사',
    subType: '소유격관계대명사',
    prompt:
      'The architectural firm selected an acoustic engineer ________ innovative concert hall designs have won numerous European awards.',
    choices: ['who', 'whom', 'whose', 'which'],
    answerIndex: 2,
    formulaRule: '소유격 관계대명사 whose + 명사 + 동사 (선행사 + 의 + 명사)',
    clueWords: 'an acoustic engineer(선행사) + innovative concert hall designs(명사구) + have won(동사)',
    explanation:
      '빈칸 뒤에 관사 없는 명사구(innovative concert hall designs)가 주어로 쓰여 완전한 절을 이루며, 선행사(엔지니어)와 "엔지니어의 혁신적인 콘서트홀 디자인"이라는 소유 관계를 형성하므로 소유격 관계대명사 "whose"가 정답입니다.',
    distractorAnalysis:
      '(A) who: 주격 관계대명사로 뒤에 바로 동사가 와야 함 / (B) whom: 목적격 관계대명사로 뒤 절의 목적어가 빠져 있어야 함 / (D) which: 사람 선행사(engineer)를 받을 수 없고 소유격 기능 불가',
    translation:
      '그 건축 회사는 혁신적인 콘서트홀 디자인으로 수많은 유럽 상을 수상한 음향 엔지니어를 선정했다.',
  },
  {
    id: 'g-10',
    number: 10,
    section: 'grammar',
    category: '준동사',
    subType: '동명사',
    prompt:
      'To protect client confidentiality, the consulting firm strictly avoids ________ sensitive financial projections over unsecured public Wi-Fi.',
    choices: ['to transmit', 'transmitting', 'transmit', 'transmitted'],
    answerIndex: 1,
    formulaRule: '동명사(-ing) 전용 목적어 동사(MEGAFEPS-DA): avoid / enjoy / finish / mind / postpone / suggest + V-ing',
    clueWords: 'strictly avoids ________ (동명사 전용 동사)',
    explanation:
      '동사 "avoid(피하다)"는 G-TELP 준동사 영역에서 가장 자주 출제되는 동명사(-ing) 전용 동사입니다. 뒤에 목적어로 반드시 동명사 "transmitting"이 와야 합니다.',
    distractorAnalysis:
      '(A) to transmit: avoid는 to부정사를 목적어로 취하지 않음 / (C) transmit: 동사원형은 일반 타동사 목적어 불가 / (D) transmitted: 과거분사는 뒤에 목적어(sensitive financial projections)를 직접 취하는 능동 목적어 역할 불가',
    translation:
      '고객 기밀을 보호하기 위해 그 컨설팅 회사는 보안되지 않은 공공 와이파이를 통해 민감한 재무 전망치를 전송하는 것을 엄격히 피한다.',
  },
  {
    id: 'g-11',
    number: 11,
    section: 'grammar',
    category: '시제',
    subType: '과거완료진행',
    prompt:
      'Before Dr. Patel transferred to the Zurich laboratory last year, she ________ clinical trials in Toronto for nearly a decade.',
    choices: [
      'has been supervising',
      'had been supervising',
      'is supervising',
      'will have supervised',
    ],
    answerIndex: 1,
    formulaRule: 'Before + 과거시점 + for 기간 → 주절 과거완료진행 (had been -ing)',
    clueWords: 'Before ~ transferred last year (과거 기준) + for nearly a decade (이전부터 계속 기간)',
    explanation:
      '종속절에 기준 시점인 과거(작년 취리히로 이직)가 주어졌고, 그 이전부터 해당 과거 시점까지 이어진 기간(for nearly a decade)이 함께 나왔습니다. 대과거부터 과거까지의 계속을 뜻하는 과거완료진행 "had been supervising"이 정답입니다.',
    distractorAnalysis:
      '(A) has been supervising: 현재까지 계속을 뜻해 과거 완료 기준(transferred last year)과 충돌 / (C) is supervising: 현재진행으로 과거 문맥과 모순 / (D) will have supervised: 미래완료로 과거 사건에 사용 불가',
    translation:
      '파텔 박사는 작년 취리히 연구소로 옮기기 전까지 거의 10년 동안 토론토에서 임상시험을 감독해 오고 있었다.',
  },
  {
    id: 'g-12',
    number: 12,
    section: 'grammar',
    category: '가정법',
    subType: '혼합가정법',
    prompt:
      'If Jason had accepted the fellowship in Munich five years ago, he ________ fluently in German today.',
    choices: ['would have spoken', 'would be speaking', 'spoke', 'will speak'],
    answerIndex: 1,
    formulaRule: '혼합 가정법: If + S + had p.p.(과거), S + would/could + V원형/be -ing + today/now',
    clueWords: 'had accepted ~ five years ago (과거 가정) + today (현재 결과)',
    explanation:
      'If절은 5년 전 과거 사실의 반대(had accepted)이지만, 주절 끝에 현재 시점 부사 "today"가 붙어 있습니다. 과거 조건이 현재 상태에 미치는 결과를 나타내는 혼합 가정법이므로 "would be speaking"이 정답입니다.',
    distractorAnalysis:
      '(A) would have spoken: 과거 결과에 쓰이는 가정법 과거완료로 현재 부사 today와 충돌 / (C) spoke: 단순 과거 직설법으로 가정법 주절 불가 / (D) will speak: 직설법 미래로 가정법 불가',
    translation:
      '제이슨이 5년 전에 뮌헨 연구 펠로우십을 수락했더라면, 그는 오늘날 독일어를 유창하게 말하고 있을 것이다.',
  },
  {
    id: 'g-13',
    number: 13,
    section: 'grammar',
    category: 'should 생략',
    subType: '필수형용사',
    prompt:
      'It is imperative that the newly appointed CFO ________ the audit committee before the quarterly earnings call begins.',
    choices: ['briefs', 'briefed', 'brief', 'briefing'],
    answerIndex: 2,
    formulaRule: 'It is + 필수·중요 형용사(imperative/essential/vital/necessary) + that + S + (should) + V원형',
    clueWords: 'It is imperative that + the newly appointed CFO (3인칭 단수 주어 함정)',
    explanation:
      '당위·필수 형용사 "imperative(필수적인)"가 이끄는 that절에서는 주어(the newly appointed CFO)가 3인칭 단수라도 should가 생략된 동사원형 "brief"를 써야 합니다.',
    distractorAnalysis:
      '(A) briefs: 3인칭 단수 -s를 유도하는 대표 함정 오답 / (B) briefed: 과거시제로 당위성 표현 불가 / (D) briefing: 분사/동명사 단독으로 절의 본동사 불가',
    translation:
      '신임 최고재무책임자가 분기 실적 발표 컨퍼런스콜이 시작되기 전에 감사위원회에 브리핑하는 것이 필수적이다.',
  },
  {
    id: 'g-14',
    number: 14,
    section: 'grammar',
    category: '준동사',
    subType: '전치사to+ing',
    prompt:
      'Our operations manager is looking forward to ________ the automated sorting facility in Busan next Wednesday.',
    choices: ['inspect', 'inspecting', 'inspected', 'have inspected'],
    answerIndex: 1,
    formulaRule: '전치사 to + 동명사(-ing): look forward to / be used to / object to / be devoted to + V-ing',
    clueWords: 'is looking forward to ________ (전치사 to 함정)',
    explanation:
      '"look forward to(~을 고대하다)"의 to는 to부정사가 아니라 전치사입니다. 전치사 뒤에는 반드시 명사 또는 동명사(-ing)가 와야 하므로 "inspecting"이 정답입니다.',
    distractorAnalysis:
      '(A) inspect: to 뒤 동사원형을 고르게 유도하는 G-TELP 최빈출 함정 / (C) inspected: 과거분사는 목적어(the automated sorting facility)를 취하는 전치사 목적어 불가 / (D) have inspected: 원형 완료부정사 역시 전치사 뒤 불가',
    translation:
      '우리 운영 매니저는 다음 주 수요일에 부산의 자동 분류 시설을 시찰하기를 고대하고 있다.',
  },
  {
    id: 'g-15',
    number: 15,
    section: 'grammar',
    category: '시제',
    subType: '미래진행',
    prompt:
      'A: Can I call you around 3 p.m. tomorrow afternoon?\nB: Better make it later—at that exact time, I ________ our robotics prototype before the judges.',
    choices: [
      'will be demonstrating',
      'demonstrated',
      'have demonstrated',
      'had been demonstrating',
    ],
    answerIndex: 0,
    formulaRule: 'at this/that time tomorrow + 미래 특정 시점 → 미래진행 (will be -ing)',
    clueWords: 'around 3 p.m. tomorrow afternoon + at that exact time (미래 특정 시각)',
    explanation:
      '대화문에서 내일 오후 3시라는 미래의 특정 시각(at that exact time)에 진행 중일 동작을 설명하므로 미래진행형 "will be demonstrating"이 정답입니다.',
    distractorAnalysis:
      '(B) demonstrated: 단순 과거로 내일(tomorrow) 문맥과 불일치 / (C) have demonstrated: 현재완료는 미래 특정 시각 표현 불가 / (D) had been demonstrating: 과거완료진행으로 미래 문맥과 모순',
    translation:
      'A: 내일 오후 3시쯤 전화해도 될까요? / B: 좀 더 늦게 하는 게 좋겠어요. 바로 그 시각에 심사위원들 앞에서 로봇 시제품을 시연하고 있을 거거든요.',
  },
  {
    id: 'g-16',
    number: 16,
    section: 'grammar',
    category: '가정법',
    subType: '가정법도치',
    prompt:
      '________ the museum curator informed the board earlier, the restoration grant could have been secured before the deadline.',
    choices: ['If', 'Were', 'Had', 'Should'],
    answerIndex: 2,
    formulaRule: '가정법 과거완료 If 생략 도치: Had + S + p.p., S + could/would have p.p.',
    clueWords: '________ + S + informed(p.p.), ~ could have been secured',
    explanation:
      '주절이 "could have been secured"이므로 가정법 과거완료입니다. 원래 "If the museum curator had informed ~"에서 If가 생략되며 조동사 "Had"가 문두로 도치된 형태입니다.',
    distractorAnalysis:
      '(A) If: If를 쓰면 뒤에 had가 빠져 시제가 과거(informed)가 되어 주절(could have been)과 불일치 / (B) Were: 가정법 과거 도치(Were + S + to V/형용사)로 p.p. 능동 완료(informed)와 결합 불가 / (D) Should: 미래 가정 도치로 뒤에 동사원형이 와야 함',
    translation:
      '박물관 큐레이터가 이사회에 더 일찍 알렸더라면, 복원 보조금을 마감 기한 전에 확보할 수 있었을 것이다.',
  },
  {
    id: 'g-17',
    number: 17,
    section: 'grammar',
    category: '접속사',
    subType: '접속부사vs접속사',
    prompt:
      'All temporary visitors must wear an identification badge ________ they are inside the restricted pharmaceutical research wing.',
    choices: ['during', 'while', 'despite', 'except for'],
    answerIndex: 1,
    formulaRule: '시간 접속사 while + 주어+동사(절) vs 전치사 during + 명사(기간)',
    clueWords: '________ they(주어) are(동사) inside ~ (완전한 절)',
    explanation:
      '빈칸 뒤에 "they are inside ~"라는 주어+동사의 절이 이어지므로 시간 접속사 "while(~하는 동안)"이 정답입니다. G-TELP 접속사 파트에서 품사 판별(접속사 vs 전치사)로 자주 출제됩니다.',
    distractorAnalysis:
      '(A) during: 의미는 같으나 전치사이므로 명사(예: during their visit)만 가능 / (C) despite: 양보 전치사로 품사·의미 모두 불일치 / (D) except for: "~을 제외하고" 전치사로 절 연결 불가',
    translation:
      '모든 임시 방문객은 제한 구역인 제약 연구동 안에 있는 동안 신분증 배지를 착용해야 한다.',
  },
  {
    id: 'g-18',
    number: 18,
    section: 'grammar',
    category: '준동사',
    subType: 'to부정사',
    prompt:
      'After reviewing the soaring construction quotes, the city council decided ________ the pedestrian bridge project until next spring.',
    choices: ['delaying', 'to delay', 'delayed', 'delay'],
    answerIndex: 1,
    formulaRule: 'to부정사 전용 목적어 동사: decide / plan / promise / refuse / afford + to V',
    clueWords: 'decided ________ (to부정사 전용 동사)',
    explanation:
      '동사 "decide(결정하다)"는 반드시 to부정사(to delay)를 목적어로 취합니다. 뒤에 "delay"라는 동명사 전용 동사가 섞여 있어도 빈칸의 지배 동사는 "decided"이므로 to부정사가 정답입니다.',
    distractorAnalysis:
      '(A) delaying: decide 뒤에는 동명사 목적어 불가 / (C) delayed: 과거분사는 목적어 자리 불가 / (D) delay: 동사원형 단독 사용 불가',
    translation:
      '치솟은 건설 견적서를 검토한 뒤, 시의회는 보행자 교량 사업을 내년 봄까지 연기하기로 결정했다.',
  },
  {
    id: 'g-19',
    number: 19,
    section: 'grammar',
    category: '시제',
    subType: '현재진행',
    prompt:
      'Wait a moment—I cannot hand over the quarterly ledger yet because the accounting staff ________ the overseas invoices right now.',
    choices: ['verified', 'are verifying', 'had verified', 'will have verified'],
    answerIndex: 1,
    formulaRule: 'right now / at the moment + 현재 맥락 → 현재진행 (am/is/are -ing)',
    clueWords: 'Wait a moment + cannot hand over yet + right now (바로 지금 진행 중)',
    explanation:
      '"Wait a moment"와 문미의 "right now"는 바로 지금 이 순간 진행 중인 동작을 명시하는 현재진행 단서입니다. 따라서 "are verifying"이 정답입니다.',
    distractorAnalysis:
      '(A) verified: 단순 과거로 right now와 모순 / (C) had verified: 대과거로 현재 상황과 불일치 / (D) will have verified: 미래완료로 지금 진행 중 의미 불가',
    translation:
      '잠시만 기다려 주세요. 회계팀 직원들이 지금 당장 해외 송장을 검증하고 있어서 분기별 원장을 아직 넘겨드릴 수 없습니다.',
  },
  {
    id: 'g-20',
    number: 20,
    section: 'grammar',
    category: '조동사',
    subType: '과거유감',
    prompt:
      'You ________ backed up the customer database before running the migration script; now we have to reconstruct the records manually.',
    choices: ['should have', 'must not have', 'may not have', 'need not have'],
    answerIndex: 0,
    formulaRule: '과거에 대한 후회·유감: should have p.p. (~했어야 했는데 하지 않았다)',
    clueWords: 'now we have to reconstruct manually (안 해서 발생한 현재 문제)',
    explanation:
      '마이그레이션 실행 전에 백업을 하지 않아 지금 수동으로 복구해야 하는 상황이므로, 과거에 했어야 했는데 하지 않은 일에 대한 유감/비판을 나타내는 "should have (backed up)"가 정답입니다.',
    distractorAnalysis:
      '(B) must not have: 과거 부정 추측으로 쓰이지 않으며 의미도 불일치 / (C) may not have: "~하지 않았을지도 모른다"는 단순 약한 추측 / (D) need not have: "~할 필요가 없었는데 했다"로 정반대 의미',
    translation:
      '마이그레이션 스크립트를 실행하기 전에 고객 데이터베이스를 백업했어야 했는데, 이제 기록을 수동으로 복구해야 한다.',
  },
  {
    id: 'g-21',
    number: 21,
    section: 'grammar',
    category: '가정법',
    subType: '가정법과거',
    prompt:
      'Even if I ________ in charge of the hiring committee, I would still require every applicant to submit a writing sample.',
    choices: ['am', 'were', 'have been', 'will be'],
    answerIndex: 1,
    formulaRule: '가정법 과거 be동사: 주어 인칭(I/he/she)에 관계없이 were 사용',
    clueWords: 'Even if I ________ , I would still require (조동사 과거 + 동사원형)',
    explanation:
      '주절이 "would still require(would + 동사원형)"인 가정법 과거 문장입니다. G-TELP 표준 문법에서는 가정법 과거 조건절의 be동사는 주어 I 뒤에서도 반드시 "were"를 정답으로 채택합니다.',
    distractorAnalysis:
      '(A) am: 직설법 현재로 가정법 주절(would require)과 호응 불가 / (C) have been: 현재완료는 가정법 조건절 불가 / (D) will be: 조건절에 미래조동사 will 불가',
    translation:
      '비록 내가 채용 위원회 책임자라 하더라도, 나는 여전히 모든 지원자에게 작문 샘플 제출을 요구할 것이다.',
  },
  {
    id: 'g-22',
    number: 22,
    section: 'grammar',
    category: 'should 생략',
    subType: '요구동사',
    prompt:
      'The labor union insisted that management ________ the revised shift allowances before the winter peak season starts.',
    choices: ['approves', 'approved', 'approve', 'has approved'],
    answerIndex: 2,
    formulaRule: '주장·요구 동사(insist/demand/urge/propose) + that + S + (should) + 동사원형',
    clueWords: 'insisted that management ________ ~ before winter peak season starts (당위성)',
    explanation:
      '노조가 경영진에게 겨울 성수기 전에 개정 수당을 "승인해야 한다"고 당위성을 주장(insist)하는 문장이므로, 주어 management가 단수이고 주절이 과거여도 should가 생략된 동사원형 "approve"가 정답입니다.',
    distractorAnalysis:
      '(A) approves: 단수 현재 함정 / (B) approved: 주절 시제(insisted)에 맞추는 시제 일치 함정 / (D) has approved: 아직 승인되지 않은 미래 당위 내용과 모순',
    translation:
      '노동조합은 겨울 성수기가 시작되기 전에 경영진이 개정된 교대근무 수당을 승인해야 한다고 주장했다.',
  },
  {
    id: 'g-23',
    number: 23,
    section: 'grammar',
    category: '준동사',
    subType: '동명사',
    prompt:
      'Although the startup faced tight deadlines, its chief designer suggested ________ an extra week on usability testing.',
    choices: ['to spend', 'spending', 'spend', 'spent'],
    answerIndex: 1,
    formulaRule: '동명사(-ing) 전용 목적어 동사: suggest / recommend / consider / mind + V-ing',
    clueWords: 'suggested ________ (suggest + V-ing 고정 패턴)',
    explanation:
      '동사 "suggest"는 that절이 올 때는 should 생략 동사원형을 쓰지만, 바로 목적어가 올 때는 반드시 동명사(V-ing)만 취합니다. 따라서 "spending"이 정답입니다.',
    distractorAnalysis:
      '(A) to spend: suggest는 to부정사를 목적어로 취하지 않음(최빈출 함정) / (C) spend: that + S 없이 동사원형 바로 불가 / (D) spent: 과거분사는 능동 목적어 역할 불가',
    translation:
      '그 스타트업이 촉박한 마감에 직면했음에도 불구하고, 수석 디자이너는 사용성 테스트에 일주일을 더 투자하자고 제안했다.',
  },
  {
    id: 'g-24',
    number: 24,
    section: 'grammar',
    category: '시제',
    subType: '미래완료진행',
    prompt:
      'By the time the regional director arrives next Friday, the research team ________ on the new energy report for three full weeks.',
    choices: [
      'will have been working',
      'was working',
      'has been working',
      'worked',
    ],
    answerIndex: 0,
    formulaRule: 'By the time + 현재시제(미래대용) + for 기간 → 미래완료진행 (will have been -ing)',
    clueWords: 'By the time ~ arrives next Friday (미래 기준) + for three full weeks (계속 기간)',
    explanation:
      '"By the time + 현재시제(다음 주 금요일 도착할 때쯤)"는 미래 기준 시점을 나타내며, 여기에 계속 기간(for three full weeks)이 결합되었으므로 미래완료진행 "will have been working"이 정답입니다.',
    distractorAnalysis:
      '(B) was working: 과거진행으로 next Friday와 불일치 / (C) has been working: 현재완료진행은 미래 기준점(By the time ~ next Friday)을 표현 불가 / (D) worked: 단순 과거로 시제 모순',
    translation:
      '다음 주 금요일에 지역 이사가 도착할 때쯤이면, 연구팀은 새 에너지 보고서 작업을 꼬박 3주 동안 진행해 오고 있을 것이다.',
  },
  {
    id: 'g-25',
    number: 25,
    section: 'grammar',
    category: '관계사',
    subType: '계속적용법',
    prompt:
      'The startup announced a partnership with a logistics network, ________ significantly expanded its same-day delivery coverage.',
    choices: ['that', 'which', 'what', 'where'],
    answerIndex: 1,
    formulaRule: '계속적 용법(, which): 콤마 뒤 that·what 불가, 앞 절 전체를 선행사로 받을 때 which 사용',
    clueWords: ', ________ significantly expanded (콤마 + 주격 불완전 절)',
    explanation:
      '콤마(,) 뒤에서 앞 문장 전체(물류 네트워크와의 파트너십 발표)를 선행사로 받고, 빈칸 바로 뒤에 동사(expanded)가 이어지는 주격 계속적 용법이므로 "which"가 정답입니다.',
    distractorAnalysis:
      '(A) that: 콤마(,) 뒤 계속적 용법에는 that 사용 절대 불가 / (C) what: 선행사를 포함하는 관계대명사로 콤마 뒤 앞절 수식 불가 / (D) where: 관계부사 뒤에는 완전한 절이 와야 하는데 주어가 빠져 있음',
    translation:
      '그 스타트업은 물류 네트워크와의 파트너십을 발표했는데, 그것이 당일 배송 권역을 크게 확장시켰다.',
  },
  {
    id: 'g-26',
    number: 26,
    section: 'grammar',
    category: '가정법',
    subType: '가정법과거완료',
    prompt:
      'Without the emergency funding from the alumni association, the community orchestra ________ forced to cancel its autumn season last month.',
    choices: ['would have been', 'would be', 'will have been', 'is'],
    answerIndex: 0,
    formulaRule: 'Without + 명사(= If it had not been for) + 과거단서 → would have p.p.',
    clueWords: 'Without the emergency funding + last month (과거 사실 반대)',
    explanation:
      '"Without ~(~이 없었더라면)"는 가정법 조건절을 대신하는 전치사구이며, 문장 끝 "last month"가 과거 시점을 확정합니다. 따라서 과거 사실의 반대를 나타내는 "would have been (forced)"가 정답입니다.',
    distractorAnalysis:
      '(B) would be: 가정법 과거(현재 사실 반대)로 last month와 시제 불일치 / (C) will have been: 직설법 미래완료로 가정 문맥 불가 / (D) is: 직설법 현재로 시제·법 모두 불일치',
    translation:
      '동문회의 긴급 자금 지원이 없었더라면, 지역 오케스트라는 지난달 가을 시즌을 취소할 수밖에 없었을 것이다.',
  },
];

/**
 * Set B (추가 26문항) — 실전 기출형 랜덤 모의고사 뱅크 확장분 (총 52문항 뱅크)
 * Set A와 동일한 공식 출제 개수(시제6·가정법6·준동사5·should생략3·조동사2·접속사2·관계사2 = 26)를 갖추어
 * 랜덤 실전 모의고사를 생성할 때마다 매회 실제 기출과 동일한 비율·난이도로 출제됩니다.
 */
export const EXTRA_GRAMMAR_BANK: Question[] = [
  // 시제 6문항 (6대 진행시제 각 1문항)
  {
    id: 'g-27',
    number: 27,
    section: 'grammar',
    category: '시제',
    subType: '현재진행',
    prompt:
      'A: Is Mr. Han available to sign the vendor contract?\nB: Not at the moment—he ________ an interview with a candidate in Room 4B.',
    choices: ['conducted', 'is conducting', 'had conducted', 'will have conducted'],
    answerIndex: 1,
    formulaRule: 'at the moment / right now → 현재진행 (am/is/are -ing)',
    clueWords: 'Is Mr. Han available? + Not at the moment (바로 지금 진행 중)',
    explanation:
      '지금 당장(at the moment) 통화나 결재가 불가능한 이유를 설명하는 대화문이므로 현재 진행 중인 동작인 "is conducting"이 정답입니다.',
    distractorAnalysis:
      '(A) conducted: 과거 시제로 현재 불가 사유와 불일치 / (C) had conducted: 대과거로 현재 시점 불일치 / (D) will have conducted: 미래완료로 지금 진행 중 의미 불가',
    translation:
      'A: 한 팀장님 지금 거래처 계약서에 서명 가능하신가요? / B: 지금은 어렵습니다. 4B 회의실에서 지원자 면접을 진행하고 계세요.',
  },
  {
    id: 'g-28',
    number: 28,
    section: 'grammar',
    category: '시제',
    subType: '과거진행',
    prompt:
      'While the technicians ________ the cooling valves on the roof, a sudden hailstorm forced them to stop.',
    choices: ['inspect', 'were inspecting', 'have inspected', 'will be inspecting'],
    answerIndex: 1,
    formulaRule: 'While + 과거진행(was/were -ing), 과거 사건 발생',
    clueWords: 'While ~ , a sudden hailstorm forced (과거 사건 동시 진행)',
    explanation:
      '갑작스러운 우박이 작업을 중단시킨 과거 시점(forced)에 동시에 진행 중이던 배경 동작이므로 "While + 과거진행(were inspecting)"이 정답입니다.',
    distractorAnalysis:
      '(A) inspect: 현재시제로 과거 주절(forced)과 시제 불일치 / (C) have inspected: 현재완료는 While 과거 동시진행과 불가 / (D) will be inspecting: 미래진행으로 과거 사건과 모순',
    translation:
      '기술자들이 옥상에서 냉각 밸브를 점검하고 있던 중에, 갑작스러운 우박 폭풍으로 작업을 중단해야 했다.',
  },
  {
    id: 'g-29',
    number: 29,
    section: 'grammar',
    category: '시제',
    subType: '미래진행',
    prompt:
      'Don’t expect an immediate reply tonight; at 10 p.m. our delegates ________ across the Atlantic toward Lisbon.',
    choices: ['will be flying', 'flew', 'have been flying', 'had flown'],
    answerIndex: 0,
    formulaRule: 'tonight / tomorrow + 특정 미래 시각 → 미래진행 (will be -ing)',
    clueWords: 'tonight + at 10 p.m. (오늘 밤 미래 특정 시각)',
    explanation:
      '오늘 밤 10시(tonight; at 10 p.m.)라는 미래의 특정 시각에 비행 중일 상황을 나타내므로 미래진행형 "will be flying"이 정답입니다.',
    distractorAnalysis:
      '(B) flew: 단순 과거로 미래 시점과 충돌 / (C) have been flying: 현재완료진행은 과거~현재 계속 / (D) had flown: 과거완료로 미래 문맥 불가',
    translation:
      '오늘 밤 바로 답장을 기대하지는 마세요. 밤 10시에 우리 대표단은 리스본을 향해 대서양 상공을 비행하고 있을 것입니다.',
  },
  {
    id: 'g-30',
    number: 30,
    section: 'grammar',
    category: '시제',
    subType: '현재완료진행',
    prompt:
      'For the past six months, the urban transit authority ________ contactless fare gates at every downtown subway station.',
    choices: ['has been installing', 'had installed', 'was installing', 'will install'],
    answerIndex: 0,
    formulaRule: 'For the past + 기간 → 현재완료 / 현재완료진행 (have/has been -ing)',
    clueWords: 'For the past six months (지난 6개월간 지금까지 계속)',
    explanation:
      '"For the past six months(지난 6개월 동안 지금까지)"는 현재완료진행형의 대표 시간 단서입니다. 단수 주어(authority)에 맞춰 "has been installing"이 정답입니다.',
    distractorAnalysis:
      '(B) had installed: 과거완료는 과거 기준 시점이 따로 필요 / (C) was installing: 과거진행은 현재까지의 기간 표현 불가 / (D) will install: 미래시제로 past six months와 모순',
    translation:
      '지난 6개월 동안 도시 교통 당국은 도심의 모든 지하철역에 비접촉식 개찰구를 설치해 오고 있다.',
  },
  {
    id: 'g-31',
    number: 31,
    section: 'grammar',
    category: '시제',
    subType: '과거완료진행',
    prompt:
      'When the publisher finally offered Clara a book deal in 2023, she ________ manuscripts on weekends for seven years.',
    choices: [
      'has been submitting',
      'had been submitting',
      'is submitting',
      'will have been submitting',
    ],
    answerIndex: 1,
    formulaRule: 'When + 과거시점(2023) + for 기간 → 주절 과거완료진행 (had been -ing)',
    clueWords: 'offered ~ in 2023 (과거 기준) + for seven years (그 이전 7년간 지속)',
    explanation:
      '2023년 계약 제안을 받은 과거 시점 이전부터 7년 동안 계속 원고를 투고해 오고 있었으므로, 대과거 계속을 나타내는 과거완료진행 "had been submitting"이 정답입니다.',
    distractorAnalysis:
      '(A) has been submitting: 현재 기준 계속으로 과거 시점(2023)과 불일치 / (C) is submitting: 현재진행 불가 / (D) will have been submitting: 미래완료진행으로 과거 사건과 모순',
    translation:
      '출판사가 2023년에 마침내 클라라에게 출간 계약을 제안했을 때, 그녀는 7년 동안 주말마다 원고를 투고해 오고 있었다.',
  },
  {
    id: 'g-32',
    number: 32,
    section: 'grammar',
    category: '시제',
    subType: '미래완료진행',
    prompt:
      'By next December, our marine biology institute ________ coral reef recovery along the southern coast for exactly a decade.',
    choices: [
      'will have been tracking',
      'tracked',
      'had been tracking',
      'is tracking',
    ],
    answerIndex: 0,
    formulaRule: 'By + 미래시점(next December) + for 기간 → 미래완료진행 (will have been -ing)',
    clueWords: 'By next December (미래 완료 기준) + for exactly a decade (계속 기간)',
    explanation:
      '"By next December(내년 12월이면)"와 기간 표현 "for exactly a decade(꼬박 10년째)"가 결합되어 미래 특정 시점까지의 계속 진행을 뜻하는 "will have been tracking"이 정답입니다.',
    distractorAnalysis:
      '(B) tracked: 과거 시제 / (C) had been tracking: 과거완료진행으로 미래 기준과 모순 / (D) is tracking: 현재진행은 By + 미래시점 + for 기간과 결합 불가',
    translation:
      '내년 12월이면 우리 해양생물학 연구소는 남부 해안의 산호초 회복을 꼬박 10년 동안 추적해 오고 있을 것이다.',
  },

  // 가정법 6문항 (가정법과거 3 + 가정법과거완료/혼합 3)
  {
    id: 'g-33',
    number: 33,
    section: 'grammar',
    category: '가정법',
    subType: '가정법과거',
    prompt:
      'A: Why don’t you commute by bicycle?\nB: If my office ________ closer to the river trail, I would ride my bike every morning.',
    choices: ['is', 'were', 'had been', 'will be'],
    answerIndex: 1,
    formulaRule: '가정법 과거: If + S + were, S + would + 동사원형',
    clueWords: 'I would ride (조동사 과거 + 동사원형)',
    explanation:
      '주절이 "would ride"이므로 현재 사실의 반대(사무실이 강변 자전거도로에서 멀다)를 가정하는 가정법 과거입니다. 따라서 If절의 be동사는 단수 주어 뒤에서도 "were"가 정답입니다.',
    distractorAnalysis:
      '(A) is: 직설법 현재로 주절 would ride와 호응 불가 / (C) had been: 가정법 과거완료이면 주절이 would have ridden이어야 함 / (D) will be: If절 미래시제 불가',
    translation:
      'A: 자전거로 출퇴근하는 게 어때요? / B: 제 사무실이 강변 자전거도로에 더 가깝다면, 매일 아침 자전거를 탈 텐데요.',
  },
  {
    id: 'g-34',
    number: 34,
    section: 'grammar',
    category: '가정법',
    subType: '가정법과거',
    prompt:
      'If the regional clinic extended its evening hours until 9 p.m., working parents ________ routine checkups much more easily.',
    choices: [
      'could schedule',
      'could have scheduled',
      'can schedule',
      'scheduled',
    ],
    answerIndex: 0,
    formulaRule: '가정법 과거: If + S + 과거동사(extended), S + would/could/might + 동사원형',
    clueWords: 'If ~ extended (과거동사) → 주절 조동사 과거 + V원형',
    explanation:
      'If절에 과거동사 "extended"가 쓰인 가정법 과거이므로, 주절은 반드시 조동사 과거형 + 동사원형인 "could schedule"이 와야 합니다.',
    distractorAnalysis:
      '(B) could have scheduled: 가정법 과거완료 주절(If절에 had extended 필요) / (C) can schedule: 직설법 현재로 If절 과거동사와 불일치 / (D) scheduled: 가정법 주절에는 조동사 필수',
    translation:
      '지역 병원이 저녁 진료 시간을 밤 9시까지 연장한다면, 직장인 부모들이 정기 검진을 훨씬 더 쉽게 예약할 수 있을 것이다.',
  },
  {
    id: 'g-35',
    number: 35,
    section: 'grammar',
    category: '가정법',
    subType: '가정법과거',
    prompt:
      'If the supplier knew about the customs surcharge in advance, they ________ a revised invoice immediately.',
    choices: ['will issue', 'would issue', 'would have issued', 'issued'],
    answerIndex: 1,
    formulaRule: '가정법 과거: If + S + 과거동사(knew), S + would + 동사원형',
    clueWords: 'If the supplier knew (과거동사)',
    explanation:
      'If절의 동사가 과거형 "knew"이므로 가정법 과거 공식에 따라 주절에는 "would issue"가 정답입니다.',
    distractorAnalysis:
      '(A) will issue: 직설법 미래로 If절 현재시제(knows)일 때 사용 / (C) would have issued: If절이 had known일 때 사용 / (D) issued: 가정법 주절 조동사 누락',
    translation:
      '공급업체가 통관 추가 요금을 미리 안다면, 즉시 수정된 송장을 발행할 텐데.',
  },
  {
    id: 'g-36',
    number: 36,
    section: 'grammar',
    category: '가정법',
    subType: '가정법과거완료',
    prompt:
      'A: Did you catch the keynote speech at the summit?\nB: No, my flight was delayed. If the plane ________ on time, I would have arrived before the opening remarks.',
    choices: ['landed', 'had landed', 'has landed', 'lands'],
    answerIndex: 1,
    formulaRule: '가정법 과거완료: If + S + had p.p., S + would/could/might + have p.p.',
    clueWords: 'my flight was delayed (과거 사실) + would have arrived (주절 과거완료)',
    explanation:
      '주절에 "would have arrived"가 왔으므로 과거 사실(비행기 지연)의 반대를 가정하는 가정법 과거완료입니다. 따라서 If절에는 "had landed"가 정답입니다.',
    distractorAnalysis:
      '(A) landed: 가정법 과거 If절로 주절 would arrive와 호응 / (C) has landed: 현재완료는 가정법 If절 불가 / (D) lands: 직설법 현재 불가',
    translation:
      'A: 서밋 기조연설 들으셨나요? / B: 아니요, 비행기가 연착됐어요. 비행기가 제시간에 착륙했더라면 개회사 전에 도착했을 텐데요.',
  },
  {
    id: 'g-37',
    number: 37,
    section: 'grammar',
    category: '가정법',
    subType: '가정법과거완료',
    prompt:
      'If the maintenance crew had replaced the worn gasket during last week’s inspection, the cooling pipe ________ yesterday.',
    choices: [
      'would not burst',
      'would not have burst',
      'will not burst',
      'had not burst',
    ],
    answerIndex: 1,
    formulaRule: '가정법 과거완료: If + S + had p.p., S + would not have p.p. + 과거 시점(yesterday)',
    clueWords: 'had replaced ~ last week + yesterday (과거 결과 확정)',
    explanation:
      'If절에 "had replaced"가 있고 주절 끝에 과거 부사 "yesterday"가 있으므로 가정법 과거완료 주절 "would not have burst"가 정답입니다. (burst는 burst-burst-burst 3단 동일)',
    distractorAnalysis:
      '(A) would not burst: 현재 결과(today/now)에 쓰는 혼합 가정법 형태 / (C) will not burst: 직설법 미래 / (D) had not burst: 주절에 조동사 would 누락',
    translation:
      '유지보수 팀이 지난주 점검 때 낡은 개스킷을 교체했더라면, 어제 냉각 파이프가 파열되지 않았을 것이다.',
  },
  {
    id: 'g-38',
    number: 38,
    section: 'grammar',
    category: '가정법',
    subType: '혼합가정법',
    prompt:
      'If we had invested in solar storage batteries three years ago, our warehouse ________ much lower utility bills now.',
    choices: [
      'would have paid',
      'would be paying',
      'paid',
      'will be paying',
    ],
    answerIndex: 1,
    formulaRule: '혼합 가정법: If + S + had p.p.(과거), S + would + V원형/be -ing + now',
    clueWords: 'had invested three years ago (과거) + now (현재)',
    explanation:
      '3년 전 과거 투자(had invested)가 지금(now)의 전기요금 절감으로 이어지는 혼합 가정법입니다. 따라서 주절에 "would be paying"이 정답입니다.',
    distractorAnalysis:
      '(A) would have paid: 과거 결과 표현으로 문미 now와 시제 충돌 / (C) paid: 직설법 과거 / (D) will be paying: 직설법 미래',
    translation:
      '3년 전에 태양광 저장 배터리에 투자했더라면, 우리 창고는 지금 훨씬 적은 공과금을 내고 있을 것이다.',
  },

  // 준동사 5문항 (to부정사 2, 동명사 2, 전치사/분사 1)
  {
    id: 'g-39',
    number: 39,
    section: 'grammar',
    category: '준동사',
    subType: 'to부정사',
    prompt:
      'Even after two rounds of mediation, the landlord refused ________ the commercial lease without an annual rent cap.',
    choices: ['renewing', 'to renew', 'renew', 'renewed'],
    answerIndex: 1,
    formulaRule: 'to부정사 전용 목적어 동사: refuse / decline / promise / afford / manage + to V',
    clueWords: 'refused ________ (refuse + to V 고정)',
    explanation:
      '동사 "refuse(거절하다)"는 반드시 to부정사(to renew)만을 목적어로 취하는 G-TELP 최빈출 동사입니다.',
    distractorAnalysis:
      '(A) renewing: refuse는 동명사 목적어 불가 / (C) renew: 동사원형 불가 / (D) renewed: 과거분사 불가',
    translation:
      '두 차례의 중재 이후에도 건물주는 연간 임대료 상한 없이는 상업용 임대차 계약을 갱신하기를 거부했다.',
  },
  {
    id: 'g-40',
    number: 40,
    section: 'grammar',
    category: '준동사',
    subType: '동명사',
    prompt:
      'Because several board members are traveling abroad, the chairperson decided to postpone ________ the annual budget until Thursday.',
    choices: ['to finalize', 'finalizing', 'finalize', 'finalized'],
    answerIndex: 1,
    formulaRule: '동명사(-ing) 전용 목적어 동사(MEGAFEPS-DA): postpone / put off / delay / finish + V-ing',
    clueWords: 'postpone ________ (postpone + V-ing 고정)',
    explanation:
      '앞에 "decided to"가 있어 헷갈리기 쉽지만, 빈칸을 직접 지배하는 동사는 "postpone(연기하다)"입니다. postpone은 동명사(-ing) 전용 동사이므로 "finalizing"이 정답입니다.',
    distractorAnalysis:
      '(A) to finalize: postpone은 to부정사를 목적어로 취하지 않음 / (C) finalize: 원형 불가 / (D) finalized: 과거분사는 목적어(the annual budget)를 취하는 능동 목적어 불가',
    translation:
      '이사회 위원 몇 명이 해외 출장 중이어서, 의장은 연간 예산 확정을 목요일까지 연기하기로 결정했다.',
  },
  {
    id: 'g-41',
    number: 41,
    section: 'grammar',
    category: '준동사',
    subType: 'to부정사',
    prompt:
      'Despite working on a modest budget, the indie studio managed ________ the animated short before the festival submission deadline.',
    choices: ['completing', 'to complete', 'complete', 'completed'],
    answerIndex: 1,
    formulaRule: 'to부정사 전용 목적어 동사: manage / fail / afford / hesitate / expect + to V',
    clueWords: 'managed ________ (manage to V = 간신히 ~해내다)',
    explanation:
      '"manage to V(가까스로 ~해내다)"는 G-TELP 준동사 빈출 고정 표현입니다. 따라서 "to complete"가 정답입니다.',
    distractorAnalysis:
      '(A) completing: manage는 동명사를 목적어로 취하지 않음 / (C) complete: 원형 불가 / (D) completed: 과거분사 불가',
    translation:
      '적은 예산으로 작업했음에도 불구하고, 그 인디 스튜디오는 영화제 출품 마감 전에 단편 애니메이션을 가까스로 완성해 냈다.',
  },
  {
    id: 'g-42',
    number: 42,
    section: 'grammar',
    category: '준동사',
    subType: '동명사',
    prompt:
      'The new HR director is considering ________ a four-day summer workweek to improve employee retention.',
    choices: ['to introduce', 'introducing', 'introduce', 'introduced'],
    answerIndex: 1,
    formulaRule: '동명사(-ing) 전용 목적어 동사: consider / mind / enjoy / admit / deny / practice + V-ing',
    clueWords: 'is considering ________ (consider + V-ing 고정)',
    explanation:
      '동사 "consider(고려하다)"는 목적어로 반드시 동명사(-ing)를 취합니다. "to introduce"는 대표 오답 함정입니다.',
    distractorAnalysis:
      '(A) to introduce: consider는 to부정사 목적어 불가 / (C) introduce: 원형 불가 / (D) introduced: 과거분사 불가',
    translation:
      '신임 인사 이사는 직원 근속률을 높이기 위해 여름철 주 4일 근무제 도입을 고려하고 있다.',
  },
  {
    id: 'g-43',
    number: 43,
    section: 'grammar',
    category: '준동사',
    subType: '전치사to+ing',
    prompt:
      'Having lived in Nordic cities for years, Henrik is completely accustomed to ________ to work in subzero temperatures.',
    choices: ['commute', 'commuting', 'commuted', 'have commuted'],
    answerIndex: 1,
    formulaRule: '전치사 to + 동명사(-ing): be accustomed to / be used to / look forward to / object to + V-ing',
    clueWords: 'is completely accustomed to ________ (전치사 to)',
    explanation:
      '"be accustomed to(~에 익숙하다)"의 to는 전치사이므로 뒤에 동명사 "commuting"이 와야 합니다.',
    distractorAnalysis:
      '(A) commute: to부정사 원형으로 착각하게 만드는 함정 / (C) commuted: 과거분사 불가 / (D) have commuted: 원형 완료부정사 불가',
    translation:
      '북유럽 도시들에서 수년간 살아온 헨릭은 영하의 기온에서 출근하는 것에 완전히 익숙하다.',
  },

  // should 생략 3문항
  {
    id: 'g-44',
    number: 44,
    section: 'grammar',
    category: 'should 생략',
    subType: '요구동사',
    prompt:
      'The aviation regulator demanded that the airline ________ every cabin pressure sensor within forty-eight hours.',
    choices: ['recalibrates', 'recalibrated', 'recalibrate', 'recalibrating'],
    answerIndex: 2,
    formulaRule: '요구·명령 동사(demand/order/require/request) + that + S + (should) + 동사원형',
    clueWords: 'demanded that the airline ________ (당위성 요구)',
    explanation:
      '요구 동사 "demanded" 뒤의 that절은 당위성을 나타내므로 주어(the airline)가 단수이고 주절이 과거여도 should가 생략된 동사원형 "recalibrate"가 정답입니다.',
    distractorAnalysis:
      '(A) recalibrates: 단수 현재 함정 / (B) recalibrated: 과거 시제 일치 함정 / (D) recalibrating: 분사는 절의 본동사 불가',
    translation:
      '항공 규제 당국은 그 항공사에 48시간 이내에 모든 객실 압력 센서를 재보정할 것을 요구했다.',
  },
  {
    id: 'g-45',
    number: 45,
    section: 'grammar',
    category: 'should 생략',
    subType: '제안동사',
    prompt:
      'During the strategy meeting, Elena proposed that the marketing budget ________ shifted from print magazines to short-form video.',
    choices: ['is', 'was', 'be', 'were'],
    answerIndex: 2,
    formulaRule: '제안 동사(propose/suggest/recommend) + that + S + (should) + be p.p.',
    clueWords: 'proposed that the marketing budget ________ shifted (당위성 수동태)',
    explanation:
      '제안 동사 "proposed" 뒤 that절에서 예산이 전환되어야 한다는 당위성 수동태이므로 "(should) be shifted"의 동사원형 "be"가 정답입니다.',
    distractorAnalysis:
      '(A) is: 직설법 현재 / (B) was: 주절 과거(proposed) 시제 일치 함정 / (D) were: 가정법 과거 혼동 유도 오답',
    translation:
      '전략 회의 중에 엘레나는 마케팅 예산을 인쇄 잡지에서 숏폼 영상으로 전환해야 한다고 제안했다.',
  },
  {
    id: 'g-46',
    number: 46,
    section: 'grammar',
    category: 'should 생략',
    subType: '필수형용사',
    prompt:
      'It is essential that every laboratory researcher ________ protective eyewear before entering the chemical storage room.',
    choices: ['wears', 'wore', 'wear', 'wearing'],
    answerIndex: 2,
    formulaRule: 'It is + essential/necessary/vital/important + that + S + (should) + 동사원형',
    clueWords: 'It is essential that + every laboratory researcher (단수 주어 함정)',
    explanation:
      '"It is essential that ~" 구문은 당위성을 요구하므로 단수 주어(every laboratory researcher) 뒤에도 should가 생략된 동사원형 "wear"가 정답입니다.',
    distractorAnalysis:
      '(A) wears: 3인칭 단수 -s 함정 / (B) wore: 과거 시제 / (D) wearing: 본동사 불가',
    translation:
      '모든 연구실 연구원이 화학 약품 보관실에 들어가기 전에 보안경을 착용하는 것이 필수적이다.',
  },

  // 조동사 2문항
  {
    id: 'g-47',
    number: 47,
    section: 'grammar',
    category: '조동사',
    subType: '문맥조동사',
    prompt:
      'A: Why is the lobby so crowded today?\nB: There is a regional tech expo upstairs, so the elevators ________ take longer than usual.',
    choices: ['might', 'must not', 'had better not', 'would rather'],
    answerIndex: 0,
    formulaRule: '약한 추측·가능성 조동사: may / might + 동사원형 (~일지도 모른다)',
    clueWords: 'regional tech expo upstairs → take longer than usual (가능성 추측)',
    explanation:
      '위층에서 테크 엑스포가 열리고 있어 엘리베이터가 평소보다 오래 걸릴 수 있다는 개연성·추측 문맥이므로 "might"가 가장 자연스럽습니다.',
    distractorAnalysis:
      '(B) must not: 금지("~해서는 안 된다")로 문맥 불일치 / (C) had better not: 충고 부정("~하지 않는 편이 낫다") / (D) would rather: 선호("차라리 ~하겠다")로 무생물 주어 elevators와 불일치',
    translation:
      'A: 오늘 로비가 왜 이렇게 붐비나요? / B: 위층에서 지역 테크 엑스포가 열려서 엘리베이터가 평소보다 오래 걸릴지도 몰라요.',
  },
  {
    id: 'g-48',
    number: 48,
    section: 'grammar',
    category: '조동사',
    subType: '과거추측',
    prompt:
      'Every single ticket for the symphony’s gala concert sold out in six minutes; the guest pianist ________ attracted an enormous following.',
    choices: ['must have', 'cannot have', 'should not have', 'need not have'],
    answerIndex: 0,
    formulaRule: '과거 사실에 대한 강한 긍정 추측: must have p.p. (~했음에 틀림없다)',
    clueWords: 'sold out in six minutes (확실한 긍정 근거)',
    explanation:
      '티켓이 6분 만에 전석 매진되었다는 명백한 근거를 바탕으로 "초청 피아니스트가 엄청난 팬층을 끌어들였음에 틀림없다"는 강한 긍정 추측 "must have (attracted)"가 정답입니다.',
    distractorAnalysis:
      '(B) cannot have: 정반대 의미("~했을 리가 없다") / (C) should not have: 과거 후회("~하지 말았어야 했다") / (D) need not have: 불필요한 과거 동작("~할 필요 없었는데 했다")',
    translation:
      '교향악단 갈라 콘서트 티켓이 6분 만에 전석 매진되었으니, 그 초청 피아니스트가 엄청난 팬층을 확보했음에 틀림없다.',
  },

  // 접속사 2문항
  {
    id: 'g-49',
    number: 49,
    section: 'grammar',
    category: '접속사',
    subType: '접속부사',
    prompt:
      'The prototype passed all durability tests in the desert; ________, it failed to maintain battery efficiency in freezing temperatures.',
    choices: ['therefore', 'however', 'moreover', 'although'],
    answerIndex: 1,
    formulaRule: '세미콜론(;) + 접속부사(however/therefore/moreover) + 콤마(,) 구조 & 역접 논리',
    clueWords: 'passed all tests ; ________ , failed to maintain (세미콜론+콤마 + 대조)',
    explanation:
      '세미콜론(;)과 콤마(,) 사이는 접속사가 아니라 접속부사 자리입니다. 사막 내구성 테스트는 통과했으나 혹한 배터리 효율은 실패했다는 역접 대조이므로 "however"가 정답입니다.',
    distractorAnalysis:
      '(A) therefore: 인과("그러므로")로 대조 문맥과 충돌 / (C) moreover: 첨가("게다가")로 대조 문맥과 불일치 / (D) although: 종속접속사이므로 뒤에 콤마(,)를 찍고 단독 연결 불가',
    translation:
      '그 시제품은 사막에서의 모든 내구성 시험을 통과했다. 그러나 영하의 기온에서는 배터리 효율을 유지하는 데 실패했다.',
  },
  {
    id: 'g-50',
    number: 50,
    section: 'grammar',
    category: '접속사',
    subType: '부사절접속사',
    prompt:
      'You will not be permitted to enter the archival vault ________ you present both a valid staff ID and a signed authorization slip.',
    choices: ['unless', 'despite', 'because of', 'whereas'],
    answerIndex: 0,
    formulaRule: '부정 조건 접속사 unless (= if ~ not, ~하지 않는 한) + 주어+동사',
    clueWords: 'will not be permitted ________ you present (조건 절)',
    explanation:
      '직원 신분증과 서명된 허가증을 모두 제시하지 않는 한(unless) 출입이 허가되지 않는다는 조건 문맥이며 뒤에 절(you present)이 오므로 접속사 "unless"가 정답입니다.',
    distractorAnalysis:
      '(B) despite: 양보 전치사로 절 연결 불가 / (C) because of: 이유 전치사로 절 연결 불가 / (D) whereas: 대조("~인 반면에")로 조건 문맥 불일치',
    translation:
      '유효한 직원 신분증과 서명된 허가증을 모두 제시하지 않는 한 기록 보관실에 출입할 수 없습니다.',
  },

  // 관계사 2문항
  {
    id: 'g-51',
    number: 51,
    section: 'grammar',
    category: '관계사',
    subType: '관계부사',
    prompt:
      'The renovated harbor district ________ the international film festival is held each October now features a waterfront promenade.',
    choices: ['which', 'where', 'who', 'what'],
    answerIndex: 1,
    formulaRule: '장소 선행사 + 관계부사 where + 완전한 절 (수동태 S + be p.p.는 완전한 절!)',
    clueWords: 'The renovated harbor district(장소) + the festival is held (완전한 수동태 절)',
    explanation:
      '선행사가 장소(harbor district)이고, 빈칸 뒤의 "the international film festival is held each October"는 수동태로 문장 성분이 빠짐없는 완전한 절입니다. 따라서 관계부사 "where(= in which)"가 정답입니다.',
    distractorAnalysis:
      '(A) which: 관계대명사 뒤에는 주어·목적어가 빠진 불완전한 절이 와야 함(in which라면 가능) / (C) who: 사람 선행사 전용 / (D) what: 선행사(harbor district)가 있으므로 사용 불가',
    translation:
      '매년 10월 국제 영화제가 열리는 재단장된 항구 지구는 이제 해변 산책로를 갖추고 있다.',
  },
  {
    id: 'g-52',
    number: 52,
    section: 'grammar',
    category: '관계사',
    subType: '선행사포함what',
    prompt:
      '________ surprised the board of trustees most was how rapidly the rural scholarship program achieved financial self-sufficiency.',
    choices: ['That', 'Which', 'What', 'Who'],
    answerIndex: 2,
    formulaRule: '선행사 포함 관계대명사 What + 불완전한 절 (= the thing that, ~하는 것)',
    clueWords: '선행사 없음 + ________ surprised(주어 빠진 불완전 절) + was(본동사)',
    explanation:
      '문장 맨 앞에 선행사가 없고, 빈칸 뒤에서 동사 "surprised"의 주어가 빠져 있는 불완전한 절을 이끌며 문장 전체의 주어(단수 취급 → was) 역할을 해야 하므로 관계대명사 "What"이 정답입니다.',
    distractorAnalysis:
      '(A) That: 접속사 that 뒤에는 완전한 절이 와야 함 / (B) Which: 선행사 없이 명사절 주어 불가 / (D) Who: 문맥상 사람이 아니라 사실("것")을 가리킴',
    translation:
      '이사회 위원들을 가장 놀라게 한 것은 농촌 장학 프로그램이 얼마나 빠르게 재정적 자립을 달성했는가였다.',
  },
];

export const FULL_GRAMMAR_BANK: Question[] = [
  ...BUILTIN_GRAMMAR_QUESTIONS,
  ...EXTRA_GRAMMAR_BANK,
];
