/**
 * G-TELP Level 2 고빈출 어휘·숙어·관용구 내장 사전
 * 문제 풀이 중 단어나 숙어를 더블탭/드래그할 때 자동으로 한국어 뜻을 찾아 채워줍니다.
 */
export const GTELP_DICTIONARY: Record<string, string> = {
  // 숙어 & 관용구 (Phrasal Verbs & Idioms)
  'look forward to': '~을 고대하다 (전치사 to + V-ing)',
  'looking forward to': '~을 고대하다 (전치사 to + V-ing)',
  'in charge of': '~을 책임지고 있는, 담당하는',
  'drag on': '지루하게 길어지다, 질질 끌다',
  'dragged on': '길어졌다 (drag on: 질질 끌다)',
  'hand over': '넘겨주다, 인계하다',
  'back up': '백업하다, 지지하다',
  'backed up': '백업했다 (back up)',
  'put off': '연기하다, 미루다 (+ V-ing)',
  'give up': '포기하다 (+ V-ing)',
  'take effect': '효력을 발휘하다, 시행되다',
  'on schedule': '예정대로, 정시에',
  'at all times': '항상, 언제나',
  'in advance': '미리, 사전에',
  'regardless of': '~에 상관없이',
  'cut down on': '~을 줄이다, 삭감하다',
  'keep out': '막다, 들어오지 못하게 하다',
  'account for': '(비율을) 차지하다; 설명하다',
  'prior to': '~에 앞서, ~이전에',
  'at the moment': '지금 당장, 현재',
  'be accustomed to': '~에 익숙하다 (전치사 to + V-ing)',
  'be used to': '~에 익숙하다 (전치사 to + V-ing)',
  'object to': '~에 반대하다 (전치사 to + V-ing)',
  'contribute to': '~에 기여하다 (전치사 to + V-ing)',
  'when it comes to': '~에 관한 한 (전치사 to + V-ing)',
  'by the time': '~할 때쯤에는',
  'ever since': '~한 이래로 줄곧',
  'even if': '비록 ~일지라도',
  'except for': '~을 제외하고',
  'because of': '~때문에 (전치사)',
  'in hopes that': '~하기를 바라며',
  'tend to': '~을 돌보다; ~하는 경향이 있다',
  'leave behind': '남겨두다, 남기다',
  'point to': '~을 가리키다, 시사하다',
  'sell out': '매진되다',
  'sold out': '매진되었다 (sell out)',

  // 문법 & 독해 핵심 어휘
  thesis: '논문, 논제',
  revise: '수정하다, 개정하다',
  revised: '수정된, 개정된 (동의어: modified)',
  reserve: '비축량, 예비량; 예약하다',
  municipal: '시의, 지방 자치 단체의',
  archive: '기록 보관소, 아카이브',
  catalogue: '목록화하다, 분류하다',
  cataloguing: '목록화하는 것',
  delegation: '대표단',
  tariff: '관세',
  clause: '조항, 절',
  postpone: '연기하다 (+ V-ing)',
  unobstructed: '방해받지 않은, 막히지 않은',
  imperative: '필수적인, 반드시 해야 하는 (that + V원형)',
  essential: '필수적인 (that + V원형)',
  audit: '회계 감사; 감사하다',
  brief: '브리핑하다, 간략히 보고하다; 짧은',
  confidentiality: '기밀성, 비밀 유지',
  transmit: '전송하다, 전달하다',
  transmitting: '전송하는 것',
  projection: '전망치, 예상치',
  unsecured: '보안되지 않은, 무담보의',
  supervise: '감독하다, 관리하다',
  fellowship: '연구 장학금, 펠로우십',
  fluently: '유창하게',
  curator: '큐레이터, 박물관 학예사',
  restoration: '복원, 회복',
  grant: '보조금; 승인하다, 허가하다',
  secure: '확보하다; 안전한',
  prototype: '시제품, 원형',
  demonstrate: '시연하다, 입증하다',
  surge: '급증, 쇄도',
  assembly: '조립, 집회',
  inspect: '점검하다, 시찰하다',
  automated: '자동화된',
  facility: '시설, 설비',
  brochure: '안내 책자, 브로슈어',
  ledger: '회계 원장',
  invoice: '송장, 청구서',
  verify: '검증하다, 확인하다',
  migration: '이주, (시스템) 이전',
  reconstruct: '재구성하다, 복구하다',
  manually: '수동으로',
  acoustic: '음향의, 청각의',
  coverage: '보장 범위, 배송 권역, 보도',
  trustee: '이사, 수탁자',
  'self-sufficiency': '자립, 자급자족',
  alumni: '동문, 졸업생들',
  formidable: '매우 뛰어난, 대단한, 만만치 않은 (동의어: impressive)',
  tuition: '수업료, 등록금',
  enrollment: '등록, 입학자 수',
  erupt: '발발하다, 폭발하다',
  scarce: '부족한, 드문',
  civilian: '민간인',
  engagement: '교전, 전투; 약속',
  physician: '내과 의사',
  humanitarian: '인도주의적인',
  lobby: '로비하다, 설득하다 (동의어: persuade)',
  lobbied: '설득했다, 로비했다 (동의어: persuaded)',
  ratify: '비준하다, 공식 승인하다',
  ratified: '비준했다 (ratify)',
  impartial: '공정한, 편견 없는',
  devastating: '파괴적인, 엄청난 충격을 주는',
  urbanization: '도시화',
  disrupt: '방해하다, 차질을 빚게 하다',
  conventional: '전통적인, 관례적인',
  produce: '농산물; 생산하다',
  hydroponic: '수경 재배의',
  runoff: '유출수, 빗물 유출',
  proximity: '근접함, 가까움',
  adjacent: '인접한, 가까운',
  curtail: '줄이다, 축소하다 (동의어: reduce)',
  spoilage: '부패, 손상',
  pesticide: '농약, 살충제',
  hurdle: '장애물, 난관',
  restructure: '구조조정하다',
  substantial: '상당한, 막대한',
  staple: '주식, 주요 산물',
  viable: '실행 가능한, 지속 가능한 (동의어: workable)',
  perishable: '상하기 쉬운, 부패하기 쉬운',
  complement: '보완하다 (동의어: supplement)',
  dynasty: '왕조',
  stipend: '장려금, 급여',
  inquiry: '탐구, 조사, 문의',
  compile: '편찬하다, 수집하다',
  rhetoric: '수사학',
  circumference: '둘레, 원주',
  remarkable: '놀라운, 주목할 만한 (동의어: extraordinary)',
  catastrophic: '파국적인, 대재앙의',
  siege: '포위 공격',
  testimony: '증언, 증거',
  persist: '지속되다, 고집하다',
  unrest: '불안, 내란, 소동',
  erode: '침식하다, 서서히 약화시키다 (동의어: weaken)',
  eroded: '침식했다, 약화시켰다 (동의어: weakened)',
  enduring: '오래 지속되는, 영속적인',
  blueprint: '청사진, 설계도',
  milestone: '중요한 이정표, 획기적 사건',
  procurement: '조달, 구매',
  dispatch: '배차, 발송; 파견하다',
  corridor: '운송 회랑, 통로, 구간',
  recurring: '반복되는, 정기적인',
  designated: '지정된',
  complimentary: '무료의 (동의어: free); 칭찬하는',
  steadfast: '변함없는, 확고한, 충실한 (동의어: loyal)',
  freight: '화물, 화물 운송',
  surcharge: '추가 요금',
  mediation: '중재, 조정',
  lease: '임대차 계약',
  retention: '유지, 근속(률)',
  recalibrate: '재보정하다',
  durability: '내구성',
  promenade: '산책로',
  vault: '보관실, 금고',
  gasket: '개스킷(밀봉 부품)',
  manuscript: '원고, 사본',
  hailstorm: '우박 폭풍',
};

export function lookupGtelpTerm(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z-]+$/g, '')
    .replace(/\s+/g, ' ');

  if (!cleaned) return '';
  if (GTELP_DICTIONARY[cleaned]) return GTELP_DICTIONARY[cleaned];

  // Try stripping simple inflectional endings (-s, -es, -ed, -ing)
  const candidates: string[] = [];
  if (cleaned.endsWith('ies') && cleaned.length > 4) {
    candidates.push(`${cleaned.slice(0, -3)}y`);
  }
  if (cleaned.endsWith('es') && cleaned.length > 3) {
    candidates.push(cleaned.slice(0, -2));
  }
  if (cleaned.endsWith('s') && cleaned.length > 3) {
    candidates.push(cleaned.slice(0, -1));
  }
  if (cleaned.endsWith('ied') && cleaned.length > 4) {
    candidates.push(`${cleaned.slice(0, -3)}y`);
  }
  if (cleaned.endsWith('ed') && cleaned.length > 4) {
    candidates.push(cleaned.slice(0, -2));
    candidates.push(`${cleaned.slice(0, -2)}e`);
  }
  if (cleaned.endsWith('ing') && cleaned.length > 5) {
    candidates.push(cleaned.slice(0, -3));
    candidates.push(`${cleaned.slice(0, -3)}e`);
  }

  for (const cand of candidates) {
    if (GTELP_DICTIONARY[cand]) return GTELP_DICTIONARY[cand];
  }

  return '';
}
