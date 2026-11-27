import { GyubangActivity } from '../scene/types';

export type ToolId = 'hand' | 'net' | 'rod' | 'wateringCan';

export type ItemCategory = 'bug' | 'fish' | 'material' | 'fruit' | 'craft';

export interface GameItemMeta {
  id: string;
  nameKo: string;
  category: ItemCategory;
  categoryKo: string;
  sellPrice: number;
  icon: string;
  rarity: 'common' | 'rare' | 'royal';
  descriptionKo: string;
}

export interface ToolMeta {
  id: ToolId;
  keyNum: string;
  nameKo: string;
  shortKo: string;
  hintKo: string;
}

export const TOOLS: Record<ToolId, ToolMeta> = {
  hand: {
    id: 'hand',
    keyNum: '1',
    nameKo: '맨손 · 인사',
    shortKo: '맨손',
    hintKo: '재료 줍기, 나무 흔들기, 아바마마·어마마마와 대화하기',
  },
  net: {
    id: 'net',
    keyNum: '2',
    nameKo: '잠자리채',
    shortKo: '잠자리채',
    hintKo: '꽃밭 위를 날아다니는 나비·잠자리 근처에서 [Space]로 채집!',
  },
  rod: {
    id: 'rod',
    keyNum: '3',
    nameKo: '대나무 낚싯대',
    shortKo: '낚싯대',
    hintKo: '연꽃 연못 물가에서 [Space]로 찌를 던지고 "!" 순간 당기기!',
  },
  wateringCan: {
    id: 'wateringCan',
    keyNum: '4',
    nameKo: '청자 물뿌리개',
    shortKo: '물뿌리개',
    hintKo: '모란 화단이나 나무 아래에서 [Space]로 물을 주면 재료가 자라나요!',
  },
};

export const ITEM_CATALOG: Record<string, GameItemMeta> = {
  // 곤충 (Bugs)
  swallowtail: {
    id: 'swallowtail',
    nameKo: '호랑나비',
    category: 'bug',
    categoryKo: '곤충',
    sellPrice: 220,
    icon: '🦋',
    rarity: 'common',
    descriptionKo: '황금빛과 검은 줄무늬가 아기 호랑이를 닮아 궁중에서 사랑받는 나비예요.',
  },
  emerald_butterfly: {
    id: 'emerald_butterfly',
    nameKo: '청띠제비나비',
    category: 'bug',
    categoryKo: '곤충',
    sellPrice: 360,
    icon: '🩵',
    rarity: 'rare',
    descriptionKo: '비취빛 날개를 팔랑이며 모란꽃과 연꽃 사이를 날아다니는 귀한 나비예요.',
  },
  gold_dragonfly: {
    id: 'gold_dragonfly',
    nameKo: '황금잠자리',
    category: 'bug',
    categoryKo: '곤충',
    sellPrice: 540,
    icon: '✨',
    rarity: 'royal',
    descriptionKo: '햇살을 받으면 금실처럼 반짝이는 연못가의 상서로운 잠자리예요.',
  },

  // 물고기 (Fish)
  pond_crucian: {
    id: 'pond_crucian',
    nameKo: '연못 붕어',
    category: 'fish',
    categoryKo: '물고기',
    sellPrice: 180,
    icon: '🐟',
    rarity: 'common',
    descriptionKo: '연잎 그늘 아래를 유유히 헤엄치는 맑은 연못의 통통한 붕어예요.',
  },
  sweetfish: {
    id: 'sweetfish',
    nameKo: '은어',
    category: 'fish',
    categoryKo: '물고기',
    sellPrice: 310,
    icon: '🐠',
    rarity: 'rare',
    descriptionKo: '맑은 물에서만 살아 은빛 비늘과 수박 향이 감도는 귀한 물고기예요.',
  },
  royal_koi: {
    id: 'royal_koi',
    nameKo: '왕실 비단잉어',
    category: 'fish',
    categoryKo: '물고기',
    sellPrice: 680,
    icon: '🎏',
    rarity: 'royal',
    descriptionKo: '붉고 희며 금빛 무늬가 어우러져 왕실 연못의 기품을 더하는 비단잉어예요.',
  },
  golden_carp: {
    id: 'golden_carp',
    nameKo: '황금 잉어',
    category: 'fish',
    categoryKo: '물고기',
    sellPrice: 1150,
    icon: '🐡',
    rarity: 'royal',
    descriptionKo: '복과 장수를 불러온다는 전설의 황금빛 대물 잉어! 무척 귀하답니다.',
  },

  // 채집 재료 & 과일 (Materials & Fruits)
  silk_spool: {
    id: 'silk_spool',
    nameKo: '명주실 타래',
    category: 'material',
    categoryKo: '규방 재료',
    sellPrice: 80,
    icon: '🧵',
    rarity: 'common',
    descriptionKo: '부드럽게 감긴 하얀 명주실. 물레 밟기와 전통 자수의 기본 재료예요.',
  },
  indigo_leaf: {
    id: 'indigo_leaf',
    nameKo: '쪽빛 풀잎',
    category: 'material',
    categoryKo: '염색 재료',
    sellPrice: 75,
    icon: '🌿',
    rarity: 'common',
    descriptionKo: '비단에 깊고 맑은 푸른 쪽빛을 물들여 주는 천연 염색 약초예요.',
  },
  safflower: {
    id: 'safflower',
    nameKo: '붉은 홍화꽃',
    category: 'material',
    categoryKo: '염색 재료',
    sellPrice: 95,
    icon: '🌺',
    rarity: 'common',
    descriptionKo: '화사한 연지빛 염색과 민화 모란꽃 채색에 쓰이는 고운 꽃이에요.',
  },
  gardenia: {
    id: 'gardenia',
    nameKo: '황금 치자열매',
    category: 'material',
    categoryKo: '염색 재료',
    sellPrice: 95,
    icon: '🌼',
    rarity: 'common',
    descriptionKo: '따뜻한 황금빛 천연 물감을 내어 주는 향기로운 치자 열매예요.',
  },
  hanji_scroll: {
    id: 'hanji_scroll',
    nameKo: '백옥 한지',
    category: 'material',
    categoryKo: '학문 재료',
    sellPrice: 100,
    icon: '📜',
    rarity: 'common',
    descriptionKo: '닥나무 껍질로 정성껏 뜬 결 고운 한지. 민화와 훈민정음 필사에 쓰여요.',
  },
  palace_pear: {
    id: 'palace_pear',
    nameKo: '궁중 황금배',
    category: 'fruit',
    categoryKo: '과일',
    sellPrice: 150,
    icon: '🍐',
    rarity: 'common',
    descriptionKo: '정원 나무에서 떨어진 아삭하고 달콤한 궁중 배. 선물하면 기뻐하신답니다!',
  },
  sweet_persimmon: {
    id: 'sweet_persimmon',
    nameKo: '꿀단감',
    category: 'fruit',
    categoryKo: '과일',
    sellPrice: 150,
    icon: '🍊',
    rarity: 'common',
    descriptionKo: '햇살을 머금어 주홍빛으로 익은 달콤한 단감이에요.',
  },

  // DIY 규방 공예 완성품 (Crafted Works)
  crafted_silk_thread: {
    id: 'crafted_silk_thread',
    nameKo: '황금 명주실타래',
    category: 'craft',
    categoryKo: '규방 작품',
    sellPrice: 280,
    icon: '🧶',
    rarity: 'rare',
    descriptionKo: '물레 발판을 리듬에 맞춰 밟아 정성스럽게 뽑아낸 윤기 흐르는 실타래예요.',
  },
  crafted_embroidery: {
    id: 'crafted_embroidery',
    nameKo: '연꽃 나비 자수 수틀',
    category: 'craft',
    categoryKo: '규방 작품',
    sellPrice: 590,
    icon: '🪷',
    rarity: 'royal',
    descriptionKo: '고운 비단 위에 연꽃과 나비를 한 땀씩 수놓아 완성한 규방 자수 작품이에요.',
  },
  crafted_dyed_silk: {
    id: 'crafted_dyed_silk',
    nameKo: '천연염색 비단필',
    category: 'craft',
    categoryKo: '규방 작품',
    sellPrice: 640,
    icon: '🧣',
    rarity: 'royal',
    descriptionKo: '쪽·홍화·치자 자연빛을 옹기 독에 정성껏 우려 물들인 고운 비단천이에요.',
  },
  crafted_minhwa: {
    id: 'crafted_minhwa',
    nameKo: '모란 까치 민화 족자',
    category: 'craft',
    categoryKo: '규방 작품',
    sellPrice: 760,
    icon: '🖼️',
    rarity: 'royal',
    descriptionKo: '부귀를 뜻하는 모란꽃과 기쁜 소식을 부르는 까치를 한지에 그린 민화예요.',
  },
  crafted_hangul_book: {
    id: 'crafted_hangul_book',
    nameKo: '훈민정음 필사본',
    category: 'craft',
    categoryKo: '학문 작품',
    sellPrice: 820,
    icon: '📖',
    rarity: 'royal',
    descriptionKo: '아바마마 세종대왕의 가르침을 담아 공주마마가 직접 써 내려간 훈민정음 서책이에요.',
  },
  crafted_jogakbo: {
    id: 'crafted_jogakbo',
    nameKo: '천연염색 오색 조각보',
    category: 'craft',
    categoryKo: '규방 작품',
    sellPrice: 740,
    icon: '🪡',
    rarity: 'royal',
    descriptionKo: '쪽·홍화·치자·쑥으로 물들인 천연염색 비단 조각들을 감침질로 정성껏 이어 복을 담은 조각보예요.',
  },
};

export interface CraftRecipe {
  craftId: 'wheel' | GyubangActivity;
  outputItemId: string;
  ingredients: Array<{ itemId: string; count: number }>;
  titleKo: string;
  stampReward: number;
}

export const CRAFT_RECIPES: Record<'wheel' | GyubangActivity, CraftRecipe> = {
  wheel: {
    craftId: 'wheel',
    outputItemId: 'crafted_silk_thread',
    ingredients: [{ itemId: 'silk_spool', count: 1 }],
    titleKo: '물레 명주실 뽑기',
    stampReward: 1,
  },
  embroidery: {
    craftId: 'embroidery',
    outputItemId: 'crafted_embroidery',
    ingredients: [{ itemId: 'silk_spool', count: 1 }],
    titleKo: '연꽃 나비 자수 수놓기',
    stampReward: 2,
  },
  dyeing: {
    craftId: 'dyeing',
    outputItemId: 'crafted_dyed_silk',
    ingredients: [{ itemId: 'indigo_leaf', count: 1 }],
    titleKo: '천연 염색 비단 물들이기',
    stampReward: 2,
  },
  minhwa: {
    craftId: 'minhwa',
    outputItemId: 'crafted_minhwa',
    ingredients: [{ itemId: 'hanji_scroll', count: 1 }],
    titleKo: '모란 까치 민화 그리기',
    stampReward: 2,
  },
  hangul: {
    craftId: 'hangul',
    outputItemId: 'crafted_hangul_book',
    ingredients: [{ itemId: 'hanji_scroll', count: 1 }],
    titleKo: '훈민정음 한글 필사',
    stampReward: 3,
  },
  jogakbo: {
    craftId: 'jogakbo',
    outputItemId: 'crafted_jogakbo',
    ingredients: [{ itemId: 'crafted_dyed_silk', count: 1 }],
    titleKo: '천연염색 조각보 규방',
    stampReward: 3,
  },
};

export interface VillagerQuest {
  id: string;
  giver: 'sejong' | 'soheon' | 'jangyeongsil';
  giverName: string;
  titleKo: string;
  descriptionKo: string;
  requiredItemId?: string;
  requiredCount: number;
  type: 'deliver' | 'water_count';
  rewardBells: number;
  rewardStamps: number;
}

export const VILLAGER_QUESTS: VillagerQuest[] = [
  {
    id: 'q_soheon_butterfly',
    giver: 'soheon',
    giverName: '소헌왕후 어마마마',
    titleKo: '자수 본이 될 호랑나비',
    descriptionKo: '잠자리채로 정원의 호랑나비(또는 제비나비) 1마리를 잡아 어마마마께 보여드리세요.',
    requiredItemId: 'swallowtail',
    requiredCount: 1,
    type: 'deliver',
    rewardBells: 450,
    rewardStamps: 2,
  },
  {
    id: 'q_sejong_fish',
    giver: 'sejong',
    giverName: '세종대왕 아바마마',
    titleKo: '연못 낚시 첫 수확',
    descriptionKo: '대나무 낚싯대로 연꽃 연못에서 물고기를 1마리 낚아 아바마마께 자랑해 보세요.',
    requiredItemId: 'pond_crucian',
    requiredCount: 1,
    type: 'deliver',
    rewardBells: 500,
    rewardStamps: 2,
  },
  {
    id: 'q_soheon_dye',
    giver: 'soheon',
    giverName: '소헌왕후 어마마마',
    titleKo: '자연빛 비단 한 필',
    descriptionKo: '천연염색 존에서 천연염색 비단필을 직접 물들여 어마마마께 전해 드리세요.',
    requiredItemId: 'crafted_dyed_silk',
    requiredCount: 1,
    type: 'deliver',
    rewardBells: 750,
    rewardStamps: 3,
  },
  {
    id: 'q_sejong_hangul',
    giver: 'sejong',
    giverName: '세종대왕 아바마마',
    titleKo: '훈민정음 필사본 완성',
    descriptionKo: '한글 공부 존에서 훈민정음 필사본을 정성껏 써서 아바마마께 바치세요.',
    requiredItemId: 'crafted_hangul_book',
    requiredCount: 1,
    type: 'deliver',
    rewardBells: 900,
    rewardStamps: 4,
  },
  {
    id: 'q_water_garden',
    giver: 'soheon',
    giverName: '소헌왕후 어마마마',
    titleKo: '모란 정원 물주기 돌봄',
    descriptionKo: '청자 물뿌리개를 들고 정원 화단이나 나무 아래에 물을 3번 주어 꽃과 재료를 키워보세요.',
    requiredCount: 3,
    type: 'water_count',
    rewardBells: 380,
    rewardStamps: 2,
  },
  {
    id: 'q_jang_astronomy',
    giver: 'jangyeongsil',
    giverName: '장영실 호랑이',
    titleKo: '별자리·빗물 관측 기록 한지',
    descriptionKo: '정원에서 백옥 한지 1장을 주워 장영실 호랑이에게 전해 혼천의와 측우기 관측 기록을 도와주세요.',
    requiredItemId: 'hanji_scroll',
    requiredCount: 1,
    type: 'deliver',
    rewardBells: 520,
    rewardStamps: 3,
  },
  {
    id: 'q_soheon_jogakbo',
    giver: 'soheon',
    giverName: '소헌왕후 어마마마',
    titleKo: '천연염색 오색 조각보 완성',
    descriptionKo: '조각보 규방 존에서 천연염색 비단 조각들을 정성껏 이어 천연염색 오색 조각보를 만들어 어마마마께 보여드리세요.',
    requiredItemId: 'crafted_jogakbo',
    requiredCount: 1,
    type: 'deliver',
    rewardBells: 850,
    rewardStamps: 3,
  },
];

export interface ShopListing {
  id: string;
  nameKo: string;
  descriptionKo: string;
  price: number;
  icon: string;
  kind: 'upgrade_net' | 'upgrade_rod' | 'bundle_craft' | 'tea_treat';
}

export const SHOP_LISTINGS: ShopListing[] = [
  {
    id: 'shop_gold_net',
    nameKo: '명품 금테 잠자리채',
    descriptionKo: '나비·잠자리 채집 판정 범위가 넓어져 날쌘 황금잠자리도 척척 잡아요!',
    price: 750,
    icon: '🕸️',
    kind: 'upgrade_net',
  },
  {
    id: 'shop_gold_rod',
    nameKo: '황금 대나무 낚싯대',
    descriptionKo: '물고기가 훨씬 빠르게 입질하고 희귀 황금 잉어 등장 확률이 높아져요!',
    price: 900,
    icon: '🎣',
    kind: 'upgrade_rod',
  },
  {
    id: 'shop_craft_pack',
    nameKo: '규방 종합 재료 꾸러미',
    descriptionKo: '명주실 타래·쪽빛 풀잎·백옥 한지·홍화꽃을 각각 2개씩 즉시 채워 드려요.',
    price: 260,
    icon: '🎁',
    kind: 'bundle_craft',
  },
  {
    id: 'shop_royal_tea',
    nameKo: '향기로운 국화차 & 다식',
    descriptionKo: '정자 차 마시기 기분 충전 + 왕실 배움 도장 2개를 추가로 받아요.',
    price: 220,
    icon: '🍵',
    kind: 'tea_treat',
  },
];

export const INVENTORY_CAPACITY = 16;
