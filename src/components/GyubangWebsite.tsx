import React from 'react';
import {
  Backpack,
  BookOpen,
  Compass,
  Expand,
  Hammer,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  ScrollText,
  Sparkles,
  Store,
  Volume2,
  VolumeX,
} from 'lucide-react';
import palaceHeroImg from '../assets/images/gyubang_palace_hero_1794931569666.jpg';
import craftsTableImg from '../assets/images/gyubang_crafts_table_1794931570810.jpg';
import royalTigersImg from '../assets/images/royal_tigers_courtyard_1794931569764.jpg';
import backyardGardenImg from '../assets/images/backyard_peony_garden_1794931571831.jpg';
import { CRAFT_RECIPES, INVENTORY_CAPACITY, ITEM_CATALOG } from '../game/gameData';
import { FLOWER_CATALOG, GardenPlotState } from '../game/gardenData';
import { KoreaClockInfo, KoreaWeatherInfo } from '../game/koreaEnvironment';
import {
  ACTIVITIES,
  CAMERA_VIEWS,
  CameraViewId,
  DYE_COLORS,
  DyeColorId,
  GyubangActivity,
  HANBOK_PALETTES,
  HanbokPaletteId,
  InteractTargetId,
  TIME_PRESETS,
  TimeOfDayId,
  WEATHER_META,
  WeatherKind,
} from '../scene/types';
import { ModalExperienceId } from './CraftMinigameModal';
import { GamePanelTab } from './GamePanels';
import { CatchBannerData } from './GyubangOverlay';

interface CraftExhibitionCard {
  id: Exclude<ModalExperienceId, 'garden'>;
  indexLabel: string;
  category: string;
  titleKo: string;
  summaryKo: string;
  actionLabel: string;
}

const CRAFT_EXHIBITION_ITEMS: CraftExhibitionCard[] = [
  {
    id: 'hangul',
    indexLabel: '01',
    category: '훈민정음 서예',
    titleKo: '한글 쓰기 (ㄱ~ㅎ · ㅏ~ㅣ)',
    summaryKo:
      '자음 14자와 모음 10자의 제자 원리를 따라 한지 화선지 위에 붓으로 한 획씩 직접 써 내려가는 서예 체험입니다.',
    actionLabel: '한글 붓글씨 쓰기',
  },
  {
    id: 'embroidery',
    indexLabel: '02',
    category: '궁중 자수',
    titleKo: '전통 나비 자수',
    summaryKo:
      '대나무 수틀에 비단을 매고, 겹치지 않게 정돈된 번호 순서대로 오색 명주실을 꿰어 나비와 연꽃 문양을 완성합니다.',
    actionLabel: '나비 자수 수놓기',
  },
  {
    id: 'dyeing',
    indexLabel: '03',
    category: '자연 색채',
    titleKo: '천연 염색 공방',
    summaryKo:
      '쪽·홍화·치자·쑥에서 우려낸 자연 물감 독에 명주 천을 담그고 저어가며 빛깔이 서서히 스며드는 과정을 체험합니다.',
    actionLabel: '천연 염색 물들이기',
  },
  {
    id: 'minhwa',
    indexLabel: '04',
    category: '조선 회화',
    titleKo: '모란 민화 그리기',
    summaryKo:
      '부귀와 화평을 기원하는 궁중 모란도를 밑그림부터 채색·화룡점정까지 붓터치로 섬세하게 그려 나갑니다.',
    actionLabel: '모란 민화 그리기',
  },
  {
    id: 'jogakbo',
    indexLabel: '05',
    category: '규방 바느질',
    titleKo: '조각보 규방 공방',
    summaryKo:
      '쪽빛·홍화빛·치자빛·쑥빛 자투리 비단 조각을 감침질로 정성껏 이어 복을 감싸는 전통 오색 조각보를 지어봅니다.',
    actionLabel: '조각보 이어 짓기',
  },
  {
    id: 'wheel',
    indexLabel: '06',
    category: '전통 직조',
    titleKo: '전통 페달 물레',
    summaryKo:
      '박자에 맞추어 발판을 밟고 명주 고치에서 가늘고 고운 비단실을 직접 자아내는 물레 체험입니다.',
    actionLabel: '물레 바퀴 돌리기',
  },
];

interface RoyalCharacterCard {
  id: 'princess' | 'sejong' | 'soheon' | 'jangyeongsil';
  roleLine: string;
  nameKo: string;
  descriptionKo: string;
  topicNote: string;
}

const ROYAL_CHARACTERS: RoyalCharacterCard[] = [
  {
    id: 'princess',
    roleLine: '주인공 · 아기 공주 호랑이',
    nameKo: '호순공주마마',
    descriptionKo:
      '고운 한복과 금박 당의를 입고 궁궐 마당을 산책하며 자수·염색·한글·조각보·꽃밭 가꾸기를 배우는 사랑스러운 아기 공주 호랑이입니다.',
    topicNote: '자유 산책 · 앉기 · 깡총 뛰기 · 꽃 산책',
  },
  {
    id: 'sejong',
    roleLine: '한글 스승 · 아바마마',
    nameKo: '세종대왕 아빠 호랑이',
    descriptionKo:
      '발음 기관을 본뜬 자음과 천지인(·, ㅡ, ㅣ) 모음 원리를 들려주며 공주마마의 훈민정음 배움을 살뜰히 이끄십니다.',
    topicNote: '훈민정음 수업 · 한글 퀴즈 · 부탁 전달',
  },
  {
    id: 'soheon',
    roleLine: '규방 스승 · 어마마마',
    nameKo: '소헌왕후 엄마 호랑이',
    descriptionKo:
      '자투리 비단을 모아 복을 빌던 조각보와 자수, 천연염색, 정자 다도의 지혜를 따뜻하게 가르쳐 주십니다.',
    topicNote: '규방 문화 수업 · 다도 이야기 · 한복 품평',
  },
  {
    id: 'jangyeongsil',
    roleLine: '조선 과학자 · 대호군',
    nameKo: '장영실 과학 호랑이',
    descriptionKo:
      '세계 최초 우량계 측우기, 해시계 앙부일구, 물시계 자격루, 천문 기구 혼천의의 원리를 알기 쉽게 들려줍니다.',
    topicNote: '측우기 · 자격루 · 혼천의 · 과학 퀴즈',
  },
];

const EMBEDDED_CAMERA_PRESETS: Array<{ id: CameraViewId; label: string }> = [
  { id: 'overview', label: '넓은 궁궐 정원' },
  { id: 'princess', label: '공주 호랑이' },
  { id: 'wheel', label: '물레·바퀴' },
  { id: 'sejong', label: '아바마마 정원' },
  { id: 'soheon', label: '어마마마 다원' },
  { id: 'jangyeongsil', label: '장영실 마당' },
  { id: 'backyard', label: '뒷마당 꽃밭' },
  { id: 'tea', label: '연꽃 정자' },
];

interface GyubangWebsiteProps {
  canvasMountRef: React.RefObject<HTMLDivElement | null>;
  isFullscreen: boolean;
  contextLost: boolean;
  bells: number;
  stamps: number;
  bagSlotsUsed: number;
  donatedCount: number;
  readyQuestCount: number;
  hanbokPalette: HanbokPaletteId;
  dyeColor: DyeColorId;
  timeOfDay: TimeOfDayId;
  weather: WeatherKind;
  timeAutoSync: boolean;
  weatherAutoSync: boolean;
  koreaClock: KoreaClockInfo;
  liveWeather: KoreaWeatherInfo | null;
  cameraView: CameraViewId;
  soundEnabled: boolean;
  autoStroll: boolean;
  gardenPlots: GardenPlotState[];
  proximityTarget: InteractTargetId | null;
  proximityDetail: string | null;
  actionFeedback: string | null;
  catchBanner: CatchBannerData | null;
  fullscreenOverlay: React.ReactNode;
  onEnterFullscreen: () => void;
  onOpenCraftMinigame: (craft: ModalExperienceId) => void;
  onFocus3DCraftZone: (craft: Exclude<ModalExperienceId, 'garden'>) => void;
  onSelectHanbok: (palette: HanbokPaletteId) => void;
  onSelectDye: (dye: DyeColorId) => void;
  onSelectTime: (time: TimeOfDayId) => void;
  onEnableLiveTime: () => void;
  onSelectWeather: (weather: WeatherKind) => void;
  onEnableLiveWeather: () => void;
  onSelectCamera: (view: CameraViewId) => void;
  onZoomStage: (scaleFactor: number) => void;
  onToggleSound: () => void;
  onToggleAutoStroll: () => void;
  onVisitCharacter: (target: 'sejong' | 'soheon' | 'jangyeongsil') => void;
  onOpenDialogueDirect: (target: 'sejong' | 'soheon' | 'jangyeongsil') => void;
  onVisitBackyardGarden: () => void;
  onOpenPanel: (tab: GamePanelTab) => void;
  onTriggerProximity: () => void;
  onDismissCatchBanner: () => void;
}

export const GyubangWebsite: React.FC<GyubangWebsiteProps> = ({
  canvasMountRef,
  isFullscreen,
  contextLost,
  bells,
  stamps,
  bagSlotsUsed,
  donatedCount,
  readyQuestCount,
  hanbokPalette,
  dyeColor,
  timeOfDay,
  weather,
  timeAutoSync,
  weatherAutoSync,
  koreaClock,
  liveWeather,
  cameraView,
  soundEnabled,
  autoStroll,
  gardenPlots,
  proximityTarget,
  proximityDetail,
  actionFeedback,
  catchBanner,
  fullscreenOverlay,
  onEnterFullscreen,
  onOpenCraftMinigame,
  onFocus3DCraftZone,
  onSelectHanbok,
  onSelectDye,
  onSelectTime,
  onEnableLiveTime,
  onSelectWeather,
  onEnableLiveWeather,
  onSelectCamera,
  onZoomStage,
  onToggleSound,
  onToggleAutoStroll,
  onVisitCharacter,
  onOpenDialogueDirect,
  onVisitBackyardGarden,
  onOpenPanel,
  onTriggerProximity,
  onDismissCatchBanner,
}) => {
  const totalCatalogCount = Object.keys(ITEM_CATALOG).length;
  const bloomedPlotsCount = gardenPlots.filter((p) => p.stage >= 4).length;
  const plantedPlotsCount = gardenPlots.filter((p) => p.stage > 0).length;
  const catchItemMeta = catchBanner ? ITEM_CATALOG[catchBanner.itemId] : null;

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#1F1A16]">
      {/* Top Navigation Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-20 border-b border-[#E3D9C6] bg-[#FAF7F0]/95">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#courtyard"
            className="font-joseon text-lg font-bold tracking-tight text-[#1F1A16] whitespace-nowrap shrink-0"
          >
            호순공주마마 모두의 규방
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="주요 메뉴"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#544A3E]"
          >
            <a
              href="#courtyard"
              className="hover:text-[#9A3412] transition-colors whitespace-nowrap shrink-0"
            >
              3D 궁궐
            </a>
            <a
              href="#crafts"
              className="hover:text-[#9A3412] transition-colors whitespace-nowrap shrink-0"
            >
              규방 공예
            </a>
            <a
              href="#characters"
              className="hover:text-[#9A3412] transition-colors whitespace-nowrap shrink-0"
            >
              궁중 인물
            </a>
            <a
              href="#garden"
              className="hover:text-[#9A3412] transition-colors whitespace-nowrap shrink-0"
            >
              뒷마당 꽃밭
            </a>
            <a
              href="#atmosphere"
              className="hover:text-[#9A3412] transition-colors whitespace-nowrap shrink-0"
            >
              실시간 날씨
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onEnterFullscreen}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1F1A16] px-4 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#382F27] transition-colors whitespace-nowrap shrink-0"
            >
              <Maximize2 className="h-3.5 w-3.5 text-[#E5B869]" />
              <span>전체화면 3D 체험</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Editorial & Interactive Content */}
      <main>
        {/* Hero Exhibition + Live Interactive 3D Palace Courtyard */}
        <section id="courtyard" className="border-b border-[#E3D9C6] bg-[#FAF7F0]">
          <div className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-wide text-[#7A6A58]">
                  조선 왕실 규방 문화 · 실시간 한국 시간·날씨 연동 인터랙티브 궁궐
                </p>
                <h1
                  className="font-joseon mt-2 font-bold tracking-tight text-[#1F1A16] text-balance"
                  style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3.1rem)', lineHeight: 1.24 }}
                >
                  공주 호랑이와 함께 거니는 살아 숨 쉬는 조선 궁궐 규방
                </h1>
                <p className="mt-3 text-[15px] leading-relaxed text-[#4A4035] max-w-[65ch]">
                  실제 대한민국 표준시와 서울 날씨에 맞추어 아침부터 밤, 비와 눈·바람까지 바뀌는
                  3D 궁궐 마당입니다. 화면 속 정원을 마우스로 돌려 살펴보거나, 한글 서예·천연염색·나비
                  자수·조각보·뒷마당 꽃밭을 바로 체험해 보세요.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onEnterFullscreen}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-5 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#7F2A0D] transition-colors whitespace-nowrap shrink-0"
                >
                  <Expand className="h-4 w-4" />
                  <span>전체화면으로 3D 산책</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCraftMinigame('hangul')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#CDBE9F] bg-[#F2ECE0] px-4 py-2.5 text-sm font-semibold text-[#1F1A16] hover:border-[#9A3412] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>한글 쓰기 바로 체험</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-pressed={soundEnabled}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    soundEnabled
                      ? 'border-[#9E6E24] bg-[#EFE3C8] text-[#1F1A16]'
                      : 'border-[#DED4C2] bg-white text-[#4A4035] hover:border-[#9E6E24]'
                  }`}
                >
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-[#9A3412]" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                  <span>국악 배경음 {soundEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>

            {/* Unboxed Operational Status Ribbon (Zero Pills) */}
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-y border-[#E3D9C6] py-3 text-xs text-[#4A4035] tabular-nums">
              <span className="font-semibold text-[#1F1A16]">
                🇰🇷 한국 {koreaClock.formattedTimeKo} ({TIME_PRESETS[timeOfDay].nameKo})
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {WEATHER_META[weather].icon} {liveWeather?.cityKo ?? '서울'}{' '}
                {WEATHER_META[weather].nameKo}
                {liveWeather?.tempC !== null && liveWeather?.tempC !== undefined
                  ? ` ${liveWeather.tempC}°C`
                  : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span>{timeAutoSync && weatherAutoSync ? '실시간 연동 중' : '수동 미리보기'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#8A5A12]">엽전 {bells.toLocaleString()} 냥</span>
              <span aria-hidden="true">·</span>
              <span>왕실 도장 {stamps}개</span>
              <span aria-hidden="true">·</span>
              <span>
                주머니 {bagSlotsUsed}/{INVENTORY_CAPACITY}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                도감 {donatedCount}/{totalCatalogCount}
              </span>
            </div>

            {/* Live 3D Palace Stage Frame — NEVER unmounted on fullscreen toggle */}
            <div className="mt-6">
              <div
                className={
                  isFullscreen
                    ? 'fixed inset-0 z-30 h-screen w-screen overflow-hidden bg-[#161412]'
                    : 'relative h-[460px] sm:h-[560px] lg:h-[640px] w-full overflow-hidden rounded-xl border border-[#D8CCB6] bg-[#161412] shadow-[0_20px_48px_rgba(31,26,22,0.12)]'
                }
              >
                {/* Persistent Three.js Canvas Mount */}
                <div
                  ref={canvasMountRef}
                  className="h-full w-full"
                  aria-label="호순공주마마 모두의 규방 3D 궁궐 정원"
                />

                {/* WebGL Context Lost Fallback with Generated Palace Artwork */}
                {contextLost && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#181411] p-6 text-center text-[#FAF7F0]">
                    <img
                      src={palaceHeroImg}
                      alt="조선 궁궐 정원 일러스트"
                      referrerPolicy="no-referrer"
                      className="mb-4 max-h-64 rounded-lg border border-[#E5B869]/30 object-cover"
                    />
                    <h2 className="font-joseon text-lg font-bold text-[#E5B869]">
                      3D 그래픽 장치 연결 대기 중
                    </h2>
                    <p className="mt-1.5 max-w-md text-sm text-[#D8CCB8]">
                      WebGL 그래픽 컨텍스트를 다시 연결하고 있습니다. 잠시 후 자동으로 복구됩니다.
                    </p>
                  </div>
                )}

                {/* Embedded Website Stage Chrome (shown only when NOT in fullscreen) */}
                {!isFullscreen && (
                  <>
                    {/* Top-right compact zoom & fullscreen controls */}
                    <div className="pointer-events-auto absolute right-3.5 top-3.5 z-10 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onZoomStage(0.84)}
                        aria-label="3D 정원 확대"
                        title="확대"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5B869]/45 bg-[#1B1612]/90 text-[#FAF3E6] hover:border-[#E5B869]"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onZoomStage(1.18)}
                        aria-label="3D 정원 축소"
                        title="축소"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5B869]/45 bg-[#1B1612]/90 text-[#FAF3E6] hover:border-[#E5B869]"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={onEnterFullscreen}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5B869] bg-[#E5B869] px-3 text-xs font-bold text-[#1F1A16] hover:bg-[#F2CC7C] whitespace-nowrap shrink-0"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span>전체화면</span>
                      </button>
                    </div>

                    {/* Top-left subtle interactive guide */}
                    <div className="pointer-events-none absolute left-4 top-3.5 z-10 hidden sm:block text-xs text-[#FAF3E6] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                      마우스로 정원을 회전하거나 바닥을 클릭해 공주 호랑이를 걸어보게 하세요 · [Space] 도구 사용
                    </div>

                    {/* Catch / Feedback Banner inside embedded stage */}
                    {(catchItemMeta || actionFeedback) && (
                      <div className="pointer-events-none absolute left-1/2 top-12 z-20 w-[min(420px,90%)] -translate-x-1/2">
                        {catchItemMeta && catchBanner ? (
                          <div
                            onClick={onDismissCatchBanner}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === 'Escape') onDismissCatchBanner();
                            }}
                            className="pointer-events-auto flex cursor-pointer items-center gap-3 rounded-xl border-2 border-[#E5B869] bg-[#F7EFE0] px-4 py-2.5 text-[#271D16] shadow-xl"
                          >
                            <span className="text-2xl">{catchItemMeta.icon}</span>
                            <div className="min-w-0 flex-1 text-xs">
                              <div className="font-bold text-[#9C5A20]">{catchBanner.sourceLabel}</div>
                              <div className="font-joseon text-sm font-bold text-[#1F1610]">
                                {catchItemMeta.nameKo} ({catchItemMeta.sellPrice}냥)
                              </div>
                            </div>
                          </div>
                        ) : (
                          actionFeedback && (
                            <div className="rounded-lg border border-[#E5B869]/45 bg-[#1B1612]/92 px-3.5 py-2 text-center text-xs text-[#F5E7CA] shadow-lg">
                              {actionFeedback}
                            </div>
                          )
                        )}
                      </div>
                    )}

                    {/* Proximity Cue inside embedded stage */}
                    {proximityTarget && (
                      <div className="pointer-events-auto absolute bottom-14 left-1/2 z-20 -translate-x-1/2">
                        <button
                          type="button"
                          onClick={onTriggerProximity}
                          className="flex items-center gap-2 rounded-lg border border-[#E5B869] bg-[#1E1712]/95 px-3.5 py-1.5 text-xs font-semibold text-[#FDF3DF] shadow-lg whitespace-nowrap"
                        >
                          <span className="rounded bg-[#E5B869] px-1.5 py-0.5 text-[11px] font-bold text-[#1D150F]">
                            E
                          </span>
                          <span>{proximityDetail ?? '가까이 살펴보기'}</span>
                        </button>
                      </div>
                    )}

                    {/* Bottom Camera View Strip inside embedded stage */}
                    <div className="pointer-events-auto absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5B869]/25 bg-[#181411]/90 px-3 py-2">
                      <div className="flex flex-wrap items-center gap-1">
                        {EMBEDDED_CAMERA_PRESETS.map((cam) => {
                          const active = cameraView === cam.id;
                          return (
                            <button
                              key={cam.id}
                              type="button"
                              onClick={() => onSelectCamera(cam.id)}
                              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                active
                                  ? 'bg-[#E5B869] text-[#1C150F] font-semibold'
                                  : 'text-[#DFD3BF] hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              {cam.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={onToggleAutoStroll}
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            autoStroll
                              ? 'border-[#8AD17F] bg-[#30542E] text-[#EBFFEA]'
                              : 'border-white/15 bg-black/30 text-[#DFD3BF] hover:border-[#8AD17F]/60'
                          }`}
                        >
                          {autoStroll ? '꽃 산책 중' : '자동 꽃 산책'}
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {/* Fullscreen HUD Overlay (mounted inside the same container when fullscreen) */}
                {isFullscreen && fullscreenOverlay}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B5E4F]">
                <span>
                  도판 — 실시간 3D 궁궐 마당 뷰포트 ({CAMERA_VIEWS[cameraView].nameKo} 시점)
                </span>
                <span>
                  3D 조작: 드래그 회전 · 바닥 클릭 이동 · 정자·인물·공방 존 클릭 시 바로 체험
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 01: 규방 오대 공예 및 한글 체험관 */}
        <section id="crafts" className="border-b border-[#E3D9C6] bg-[#F5F0E5]">
          <div className="mx-auto max-w-[1200px] px-6 py-16">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium tracking-wide text-[#7A6A58]">
                    01 · 조선 왕실 규방 공예관
                  </p>
                  <h2
                    className="font-joseon mt-2 font-bold text-[#1F1A16] text-balance"
                    style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.15rem)', lineHeight: 1.3 }}
                  >
                    한글과 바느질, 천연의 빛깔을 손끝으로 배우는 여섯 공방
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#4A4035]">
                    각 공방 카드를 선택하면 큼직한 전용 체험 창이 열려 실제 붓글씨와 자수, 염색,
                    조각보 바느질을 직접 즐길 수 있습니다. 아래에서 공주마마의 한복과 건조 중인
                    천연염색 비단 색감도 실시간으로 바꾸어 보세요.
                  </p>
                </div>

                {/* Live Wardrobe & Dye Switchers */}
                <div className="mt-6 space-y-4 border-t border-[#DED4C2] pt-5">
                  <div>
                    <div className="text-xs font-semibold text-[#5E5448] mb-2">
                      공주마마 궁중 한복 배색
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(HANBOK_PALETTES) as HanbokPaletteId[]).map((pid) => {
                        const p = HANBOK_PALETTES[pid];
                        const selected = hanbokPalette === pid;
                        return (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => onSelectHanbok(pid)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              selected
                                ? 'border-[#9A3412] bg-[#1F1A16] text-[#FAF7F0]'
                                : 'border-[#D8CCB6] bg-[#FAF7F0] text-[#3A3128] hover:border-[#9A3412]'
                            }`}
                          >
                            <span className="flex -space-x-1">
                              <span
                                className="h-3 w-3 rounded-full border border-black/20"
                                style={{ backgroundColor: p.danguiHex }}
                              />
                              <span
                                className="h-3 w-3 rounded-full border border-black/20"
                                style={{ backgroundColor: p.chimaHex }}
                              />
                            </span>
                            <span>{p.nameKo}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-[#5E5448] mb-2">
                      천연 염색 장대 비단 빛깔
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(DYE_COLORS) as DyeColorId[]).map((did) => {
                        const d = DYE_COLORS[did];
                        const selected = dyeColor === did;
                        return (
                          <button
                            key={did}
                            type="button"
                            onClick={() => onSelectDye(did)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              selected
                                ? 'border-[#9A3412] bg-[#1F1A16] text-[#FAF7F0]'
                                : 'border-[#D8CCB6] bg-[#FAF7F0] text-[#3A3128] hover:border-[#9A3412]'
                            }`}
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-black/20"
                              style={{ backgroundColor: d.hex }}
                            />
                            <span>{d.nameKo}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col">
                <div className="overflow-hidden rounded-xl border border-[#DED4C2] bg-[#EFE8DA] flex-1">
                  <img
                    src={craftsTableImg}
                    alt="천연염색 비단 조각보와 황금 나비 자수, 한지 붓글씨가 놓인 조선 규방 책상"
                    referrerPolicy="no-referrer"
                    className="h-full w-full min-h-[280px] max-h-[380px] object-cover"
                  />
                </div>
                <p className="font-batang mt-2 text-xs italic text-[#6B5E4F]">
                  도판 1 — 쪽빛과 홍화로 물들인 조각보, 대나무 수틀의 황금 나비 자수, 한지 서예 도구
                </p>
              </div>
            </div>

            {/* 6 Interactive Craft Gallery Cards */}
            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {CRAFT_EXHIBITION_ITEMS.map((item) => {
                const recipe = CRAFT_RECIPES[item.id];
                const actMeta =
                  item.id === 'wheel' ? null : ACTIVITIES[item.id as GyubangActivity];
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-[#DED4C2] bg-[#FAF7F0] p-6"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#6E6050] tabular-nums">
                        <span className="font-semibold text-[#9A3412]">{item.indexLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        {recipe && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>도장 +{recipe.stampReward}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-joseon mt-2 text-lg font-bold text-[#1F1A16]">
                        {item.titleKo}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#4E4438]">
                        {item.summaryKo}
                      </p>
                      {actMeta && (
                        <p className="mt-2 text-xs text-[#736454]">{actMeta.subtitleKo}</p>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E8DFCE] pt-4">
                      <button
                        type="button"
                        onClick={() => onOpenCraftMinigame(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1F1A16] px-3.5 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#9A3412] transition-colors whitespace-nowrap shrink-0"
                      >
                        <Hammer className="h-3.5 w-3.5 text-[#E5B869]" />
                        <span>{item.actionLabel}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onFocus3DCraftZone(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CCB6] bg-white px-3 py-2 text-xs font-medium text-[#3A3128] hover:border-[#1F1A16] transition-colors whitespace-nowrap shrink-0"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        <span>3D 존 보기</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 02: 궁궐 정원의 주인공과 장영실 과학 이야기 */}
        <section id="characters" className="border-b border-[#E3D9C6] bg-[#FAF7F0]">
          <div className="mx-auto max-w-[1200px] px-6 py-16">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-xl border border-[#DED4C2] bg-[#EFE8DA]">
                  <img
                    src={royalTigersImg}
                    alt="곤룡포를 입은 세종대왕 호랑이, 소헌왕후 호랑이, 그리고 혼천의와 측우기 곁의 장영실 호랑이"
                    referrerPolicy="no-referrer"
                    className="h-full w-full max-h-[400px] object-cover"
                  />
                </div>
                <p className="font-batang mt-2 text-xs italic text-[#6B5E4F]">
                  도판 2 — 세종대왕·소헌왕후 호랑이 부모님과 조선의 천재 과학자 장영실 호랑이
                </p>
              </div>

              <div className="lg:col-span-6">
                <p className="text-xs font-medium tracking-wide text-[#7A6A58]">
                  02 · 궁중 인물과 조선 과학
                </p>
                <h2
                  className="font-joseon mt-2 font-bold text-[#1F1A16] text-balance"
                  style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.15rem)', lineHeight: 1.3 }}
                >
                  왕실 가족과 장영실 호랑이에게 듣는 살아있는 조선의 지혜
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#4A4035]">
                  궁궐 마당에서는 아바마마 세종대왕의 훈민정음 수업, 어마마마 소헌왕후의 조각보와
                  다도 이야기, 그리고 장영실 호랑이의 측우기·앙부일구·자격루·혼천의 과학 이야기를
                  직접 대화로 만나볼 수 있습니다.
                </p>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
              {ROYAL_CHARACTERS.map((char) => (
                <article
                  key={char.id}
                  className="flex flex-col justify-between rounded-xl border border-[#DED4C2] bg-[#F5F0E5] p-6"
                >
                  <div>
                    <div className="text-xs font-medium text-[#7A6A58]">{char.roleLine}</div>
                    <h3 className="font-joseon mt-1.5 text-xl font-bold text-[#1F1A16]">
                      {char.nameKo}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4A4035]">
                      {char.descriptionKo}
                    </p>
                    <p className="mt-2.5 text-xs text-[#6E6050]">{char.topicNote}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E3D9C6] pt-4">
                    {char.id === 'princess' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onSelectCamera('princess')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1F1A16] px-3.5 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#9A3412] transition-colors whitespace-nowrap shrink-0"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[#E5B869]" />
                          <span>3D로 가까이 보기</span>
                        </button>
                        <button
                          type="button"
                          onClick={onEnterFullscreen}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CCB6] bg-white px-3.5 py-2 text-xs font-medium text-[#3A3128] hover:border-[#1F1A16] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>직접 걷고 뛰기</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenDialogueDirect(char.id as 'sejong' | 'soheon' | 'jangyeongsil')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1F1A16] px-3.5 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#9A3412] transition-colors whitespace-nowrap shrink-0"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-[#E5B869]" />
                          <span>대화 나누기</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onVisitCharacter(char.id as 'sejong' | 'soheon' | 'jangyeongsil')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CCB6] bg-white px-3.5 py-2 text-xs font-medium text-[#3A3128] hover:border-[#1F1A16] transition-colors whitespace-nowrap shrink-0"
                        >
                          <Compass className="h-3.5 w-3.5" />
                          <span>3D 정원에서 만나기</span>
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 03: 뒷마당 사계절 꽃밭 & 규방 보관함 */}
        <section id="garden" className="border-b border-[#E3D9C6] bg-[#F5F0E5]">
          <div className="mx-auto max-w-[1200px] px-6 py-16">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium tracking-wide text-[#7A6A58]">
                    03 · 뒷마당 꽃밭과 규방 채집 생활
                  </p>
                  <h2
                    className="font-joseon mt-2 font-bold text-[#1F1A16] text-balance"
                    style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.15rem)', lineHeight: 1.3 }}
                  >
                    씨앗을 뿌려 만개한 꽃밭으로 꿀벌과 나비를 불러모으세요
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#4A4035]">
                    뒷마당 여섯 개 나무 화단에 모란·연꽃·매화·국화·진달래·나팔꽃 씨앗을 심고 물을
                    주면 새싹부터 꽃봉오리, 활짝 핀 꽃까지 자라납니다. 꽃밭이 모두 피면 3D 궁궐
                    뒷마당에도 실제 꿀벌과 나비가 날아다닙니다.
                  </p>

                  {/* Live 6-Plot Status Strip */}
                  <div className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                    {gardenPlots.map((plot) => {
                      const fMeta = FLOWER_CATALOG[plot.flowerKind];
                      const stageText =
                        plot.stage === 0
                          ? '빈 흙'
                          : plot.stage === 1
                            ? '씨앗'
                            : plot.stage === 2
                              ? '새싹'
                              : plot.stage === 3
                                ? '봉오리'
                                : '만개';
                      const stageEmoji =
                        plot.stage === 0
                          ? '🪴'
                          : plot.stage === 1
                            ? '🌰'
                            : plot.stage === 2
                              ? '🌱'
                              : plot.stage === 3
                                ? '🌷'
                                : fMeta.icon;
                      return (
                        <div
                          key={plot.id}
                          className="rounded-lg border border-[#DED4C2] bg-[#FAF7F0] px-2.5 py-2 text-center"
                        >
                          <div className="text-lg leading-none">{stageEmoji}</div>
                          <div className="mt-1.5 text-[11px] font-semibold text-[#1F1A16] truncate">
                            {fMeta.nameKo}
                          </div>
                          <div className="text-[10px] text-[#6E6050]">{stageText}</div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 text-xs text-[#544A3E] tabular-nums">
                    심은 화단 {plantedPlotsCount}/6 · 활짝 핀 꽃 {bloomedPlotsCount}/6
                    {bloomedPlotsCount === 6
                      ? ' · 뒷마당 정원에 꿀벌과 나비가 날고 있어요!'
                      : ' · 여섯 송이 모두 피우면 벌과 나비가 찾아옵니다'}
                  </div>
                </div>

                {/* Garden + Bag/Quests/Encyclopedia/Shop Action Strip */}
                <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#DED4C2] pt-5">
                  <button
                    type="button"
                    onClick={() => onOpenCraftMinigame('garden')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#244223] px-4 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#315930] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>뒷마당 꽃밭 가꾸기</span>
                  </button>
                  <button
                    type="button"
                    onClick={onVisitBackyardGarden}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CCB6] bg-white px-3.5 py-2 text-xs font-medium text-[#1F1A16] hover:border-[#244223] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>3D 뒷마당 보기</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPanel('bag')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CCB6] bg-white px-3 py-2 text-xs font-medium text-[#1F1A16] hover:border-[#9A3412] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Backpack className="h-3.5 w-3.5 text-[#9A3412]" />
                    <span>주머니 ({bagSlotsUsed})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPanel('quests')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CCB6] bg-white px-3 py-2 text-xs font-medium text-[#1F1A16] hover:border-[#9A3412] transition-colors whitespace-nowrap shrink-0"
                  >
                    <ScrollText className="h-3.5 w-3.5 text-[#9A3412]" />
                    <span>
                      왕실 부탁{readyQuestCount > 0 ? ` · ${readyQuestCount}` : ''}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPanel('encyclopedia')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CCB6] bg-white px-3 py-2 text-xs font-medium text-[#1F1A16] hover:border-[#9A3412] transition-colors whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#9A3412]" />
                    <span>
                      왕실 도감 ({donatedCount}/{totalCatalogCount})
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPanel('shop')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CCB6] bg-white px-3 py-2 text-xs font-medium text-[#1F1A16] hover:border-[#9A3412] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Store className="h-3.5 w-3.5 text-[#9A3412]" />
                    <span>만물상</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col">
                <div className="overflow-hidden rounded-xl border border-[#DED4C2] bg-[#EFE8DA] flex-1">
                  <img
                    src={backyardGardenImg}
                    alt="모란과 연꽃, 매화가 만개한 궁궐 뒷마당 꽃밭과 꿀벌, 호랑나비"
                    referrerPolicy="no-referrer"
                    className="h-full w-full min-h-[280px] max-h-[420px] object-cover"
                  />
                </div>
                <p className="font-batang mt-2 text-xs italic text-[#6B5E4F]">
                  도판 3 — 궁궐 뒷마당 화단에 핀 모란·연꽃·매화와 꽃향기를 따라 날아온 꿀벌·나비
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 04: 한국 실시간 시간 · 날씨 연동 안내 */}
        <section id="atmosphere" className="bg-[#FAF7F0]">
          <div className="mx-auto max-w-[1200px] px-6 py-16">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#7A6A58]">
                  04 · 대한민국 실시간 시간 · 날씨 연동
                </p>
                <h2
                  className="font-joseon mt-2 font-bold text-[#1F1A16] text-balance"
                  style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.15rem)', lineHeight: 1.3 }}
                >
                  한국의 아침부터 밤, 비·눈·바람까지 그대로 비추는 궁궐 하늘
                </h2>
              </div>
              <div className="text-xs text-[#5E5448] tabular-nums">
                현재 기준: 🇰🇷 한국 {koreaClock.formattedTimeKo} ({TIME_PRESETS[timeOfDay].nameKo}) ·{' '}
                {WEATHER_META[weather].icon} {liveWeather?.cityKo ?? '서울'}{' '}
                {WEATHER_META[weather].nameKo}
                {liveWeather?.tempC !== null && liveWeather?.tempC !== undefined
                  ? ` ${liveWeather.tempC}°C`
                  : ''}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Time of Day Panel */}
              <div className="rounded-xl border border-[#DED4C2] bg-[#F5F0E5] p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-joseon text-base font-bold text-[#1F1A16]">
                      한국 시간대 6단계
                    </h3>
                    <p className="mt-1 text-xs text-[#5E5448]">
                      아침(05~08시) · 오전(09~11시) · 낮(12~14시) · 오후(15~16시) · 저녁(17~19시) · 밤(20~04시)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onEnableLiveTime}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      timeAutoSync
                        ? 'border-[#1F1A16] bg-[#1F1A16] text-[#FAF7F0]'
                        : 'border-[#D8CCB6] bg-white text-[#3A3128] hover:border-[#1F1A16]'
                    }`}
                  >
                    🇰🇷 실시간 연동
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {(Object.keys(TIME_PRESETS) as TimeOfDayId[]).map((tid) => {
                    const t = TIME_PRESETS[tid];
                    const selected = timeOfDay === tid;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => onSelectTime(tid)}
                        className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'border-[#9A3412] bg-[#9A3412] text-[#FAF7F0]'
                            : 'border-[#D8CCB6] bg-[#FAF7F0] text-[#3A3128] hover:border-[#9A3412]'
                        }`}
                      >
                        {t.nameKo}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weather Panel */}
              <div className="rounded-xl border border-[#DED4C2] bg-[#F5F0E5] p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-joseon text-base font-bold text-[#1F1A16]">
                      한국 실시간 날씨 5종
                    </h3>
                    <p className="mt-1 text-xs text-[#5E5448]">
                      비 오는 날의 빗줄기와 물결, 눈 오는 날의 설경, 바람 부는 날의 나부끼는 비단까지 3D 정원에 즉시 반영됩니다.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onEnableLiveWeather}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      weatherAutoSync
                        ? 'border-[#244223] bg-[#244223] text-[#FAF7F0]'
                        : 'border-[#D8CCB6] bg-white text-[#3A3128] hover:border-[#244223]'
                    }`}
                  >
                    🇰🇷 실시간 연동
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {(Object.keys(WEATHER_META) as WeatherKind[]).map((wid) => {
                    const w = WEATHER_META[wid];
                    const selected = weather === wid;
                    return (
                      <button
                        key={wid}
                        type="button"
                        onClick={() => onSelectWeather(wid)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'border-[#9A3412] bg-[#9A3412] text-[#FAF7F0]'
                            : 'border-[#D8CCB6] bg-[#FAF7F0] text-[#3A3128] hover:border-[#9A3412]'
                        }`}
                      >
                        <span>{w.icon}</span>
                        <span>{w.nameKo}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Museum Website Footer */}
      <footer className="border-t border-[#E3D9C6] bg-[#EFE8DA]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="font-joseon text-base font-bold text-[#1F1A16]">
              호순공주마마 모두의 규방
            </div>
            <p className="mt-1 text-xs text-[#5E5448]">
              조선의 한글·규방 공예·전통 과학을 온 가족이 함께 체험하는 인터랙티브 문화 웹사이트
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#4A4035]">
            <a href="#courtyard" className="hover:text-[#9A3412] whitespace-nowrap">
              3D 궁궐
            </a>
            <a href="#crafts" className="hover:text-[#9A3412] whitespace-nowrap">
              규방 공예
            </a>
            <a href="#characters" className="hover:text-[#9A3412] whitespace-nowrap">
              궁중 인물
            </a>
            <a href="#garden" className="hover:text-[#9A3412] whitespace-nowrap">
              뒷마당 꽃밭
            </a>
            <button
              type="button"
              onClick={onEnterFullscreen}
              className="font-semibold text-[#9A3412] hover:underline whitespace-nowrap"
            >
              전체화면 3D 체험 열기
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
