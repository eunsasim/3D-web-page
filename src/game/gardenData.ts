export type FlowerKindId =
  | 'peony'
  | 'sunflower'
  | 'bellflower'
  | 'azalea'
  | 'chrysanthemum';

export interface FlowerKindMeta {
  id: FlowerKindId;
  nameKo: string;
  subtitleKo: string;
  petalHex: string;
  innerHex: string;
  centerHex: string;
  icon: string;
}

export const FLOWER_CATALOG: Record<FlowerKindId, FlowerKindMeta> = {
  peony: {
    id: 'peony',
    nameKo: '분홍 모란',
    subtitleKo: '부귀를 부르는 꽃의 왕',
    petalHex: '#e4527a',
    innerHex: '#f89cb5',
    centerHex: '#ffd452',
    icon: '🌺',
  },
  sunflower: {
    id: 'sunflower',
    nameKo: '황금 해바라기',
    subtitleKo: '햇살을 닮은 환한 꽃',
    petalHex: '#f5be2e',
    innerHex: '#ffe375',
    centerHex: '#5b3719',
    icon: '🌻',
  },
  bellflower: {
    id: 'bellflower',
    nameKo: '보라 도라지꽃',
    subtitleKo: '별처럼 피어난 청초한 꽃',
    petalHex: '#7d62cc',
    innerHex: '#b39ef0',
    centerHex: '#f6e78a',
    icon: '🪻',
  },
  azalea: {
    id: 'azalea',
    nameKo: '연분홍 진달래',
    subtitleKo: '봄바람에 살랑이는 궁중 꽃',
    petalHex: '#f48ea8',
    innerHex: '#ffd1de',
    centerHex: '#e85b83',
    icon: '🌸',
  },
  chrysanthemum: {
    id: 'chrysanthemum',
    nameKo: '노란 들국화',
    subtitleKo: '은은한 차 향기를 닮은 꽃',
    petalHex: '#ffd242',
    innerHex: '#fff0a6',
    centerHex: '#d4821c',
    icon: '🌼',
  },
};

export type GardenGrowthStage = 0 | 1 | 2 | 3 | 4;

export interface GardenPlotState {
  id: number;
  flowerKind: FlowerKindId;
  stage: GardenGrowthStage; // 0: 빈 흙, 1: 씨앗, 2: 새싹, 3: 봉오리, 4: 활짝 핀 꽃
}

export const GARDEN_PLOT_COUNT = 6;

export function createInitialGardenPlots(): GardenPlotState[] {
  const defaultKinds: FlowerKindId[] = [
    'peony',
    'sunflower',
    'bellflower',
    'azalea',
    'chrysanthemum',
    'peony',
  ];
  return defaultKinds.map((flowerKind, id) => ({
    id,
    flowerKind,
    stage: 0,
  }));
}
