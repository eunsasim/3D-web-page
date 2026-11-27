export interface HangulCharMeta {
  char: string;
  kind: 'consonant' | 'vowel';
  nameKo: string;
  soundKo: string;
  originKo: string;
  strokes: number;
}

export const HANGUL_CONSONANTS: HangulCharMeta[] = [
  { char: 'ㄱ', kind: 'consonant', nameKo: '기역', soundKo: 'g / k', originKo: '어금니(혀뿌리)가 목구멍을 막는 모양', strokes: 1 },
  { char: 'ㄴ', kind: 'consonant', nameKo: '니은', soundKo: 'n', originKo: '혀끝이 윗잇몸에 닿는 모양', strokes: 1 },
  { char: 'ㄷ', kind: 'consonant', nameKo: '디귿', soundKo: 'd / t', originKo: 'ㄴ에서 소리가 더 세져 획을 더한 글자', strokes: 2 },
  { char: 'ㄹ', kind: 'consonant', nameKo: '리을', soundKo: 'r / l', originKo: '혀가 꼬부라져 굴러가는 모양', strokes: 3 },
  { char: 'ㅁ', kind: 'consonant', nameKo: '미음', soundKo: 'm', originKo: '다문 입술의 네모난 모양', strokes: 3 },
  { char: 'ㅂ', kind: 'consonant', nameKo: '비읍', soundKo: 'b / p', originKo: 'ㅁ에서 입술 터지는 소리를 더한 글자', strokes: 4 },
  { char: 'ㅅ', kind: 'consonant', nameKo: '시옷', soundKo: 's', originKo: '날카로운 이(치아)의 뾰족한 모양', strokes: 2 },
  { char: 'ㅇ', kind: 'consonant', nameKo: '이응', soundKo: 'ng / 무음', originKo: '둥근 목구멍의 모양', strokes: 1 },
  { char: 'ㅈ', kind: 'consonant', nameKo: '지읒', soundKo: 'j', originKo: 'ㅅ 위에 윗잇몸 막는 획을 더한 글자', strokes: 3 },
  { char: 'ㅊ', kind: 'consonant', nameKo: '치읓', soundKo: 'ch', originKo: 'ㅈ에 거센 숨결 획을 더한 글자', strokes: 4 },
  { char: 'ㅋ', kind: 'consonant', nameKo: '키읔', soundKo: 'k', originKo: 'ㄱ에 거센 숨결 획을 더한 글자', strokes: 2 },
  { char: 'ㅌ', kind: 'consonant', nameKo: '티읕', soundKo: 't', originKo: 'ㄷ에 거센 숨결 획을 더한 글자', strokes: 3 },
  { char: 'ㅍ', kind: 'consonant', nameKo: '피읖', soundKo: 'p', originKo: 'ㅂ을 펼치듯 거센 소리를 담은 글자', strokes: 4 },
  { char: 'ㅎ', kind: 'consonant', nameKo: '히읗', soundKo: 'h', originKo: 'ㅇ 위에 목청 울림 획을 더한 글자', strokes: 3 },
];

export const HANGUL_VOWELS: HangulCharMeta[] = [
  { char: 'ㅏ', kind: 'vowel', nameKo: '아', soundKo: 'a', originKo: '사람(ㅣ) 바깥쪽에 하늘(·)이 솟은 밝은 소리', strokes: 2 },
  { char: 'ㅑ', kind: 'vowel', nameKo: '야', soundKo: 'ya', originKo: 'ㅏ에 하늘(·)이 한 번 더 더해진 소리', strokes: 3 },
  { char: 'ㅓ', kind: 'vowel', nameKo: '어', soundKo: 'eo', originKo: '사람(ㅣ) 안쪽으로 하늘(·)이 든 깊은 소리', strokes: 2 },
  { char: 'ㅕ', kind: 'vowel', nameKo: '여', soundKo: 'yeo', originKo: 'ㅓ에 하늘(·)이 한 번 더 더해진 소리', strokes: 3 },
  { char: 'ㅗ', kind: 'vowel', nameKo: '오', soundKo: 'o', originKo: '땅(ㅡ) 위로 하늘(·)이 떠오른 밝은 소리', strokes: 2 },
  { char: 'ㅛ', kind: 'vowel', nameKo: '요', soundKo: 'yo', originKo: 'ㅗ에 하늘(·)이 한 번 더 더해진 소리', strokes: 3 },
  { char: 'ㅜ', kind: 'vowel', nameKo: '우', soundKo: 'u', originKo: '땅(ㅡ) 아래로 하늘(·)이 내린 그윽한 소리', strokes: 2 },
  { char: 'ㅠ', kind: 'vowel', nameKo: '유', soundKo: 'yu', originKo: 'ㅜ에 하늘(·)이 한 번 더 더해진 소리', strokes: 3 },
  { char: 'ㅡ', kind: 'vowel', nameKo: '으', soundKo: 'eu', originKo: '평평하고 고요한 땅의 모양', strokes: 1 },
  { char: 'ㅣ', kind: 'vowel', nameKo: '이', soundKo: 'i', originKo: '하늘과 땅 사이에 곧게 서 있는 사람의 모양', strokes: 1 },
];

export const ALL_HANGUL_CHARS: HangulCharMeta[] = [
  ...HANGUL_CONSONANTS,
  ...HANGUL_VOWELS,
];
