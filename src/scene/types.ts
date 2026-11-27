export type GyubangActivity = 'embroidery' | 'dyeing' | 'minhwa' | 'hangul' | 'jogakbo';

export type CraftFocus = 'wheel' | GyubangActivity;

export type PrincessMode = 'craft' | 'walk' | 'tea';

export type InteractTargetId =
  | GyubangActivity
  | 'wheel'
  | 'backyard_garden'
  | 'princess'
  | 'sejong'
  | 'soheon'
  | 'jangyeongsil'
  | 'tea_pavilion'
  | 'flower_lotus'
  | 'flower_peony'
  | 'world_pickup'
  | 'world_bug'
  | 'pond_fish'
  | 'garden_tree';

export type HanbokPaletteId =
  | 'royal_sunflower'
  | 'coral_jade'
  | 'plum_gold'
  | 'celadon_peach'
  | 'indigo_cream';

export type DyeColorId = 'jjok' | 'honghwa' | 'chija' | 'ssuk';

export type TimeOfDayId =
  | 'morning'
  | 'forenoon'
  | 'noon'
  | 'afternoon'
  | 'evening'
  | 'night';

export type WeatherKind = 'clear' | 'cloudy' | 'rain' | 'snow' | 'wind';

export type CameraViewId =
  | 'overview'
  | 'princess'
  | 'wheel'
  | 'backyard'
  | 'sejong'
  | 'soheon'
  | 'jangyeongsil'
  | 'tea';

export interface ActivityMeta {
  id: GyubangActivity;
  titleKo: string;
  subtitleKo: string;
  descriptionKo: string;
  cameraTarget: [number, number, number];
  cameraPosition: [number, number, number];
  craftSpot: [number, number];
}

export interface HanbokPaletteMeta {
  id: HanbokPaletteId;
  nameKo: string;
  danguiHex: string;
  chimaHex: string;
  trimHex: string;
  ribbonHex: string;
  goldHex: string;
}

export interface DyeColorMeta {
  id: DyeColorId;
  nameKo: string;
  botanicalKo: string;
  hex: string;
  liquidHex: string;
}

export interface TimeOfDayMeta {
  id: TimeOfDayId;
  nameKo: string;
  skyHex: string;
  fogHex: string;
  fogDensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  lanternIntensity: number;
}

export interface DialogueChoice {
  label: string;
  nextNodeId: string | null;
  rewardTag?: string;
}

export interface DialogueNode {
  id: string;
  speakerName: string;
  speakerRole: string;
  speakerAccent: string;
  lines: string[];
  choices?: DialogueChoice[];
}

export const ACTIVITIES: Record<GyubangActivity, ActivityMeta> = {
  embroidery: {
    id: 'embroidery',
    titleKo: '전통 자수 존',
    subtitleKo: '비단 위 연꽃과 나비 수놓기',
    descriptionKo:
      '전통 자수 존에 앉아 고운 명주 비단천을 수틀에 매고 오색 명주실로 연꽃과 나비를 한 땀씩 수놓습니다.',
    cameraTarget: [-5.4, 0.9, -2.6],
    cameraPosition: [-3.4, 2.15, -0.35],
    craftSpot: [-5.4, -2.6],
  },
  dyeing: {
    id: 'dyeing',
    titleKo: '천연 염색 존',
    subtitleKo: '쪽·홍화·치자 자연빛 물들이기',
    descriptionKo:
      '천연 염색 존에서 쪽빛, 홍화, 치자 물감을 옹기 독에 우려내어 나무 막대로 저어가며 비단에 자연의 색을 물들입니다.',
    cameraTarget: [-6.8, 0.95, 2.8],
    cameraPosition: [-4.2, 2.35, 5.25],
    craftSpot: [-6.8, 2.8],
  },
  minhwa: {
    id: 'minhwa',
    titleKo: '민화 그리기 존',
    subtitleKo: '까치와 모란도 화폭에 담기',
    descriptionKo:
      '민화 그리기 존 화판 앞에 앉아 부귀영화를 뜻하는 모란꽃과 기쁜 소식을 전하는 까치를 붓으로 정성스레 그립니다.',
    cameraTarget: [5.5, 0.9, -2.4],
    cameraPosition: [3.3, 2.15, -0.1],
    craftSpot: [5.5, -2.4],
  },
  hangul: {
    id: 'hangul',
    titleKo: '한글 공부 존',
    subtitleKo: '훈민정음 붓글씨와 경서 익히기',
    descriptionKo:
      '한글 공부 존 서안 앞에 앉아 아바마마 세종대왕께서 창제하신 훈민정음을 한지 위에 붓으로 써 내려가며 학문을 익힙니다.',
    cameraTarget: [6.2, 0.85, 3.8],
    cameraPosition: [3.8, 2.15, 6.05],
    craftSpot: [6.2, 3.8],
  },
  jogakbo: {
    id: 'jogakbo',
    titleKo: '조각보 규방 존',
    subtitleKo: '천연염색 천 이어 복 싸기',
    descriptionKo:
      '조각보 규방 존 바느질 상 앞에 앉아 쪽·홍화·치자·쑥으로 물들인 천연염색 비단 조각을 감침질로 이어 고운 오색 조각보를 완성합니다.',
    cameraTarget: [-5.6, 0.9, 6.4],
    cameraPosition: [-3.3, 2.25, 8.85],
    craftSpot: [-5.6, 6.4],
  },
};

export const HANBOK_PALETTES: Record<HanbokPaletteId, HanbokPaletteMeta> = {
  royal_sunflower: {
    id: 'royal_sunflower',
    nameKo: '공주 황금·진달래',
    danguiHex: '#eec84b',
    chimaHex: '#e25b92',
    trimHex: '#fbf5ea',
    ribbonHex: '#cf3c78',
    goldHex: '#ebc055',
  },
  coral_jade: {
    id: 'coral_jade',
    nameKo: '홍매·비취',
    danguiHex: '#2f6f68',
    chimaHex: '#d45b68',
    trimHex: '#f5ead6',
    ribbonHex: '#b33246',
    goldHex: '#e6be6a',
  },
  plum_gold: {
    id: 'plum_gold',
    nameKo: '자주·금박',
    danguiHex: '#6b2747',
    chimaHex: '#e0896b',
    trimHex: '#f7eee0',
    ribbonHex: '#d4af5a',
    goldHex: '#f0cc75',
  },
  celadon_peach: {
    id: 'celadon_peach',
    nameKo: '청자·연분홍',
    danguiHex: '#739e90',
    chimaHex: '#ea9da6',
    trimHex: '#fcf6ec',
    ribbonHex: '#c85a6f',
    goldHex: '#e8c474',
  },
  indigo_cream: {
    id: 'indigo_cream',
    nameKo: '쪽빛·옥색',
    danguiHex: '#244675',
    chimaHex: '#8ab4a7',
    trimHex: '#faf4e8',
    ribbonHex: '#d15a56',
    goldHex: '#e7c168',
  },
};

export const DYE_COLORS: Record<DyeColorId, DyeColorMeta> = {
  jjok: {
    id: 'jjok',
    nameKo: '쪽빛',
    botanicalKo: '전통 쪽염',
    hex: '#285284',
    liquidHex: '#18375d',
  },
  honghwa: {
    id: 'honghwa',
    nameKo: '홍화빛',
    botanicalKo: '잇꽃 연지',
    hex: '#cf5367',
    liquidHex: '#9e3347',
  },
  chija: {
    id: 'chija',
    nameKo: '치자빛',
    botanicalKo: '치자 열매',
    hex: '#e2a93b',
    liquidHex: '#b87f1c',
  },
  ssuk: {
    id: 'ssuk',
    nameKo: '쑥빛',
    botanicalKo: '봄 쑥잎',
    hex: '#678c62',
    liquidHex: '#42613e',
  },
};

export const TIME_PRESETS: Record<TimeOfDayId, TimeOfDayMeta> = {
  morning: {
    id: 'morning',
    nameKo: '아침',
    skyHex: '#dfd3cb',
    fogHex: '#dfd3cb',
    fogDensity: 0.017,
    sunColor: '#ffdcc4',
    sunIntensity: 1.95,
    sunPosition: [12, 6.5, 6],
    hemiSky: '#c7d9ec',
    hemiGround: '#7a6558',
    hemiIntensity: 1.0,
    lanternIntensity: 0.65,
  },
  forenoon: {
    id: 'forenoon',
    nameKo: '오전',
    skyHex: '#cce0f0',
    fogHex: '#cce0f0',
    fogDensity: 0.014,
    sunColor: '#fff4df',
    sunIntensity: 2.55,
    sunPosition: [9.5, 11.5, 7],
    hemiSky: '#b8d9f5',
    hemiGround: '#7e6b56',
    hemiIntensity: 1.08,
    lanternIntensity: 0.2,
  },
  noon: {
    id: 'noon',
    nameKo: '낮',
    skyHex: '#bfdcf4',
    fogHex: '#c6dff4',
    fogDensity: 0.012,
    sunColor: '#fff9ed',
    sunIntensity: 2.95,
    sunPosition: [2.5, 15.5, 5],
    hemiSky: '#d2e9fc',
    hemiGround: '#877259',
    hemiIntensity: 1.15,
    lanternIntensity: 0.08,
  },
  afternoon: {
    id: 'afternoon',
    nameKo: '오후',
    skyHex: '#e7dac8',
    fogHex: '#e4d6c4',
    fogDensity: 0.015,
    sunColor: '#ffe0b2',
    sunIntensity: 2.6,
    sunPosition: [-7.5, 10.0, 8.5],
    hemiSky: '#c7dbee',
    hemiGround: '#826952',
    hemiIntensity: 1.0,
    lanternIntensity: 0.55,
  },
  evening: {
    id: 'evening',
    nameKo: '저녁',
    skyHex: '#c47b68',
    fogHex: '#be7665',
    fogDensity: 0.018,
    sunColor: '#ff9b6a',
    sunIntensity: 1.75,
    sunPosition: [-12.5, 4.5, 4.5],
    hemiSky: '#8f6d88',
    hemiGround: '#4a322b',
    hemiIntensity: 0.78,
    lanternIntensity: 2.15,
  },
  night: {
    id: 'night',
    nameKo: '밤',
    skyHex: '#171d2c',
    fogHex: '#171d2c',
    fogDensity: 0.02,
    sunColor: '#9fb8e8',
    sunIntensity: 0.95,
    sunPosition: [-7, 12, -5],
    hemiSky: '#3b4e78',
    hemiGround: '#241e1b',
    hemiIntensity: 0.6,
    lanternIntensity: 3.4,
  },
};

export interface WeatherMeta {
  id: WeatherKind;
  nameKo: string;
  icon: string;
  windFactor: number;
}

export const WEATHER_META: Record<WeatherKind, WeatherMeta> = {
  clear: { id: 'clear', nameKo: '맑음', icon: '☀️', windFactor: 1.0 },
  cloudy: { id: 'cloudy', nameKo: '흐림', icon: '☁️', windFactor: 1.2 },
  rain: { id: 'rain', nameKo: '비', icon: '🌧️', windFactor: 1.6 },
  snow: { id: 'snow', nameKo: '눈', icon: '❄️', windFactor: 1.15 },
  wind: { id: 'wind', nameKo: '바람', icon: '🍃', windFactor: 2.65 },
};

export const CAMERA_VIEWS: Record<
  CameraViewId,
  { nameKo: string; position: [number, number, number]; target: [number, number, number] }
> = {
  overview: {
    nameKo: '넓은 궁궐 정원',
    position: [0.0, 9.2, 14.8],
    target: [0, 0.9, 0.8],
  },
  princess: {
    nameKo: '공주 호랑이',
    position: [1.35, 1.75, 2.0],
    target: [0, 1.05, -0.25],
  },
  wheel: {
    nameKo: '물레·바퀴',
    position: [2.0, 1.45, 1.65],
    target: [0.25, 0.85, 0.05],
  },
  backyard: {
    nameKo: '뒷마당 꽃밭',
    position: [3.8, 4.1, -5.0],
    target: [0, 0.35, -10.8],
  },
  sejong: {
    nameKo: '아바마마 정원',
    position: [11.6, 2.8, 3.4],
    target: [9.0, 1.15, -0.8],
  },
  soheon: {
    nameKo: '어마마마 다원',
    position: [-11.6, 2.8, 3.4],
    target: [-9.0, 1.15, -0.4],
  },
  jangyeongsil: {
    nameKo: '장영실 과학 마당',
    position: [7.1, 2.75, 10.6],
    target: [4.8, 1.0, 6.8],
  },
  tea: {
    nameKo: '연꽃 다정 정자',
    position: [0.2, 2.25, 8.4],
    target: [-2.2, 0.85, 6.2],
  },
};

export const SCENE_COORDS = {
  sejong: { x: 9.2, z: -1.0, interactRadius: 2.35 },
  soheon: { x: -9.2, z: -0.4, interactRadius: 2.35 },
  jangyeongsil: { x: 4.8, z: 6.8, interactRadius: 2.35 },
  wheel: { x: 0.0, z: 0.05, interactRadius: 2.0 },
  teaPavilion: { x: -2.2, z: 6.2, deckY: 0.24, interactRadius: 2.05 },
  flowerLotus: { x: 1.4, z: 3.45, interactRadius: 1.9 },
  flowerPeony: { x: -3.6, z: 0.95, interactRadius: 1.75 },
  backyardGarden: { x: 0.0, z: -9.1, interactRadius: 2.75 },
};

export function buildSejongDialogue(
  activity: GyubangActivity,
  discoveredCount: number,
): Record<string, DialogueNode> {
  const activityReactions: Record<GyubangActivity, string> = {
    embroidery:
      '오색 비단실로 연꽃과 나비를 수놓았다더구나! 한 땀 한 땀 정성을 들이는 마음이야말로 큰 학문과 다르지 않느니라.',
    dyeing:
      '쪽빛과 홍화로 고운 천연 물감을 들였구나. 자연의 이치를 살펴 삶을 윤택하게 하는 모습이 참으로 대견하구나!',
    minhwa:
      '모란과 까치를 그린 민화에 생기가 넘치는구나! 백성들이 기쁨을 나누는 따뜻하고 소박한 화풍이 참 좋구나.',
    hangul:
      '훈민정음을 또박또박 붓으로 익히는 모습을 보니 아바마마의 마음이 든든하구나!',
    jogakbo:
      '쪽빛과 홍화, 치자빛 천연염색 비단 조각을 아껴 이어 붙여 복을 담는 조각보를 지었구나! 작은 천 하나도 귀하게 여기는 마음이 참 어질도다.',
  };

  return {
    root: {
      id: 'root',
      speakerName: '세종대왕 아빠 호랑이',
      speakerRole: '한글 스승 · 공주마마의 아바마마',
      speakerAccent: '#b83732',
      lines: [
        '허허, 우리 어여쁜 아기 공주 호랑이가 아바마마를 보러 왔구나! 오늘도 작은 꼬리가 살랑살랑 참 사랑스럽구나.',
        '오늘은 아바마마와 함께 훈민정음 한글 원리를 배워보겠느냐? 다 배우고 나면 정원을 거닐며 꽃도 보고 정자에서 차도 한 잔 마시렴.',
      ],
      choices: [
        { label: '네! 한글 배우기 수업 듣기', nextNodeId: 'lesson_1' },
        { label: '요즘 익힌 규방 배움 자랑하기', nextNodeId: 'share_craft' },
        { label: '정원 산책 다녀올게요!', nextNodeId: null },
      ],
    },
    lesson_1: {
      id: 'lesson_1',
      speakerName: '세종대왕 아빠 호랑이',
      speakerRole: '한글 배움 시간',
      speakerAccent: '#b83732',
      lines: [
        '자, 칠판을 보거라. 우리 한글의 기본 자음 다섯 글자(ㄱ, ㄴ, ㅁ, ㅅ, ㅇ)는 사람이 말을 할 때 발음하는 기관의 모양을 본떠 만들었느니라.',
        '모음은 하늘(·), 땅(ㅡ), 사람(ㅣ) 세 가지 천지인(天地人)을 바탕으로 조합하였지. 자, 공주야! 다음 중 땅을 본뜬 모음은 무엇일까?',
      ],
      choices: [
        { label: '1. 평평한 땅을 닮은 "ㅡ"', nextNodeId: 'lesson_correct', rewardTag: 'sejong_lesson' },
        { label: '2. 둥근 하늘을 닮은 "·"', nextNodeId: 'lesson_retry' },
      ],
    },
    lesson_correct: {
      id: 'lesson_correct',
      speakerName: '세종대왕 아빠 호랑이',
      speakerRole: '한글 배움 완료!',
      speakerAccent: '#b83732',
      lines: [
        '허허허! 역시 우리 공주마마답구나! 정확히 맞혔느니라! "ㅡ"는 평평한 땅, "ㅣ"는 서 있는 사람, "·"는 둥근 하늘을 뜻하지.',
        '오늘 한글 공부를 아주 훌륭히 마쳤구나! 이제 학문이 끝났으니 꽃핀 정원을 산책하고 정자에 앉아 향기로운 차도 즐겨보거라.',
      ],
      choices: [{ label: '고맙사옵니다, 아바마마!', nextNodeId: null }],
    },
    lesson_retry: {
      id: 'lesson_retry',
      speakerName: '세종대왕 아빠 호랑이',
      speakerRole: '한글 배움 시간',
      speakerAccent: '#b83732',
      lines: [
        '아깝구나! 둥근 점(·)은 하늘을 본뜬 것이란다. 그렇다면 평평한 땅을 본뜬 모음은 무엇일지 다시 골라보렴!',
      ],
      choices: [
        { label: '아하! 평평한 "ㅡ" 이옵니다!', nextNodeId: 'lesson_correct', rewardTag: 'sejong_lesson' },
      ],
    },
    share_craft: {
      id: 'share_craft',
      speakerName: '세종대왕 아빠 호랑이',
      speakerRole: '한글 스승 · 공주마마의 아바마마',
      speakerAccent: '#b83732',
      lines: [
        activityReactions[activity],
        discoveredCount >= 6
          ? '벌써 한글과 규방 문화, 정원 산책까지 두루 섭렵하였구나! 온 나라의 본보기가 될 공주마마로다.'
          : '어마마마께도 가서 규방 문화 이야기를 여쭈어 보거라.',
      ],
      choices: [
        { label: '한글 수업도 들을게요!', nextNodeId: 'lesson_1' },
        { label: '네, 아바마마!', nextNodeId: null },
      ],
    },
  };
}

export function buildSoheonDialogue(
  hanbokName: string,
  dyeName: string,
): Record<string, DialogueNode> {
  return {
    root: {
      id: 'root',
      speakerName: '소헌왕후 심씨 엄마 호랑이',
      speakerRole: '규방 스승 · 공주마마의 어마마마',
      speakerAccent: '#6b2747',
      lines: [
        '어머나, 우리 작은 공주마마 오셨구나! 어마마마 품보다 훨씬 아담하고 앙증맞은 모습이 모란꽃보다 어여쁘구나.',
        `지금 입은 '${hanbokName}' 배색 한복과 '${dyeName}' 빛깔 비단이 참 곱구나. 어마마마에게 규방 문화에 대해 배워보겠느냐?`,
      ],
      choices: [
        { label: '네! 규방 문화 수업 듣기', nextNodeId: 'lesson_1' },
        { label: '한복과 정자 차 마시기 이야기', nextNodeId: 'ask_tea' },
        { label: '정원 꽃 구경 다녀올게요!', nextNodeId: null },
      ],
    },
    lesson_1: {
      id: 'lesson_1',
      speakerName: '소헌왕후 심씨 엄마 호랑이',
      speakerRole: '규방 문화 배움 시간',
      speakerAccent: '#6b2747',
      lines: [
        '규방(閨房)은 조선 여인들이 자투리 비단 조각을 이어 복을 기원하는 조각보(보자기)를 만들고, 자수와 천연염색, 민화, 한글 편지를 쓰던 소중한 예술의 공간이란다.',
        '공주야, 자투리 천을 모아 복과 장수를 빌며 이어 붙인 전통 공예품의 이름은 무엇일까?',
      ],
      choices: [
        { label: '1. 복을 싸는 조각보 (보자기)', nextNodeId: 'lesson_correct', rewardTag: 'soheon_lesson' },
        { label: '2. 흙으로 빚은 옹기 독', nextNodeId: 'lesson_retry' },
      ],
    },
    lesson_correct: {
      id: 'lesson_correct',
      speakerName: '소헌왕후 심씨 엄마 호랑이',
      speakerRole: '규방 문화 배움 완료!',
      speakerAccent: '#6b2747',
      lines: [
        '참 잘했구나! 바로 조각보(보자기)란다. 작은 천 하나도 아껴 아름다운 기하학 무늬로 승화시킨 지혜로운 규방 문화지.',
        '배움을 마쳤으니 이제 궁궐 정원을 산책하며 모란과 연꽃도 구경하고, 남서쪽 연꽃 정자에 앉아 향기로운 차도 한 잔 즐기려무나.',
      ],
      choices: [{ label: '고맙사옵니다, 어마마마!', nextNodeId: null }],
    },
    lesson_retry: {
      id: 'lesson_retry',
      speakerName: '소헌왕후 심씨 엄마 호랑이',
      speakerRole: '규방 문화 배움 시간',
      speakerAccent: '#6b2747',
      lines: [
        '옹기는 천연염색 물감을 담는 독이란다. 자투리 비단 조각을 모아 복을 싸는 천은 무엇일까?',
      ],
      choices: [
        { label: '아! 조각보(보자기)이옵니다!', nextNodeId: 'lesson_correct', rewardTag: 'soheon_lesson' },
      ],
    },
    ask_tea: {
      id: 'ask_tea',
      speakerName: '소헌왕후 심씨 엄마 호랑이',
      speakerRole: '규방 스승 · 공주마마의 어마마마',
      speakerAccent: '#6b2747',
      lines: [
        '학문과 규방 공부를 열심히 한 뒤에는 정자 마루에 앉아 따뜻한 국화차와 연꽃차를 마시며 마음을 고요히 가다듬는 것도 중요하단다.',
        '저쪽 연꽃 정자에 향기로운 차와 다식을 준비해 두었으니 편히 쉬다 오렴.',
      ],
      choices: [
        { label: '규방 수업도 들을게요!', nextNodeId: 'lesson_1' },
        { label: '네, 어마마마!', nextNodeId: null },
      ],
    },
  };
}

export function buildFlowerDialogue(flowerType: 'lotus' | 'peony'): Record<string, DialogueNode> {
  if (flowerType === 'lotus') {
    return {
      root: {
        id: 'root',
        speakerName: '아기 공주 호랑이',
        speakerRole: '궁궐 정원 꽃 구경 중',
        speakerAccent: '#2f6f68',
        lines: [
          '와아~ 맑은 연못 위에 연분홍 연꽃이 활짝 피었네! 물결에 살랑거리는 연잎을 보니 마음이 참 편안해져요.',
          '이 고운 연꽃 모양을 기억해 두었다가 규방 비단 위에 전통 자수로도 수놓아야지!',
        ],
        choices: [{ label: '산책 계속하기', nextNodeId: null, rewardTag: 'flower_view' }],
      },
    };
  }
  return {
    root: {
      id: 'root',
      speakerName: '아기 공주 호랑이',
      speakerRole: '모란 화단 꽃 구경 중',
      speakerAccent: '#c94c5b',
      lines: [
        '어마마마 정원에 핀 모란꽃 향기가 정말 달콤해요! 꽃 중의 왕이라 불리는 모란은 민화에서도 부귀영화를 뜻하죠.',
        '살랑이는 꽃바람을 맞으며 궁궐 산책을 하니 기분이 날아갈 것 같아요!',
      ],
      choices: [{ label: '산책 계속하기', nextNodeId: null, rewardTag: 'flower_view' }],
    },
  };
}

export function buildTeaDialogue(): Record<string, DialogueNode> {
  return {
    root: {
      id: 'root',
      speakerName: '아기 공주 호랑이',
      speakerRole: '연꽃 정자 다도 휴식',
      speakerAccent: '#73573b',
      lines: [
        '호록~ 정자에 앉아 마시는 국화차와 연꽃차 향기가 정말 은은하고 따뜻해요.',
        '아바마마께 한글을 배우고 어마마마께 규방 문화를 익힌 뒤, 이렇게 정원에서 바람을 맞으며 차를 마시니 하루가 참 행복해요!',
      ],
      choices: [{ label: '여유롭게 차 더 즐기기', nextNodeId: null }],
    },
  };
}

export function buildJangYeongsilDialogue(
  discoveredCount: number,
): Record<string, DialogueNode> {
  return {
    root: {
      id: 'root',
      speakerName: '장영실 호랑이',
      speakerRole: '조선 과학 발명가 · 대호군 과학자',
      speakerAccent: '#1f4e78',
      lines: [
        '어허, 호순 공주마마! 소신 장영실 호랑이가 궁궐 마당에서 새 발명품을 살피며 문안 올립니다!',
        discoveredCount >= 5
          ? '공주마마께서는 규방 공예와 자연 탐구도 아주 뛰어나시더군요! 오늘은 어떤 조선의 과학 이야기를 들려드릴까요?'
          : '아바마마 세종대왕과 함께 만든 조선의 신기한 과학 발명품 이야기를 준비했사옵니다. 어떤 이야기가 궁금하신가요?',
      ],
      choices: [
        { label: '🌧️ 세계 최초 우량계「측우기」이야기', nextNodeId: 'story_chukwugi' },
        { label: '☀️ 해시계「앙부일구」& 물시계「자격루」', nextNodeId: 'story_clocks' },
        { label: '🔭 별을 읽는「혼천의」와 천문학', nextNodeId: 'story_honcheonui' },
        { label: '🧪 장영실 과학 퀴즈 맞히기', nextNodeId: 'quiz_1' },
        { label: '다음에 또 들을게요!', nextNodeId: null },
      ],
    },
    story_chukwugi: {
      id: 'story_chukwugi',
      speakerName: '장영실 호랑이',
      speakerRole: '기상 과학 · 세계 최초의 우량계',
      speakerAccent: '#1f4e78',
      lines: [
        '예전에는 비가 오면 땅이 젖은 깊이를 파서 빗물 양을 쟀사옵니다. 하지만 모래땅과 진흙땅은 빗물이 스며드는 깊이가 달라서 정확하지 않았지요!',
        '그래서 1441년 세종대왕과 함께 표준 청동 원통「측우기」와 돌 받침「측우대」를 만들었답니다. 지름 약 14cm 원통에 고인 빗물 높이를 주척(자)으로 재니 전국 어디서나 똑같이 비의 양을 알 수 있었어요!',
        '유럽보다 무려 200년이나 앞선 과학적인 기상 관측이었답니다! 지금 제 옆에 놓인 청동 원통이 바로 그 측우기 모형이지요.',
      ],
      choices: [
        { label: '☀️ 해시계·물시계 이야기도 듣기', nextNodeId: 'story_clocks' },
        { label: '🔭 혼천의 천문학 이야기 듣기', nextNodeId: 'story_honcheonui' },
        { label: '🧪 과학 퀴즈 도전하기!', nextNodeId: 'quiz_1' },
        { label: '신기해요! 정원으로 돌아갈게요', nextNodeId: null },
      ],
    },
    story_clocks: {
      id: 'story_clocks',
      speakerName: '장영실 호랑이',
      speakerRole: '시간 과학 · 앙부일구 & 자격루',
      speakerAccent: '#1f4e78',
      lines: [
        '하늘을 우러러보는 가마솥 모양 해시계「앙부일구」는 영침(바늘)이 북극성을 향하도록 기울어져 있어요. 햇빛 그림자가 계절을 뜻하는 24절기 선과 12지신 동물 그림 위를 지나가니, 글을 모르는 백성도 동물 그림을 보고 시간을 알 수 있었지요!',
        '밤이나 흐린 날에는「자격루」가 활약합니다! 물이 일정한 속도로 항아리에 차오르면 부표(잣대)가 떠오르면서 쇠구슬을 굴리고, 그 구슬이 지렛대와 인형을 움직여 사람이 지키지 않아도 자동으로 종과 북을 울렸답니다!',
      ],
      choices: [
        { label: '🌧️ 측우기 이야기도 듣기', nextNodeId: 'story_chukwugi' },
        { label: '🔭 혼천의 천문학 이야기 듣기', nextNodeId: 'story_honcheonui' },
        { label: '🧪 과학 퀴즈 도전하기!', nextNodeId: 'quiz_1' },
        { label: '대단해요! 정원으로 돌아갈게요', nextNodeId: null },
      ],
    },
    story_honcheonui: {
      id: 'story_honcheonui',
      speakerName: '장영실 호랑이',
      speakerRole: '천문 과학 · 혼천의와 칠정산',
      speakerAccent: '#1f4e78',
      lines: [
        '여기 빙글빙글 도는 황금 고리 장치가 바로 하늘의 움직임을 재는「혼천의」입니다! 해와 달, 다섯 행성과 별자리의 위치를 각도로 정확하게 관측하는 천문 기구지요.',
        '혼천의로 밤하늘을 꾸준히 관찰한 덕분에, 중국이 아닌 우리 한양(서울)의 위도와 시각에 딱 맞춘 독자적 역법서「칠정산」을 완성하여 농사짓는 시기와 일식·월식을 정확히 예측할 수 있었답니다!',
      ],
      choices: [
        { label: '🌧️ 측우기 이야기도 듣기', nextNodeId: 'story_chukwugi' },
        { label: '☀️ 해시계·물시계 이야기 듣기', nextNodeId: 'story_clocks' },
        { label: '🧪 과학 퀴즈 도전하기!', nextNodeId: 'quiz_1' },
        { label: '멋져요! 정원으로 돌아갈게요', nextNodeId: null },
      ],
    },
    quiz_1: {
      id: 'quiz_1',
      speakerName: '장영실 호랑이',
      speakerRole: '조선 과학 탐구 퀴즈',
      speakerAccent: '#1f4e78',
      lines: [
        '호순 공주마마! 소신이 들려드린 과학 발명품 퀴즈를 하나 내어 보겠사옵니다.',
        '밤이나 비 오는 날에도 사람이 지키지 않고, 물의 부력과 구슬 장치를 이용해 스스로 종과 북을 울려 시간을 알려준 자동 물시계의 이름은 무엇일까요?',
      ],
      choices: [
        { label: '1. 스스로 때리는 물시계「자격루」', nextNodeId: 'quiz_correct', rewardTag: 'jang_science' },
        { label: '2. 빗물의 양을 재는「측우기」', nextNodeId: 'quiz_retry' },
      ],
    },
    quiz_correct: {
      id: 'quiz_correct',
      speakerName: '장영실 호랑이',
      speakerRole: '과학 탐구 완료!',
      speakerAccent: '#1f4e78',
      lines: [
        '오호라! 정답이옵니다, 공주마마! 스스로(自) 시각을 쳐서(擊) 알리는 물시계(漏), 바로「자격루」이지요!',
        '관찰력과 탐구심이 정말 깊으시군요! 앞으로도 궁금한 조선의 과학 이야기가 있으면 언제든 소신 장영실 호랑이를 찾아와 주십시오!',
      ],
      choices: [{ label: '고맙소, 장영실 호랑이!', nextNodeId: null }],
    },
    quiz_retry: {
      id: 'quiz_retry',
      speakerName: '장영실 호랑이',
      speakerRole: '조선 과학 탐구 퀴즈',
      speakerAccent: '#1f4e78',
      lines: [
        '허허,「측우기」는 빗물의 깊이를 재는 기구랍니다! 물의 힘으로 구슬이 굴러가 스스로 종과 북을 치는 자동 물시계는 무엇일지 다시 골라보시지요!',
      ],
      choices: [
        { label: '아하!「자격루」이옵니다!', nextNodeId: 'quiz_correct', rewardTag: 'jang_science' },
      ],
    },
  };
}
