import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Backpack,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Coffee,
  Coins,
  Flower2,
  Footprints,
  Hammer,
  MessageCircle,
  Pause,
  Play,
  ScrollText,
  Sparkles,
  Store,
  Volume2,
  VolumeX,
  Minimize2,
} from 'lucide-react';
import {
  INVENTORY_CAPACITY,
  ITEM_CATALOG,
  ToolId,
  TOOLS,
} from '../game/gameData';
import {
  ACTIVITIES,
  CAMERA_VIEWS,
  CameraViewId,
  CraftFocus,
  DYE_COLORS,
  DyeColorId,
  GyubangActivity,
  HANBOK_PALETTES,
  HanbokPaletteId,
  InteractTargetId,
  PrincessMode,
  TIME_PRESETS,
  TimeOfDayId,
  WEATHER_META,
  WeatherKind,
} from '../scene/types';
import { KoreaClockInfo, KoreaWeatherInfo } from '../game/koreaEnvironment';
import { GamePanelTab } from './GamePanels';
import { ModalExperienceId } from './CraftMinigameModal';

export interface CatchBannerData {
  itemId: string;
  sourceLabel: string;
  isNew: boolean;
}

interface GyubangOverlayProps {
  mode: PrincessMode;
  craftFocus: CraftFocus;
  activity: GyubangActivity;
  hanbokPalette: HanbokPaletteId;
  dyeColor: DyeColorId;
  timeOfDay: TimeOfDayId;
  weather: WeatherKind;
  timeAutoSync: boolean;
  weatherAutoSync: boolean;
  koreaClock: KoreaClockInfo;
  liveWeather: KoreaWeatherInfo | null;
  cameraView: CameraViewId;
  pedalSpeed: number;
  isPedaling: boolean;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  autoStroll: boolean;
  hudCollapsed: boolean;
  focusMessage: string | null;
  actionFeedback: string | null;
  proximityTarget: InteractTargetId | null;
  proximityDetail: string | null;
  bells: number;
  stamps: number;
  bagSlotsUsed: number;
  donatedCount: number;
  readyQuestCount: number;
  equippedTool: ToolId;
  hasGoldNet: boolean;
  hasGoldRod: boolean;
  fishingPhase: 'idle' | 'waiting' | 'biting';
  isSitting: boolean;
  isRunning: boolean;
  catchBanner: CatchBannerData | null;
  dialogueOpen: boolean;
  minigameOpen: boolean;
  onSwitchMode: (mode: PrincessMode) => void;
  onToggleSit: () => void;
  onToggleRun: () => void;
  onTriggerJump: () => void;
  onToggleAutoStroll: () => void;
  onSitForTea: () => void;
  onVisitParent: (parent: 'sejong' | 'soheon' | 'jangyeongsil') => void;
  onTriggerProximity: () => void;
  onMoveInput: (x: number, z: number) => void;
  onSelectWheel: () => void;
  onSelectActivity: (activity: GyubangActivity) => void;
  onOpenCraftMinigame: (craft: ModalExperienceId) => void;
  onVisitBackyardGarden: () => void;
  onSelectHanbok: (palette: HanbokPaletteId) => void;
  onSelectDye: (dye: DyeColorId) => void;
  onSelectTime: (time: TimeOfDayId) => void;
  onEnableLiveTime: () => void;
  onSelectWeather: (weather: WeatherKind) => void;
  onEnableLiveWeather: () => void;
  onSelectCamera: (view: CameraViewId) => void;
  onChangePedalSpeed: (speed: number) => void;
  onTogglePedaling: () => void;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  onToggleHud: () => void;
  onSelectTool: (tool: ToolId) => void;
  onPerformToolAction: () => void;
  onOpenPanel: (tab: GamePanelTab) => void;
  onDismissCatchBanner: () => void;
  onExitFullscreen: () => void;
}

type DockTab = 'explore' | 'craft' | 'wardrobe' | 'stage';

const PROXIMITY_LABELS: Record<InteractTargetId, string> = {
  sejong: '세종대왕 아바마마와 대화하기',
  soheon: '소헌왕후 어마마마와 대화하기',
  jangyeongsil: '장영실 호랑이에게 과학 이야기 듣기',
  tea_pavilion: '연꽃 정자에 앉아 향기로운 차 마시기',
  flower_lotus: '연못의 연꽃 구경하기',
  flower_peony: '어마마마 화단의 모란꽃 구경하기',
  wheel: '물레 바퀴 체험하기',
  backyard_garden: '뒷마당 꽃밭 가꾸기 (씨앗·물주기)',
  embroidery: '전통 자수 존 체험하기',
  dyeing: '천연 염색 존 체험하기',
  minhwa: '민화 그리기 존 체험하기',
  hangul: '한글 공부 존 체험하기',
  jogakbo: '조각보 규방 존 체험하기',
  princess: '공주마마 살펴보기',
  world_pickup: '바닥 재료·열매 줍기',
  world_bug: '잠자리채로 나비·잠자리 잡기',
  pond_fish: '연못에서 낚싯대로 물고기 낚기',
  garden_tree: '나무 흔들어 과일 떨어뜨리기',
};

const TOOL_EMOJI: Record<ToolId, string> = {
  hand: '🖐️',
  net: '🦋',
  rod: '🎣',
  wateringCan: '🚿',
};

export const GyubangOverlay: React.FC<GyubangOverlayProps> = ({
  mode,
  craftFocus,
  activity,
  hanbokPalette,
  dyeColor,
  timeOfDay,
  weather,
  timeAutoSync,
  weatherAutoSync,
  koreaClock,
  liveWeather,
  cameraView,
  pedalSpeed,
  isPedaling,
  soundEnabled,
  voiceEnabled,
  autoStroll,
  hudCollapsed,
  focusMessage,
  actionFeedback,
  proximityTarget,
  proximityDetail,
  bells,
  stamps,
  bagSlotsUsed,
  donatedCount,
  readyQuestCount,
  equippedTool,
  hasGoldNet,
  hasGoldRod,
  fishingPhase,
  isSitting,
  isRunning,
  catchBanner,
  dialogueOpen,
  minigameOpen,
  onSwitchMode,
  onToggleSit,
  onToggleRun,
  onTriggerJump,
  onToggleAutoStroll,
  onSitForTea,
  onVisitParent,
  onTriggerProximity,
  onMoveInput,
  onSelectWheel,
  onSelectActivity,
  onOpenCraftMinigame,
  onVisitBackyardGarden,
  onSelectHanbok,
  onSelectDye,
  onSelectTime,
  onEnableLiveTime,
  onSelectWeather,
  onEnableLiveWeather,
  onSelectCamera,
  onChangePedalSpeed,
  onTogglePedaling,
  onToggleSound,
  onToggleVoice,
  onToggleHud,
  onSelectTool,
  onPerformToolAction,
  onOpenPanel,
  onDismissCatchBanner,
  onExitFullscreen,
}) => {
  const [activeTab, setActiveTab] = useState<DockTab>('explore');
  const activeMeta = ACTIVITIES[activity];
  const totalCatalogCount = Object.keys(ITEM_CATALOG).length;
  const hideBottomDock = dialogueOpen || minigameOpen;

  const toolActionLabel =
    equippedTool === 'hand'
      ? '나무 흔들기 / 줍기'
      : equippedTool === 'net'
        ? '잠자리채 휘두르기'
        : equippedTool === 'rod'
          ? fishingPhase === 'biting'
            ? '지금 당겨 올리기!'
            : fishingPhase === 'waiting'
              ? '찌 지켜보는 중... (취소)'
              : '연못에 찌 던지기'
          : '화단에 물 주기';

  const catchItemMeta = catchBanner ? ITEM_CATALOG[catchBanner.itemId] : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
      {/* Top Bar: Unboxed Editorial Title + Tabular Economy/Progress + Single-Line Utility Actions */}
      <header
        className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4 transition-opacity duration-300"
        style={{ opacity: hudCollapsed || dialogueOpen ? 0.5 : 1 }}
      >
        <div className="pointer-events-auto">
          <h1 className="font-joseon text-lg sm:text-xl font-bold tracking-tight text-[#faf3e6] drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
            호순공주마마 모두의 규방
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#efe3ce] drop-shadow-[0_1px_5px_rgba(0,0,0,0.85)] tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-[#ffe08a]">
              <Coins className="h-3.5 w-3.5 text-[#e5b869]" />
              {bells.toLocaleString()} 냥
            </span>
            <span aria-hidden="true">·</span>
            <span>도장 {stamps}개</span>
            <span aria-hidden="true">·</span>
            <span>
              주머니 {bagSlotsUsed}/{INVENTORY_CAPACITY}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              도감 {donatedCount}/{totalCatalogCount}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#e8dcc7] drop-shadow-[0_1px_5px_rgba(0,0,0,0.9)] tabular-nums">
            <span className="font-medium text-[#fae6bd]">
              🇰🇷 한국 {koreaClock.formattedTimeKo} ({TIME_PRESETS[timeOfDay].nameKo})
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {WEATHER_META[weather].icon} {liveWeather?.cityKo ?? '서울'} {WEATHER_META[weather].nameKo}
              {liveWeather?.tempC !== null && liveWeather?.tempC !== undefined
                ? ` ${liveWeather.tempC}°C`
                : ''}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#d6c8b0]">
              {timeAutoSync && weatherAutoSync ? '한국 실시간 연동' : '수동 미리보기'}
            </span>
          </div>
        </div>

        {/* Right Utility Strip (No backdrop-blur, single-line buttons) */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenCraftMinigame('hangul')}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e5b869] bg-[#3b2916]/95 px-3 text-xs font-bold text-[#ffe6a8] hover:bg-[#52391e] whitespace-nowrap shrink-0"
          >
            <span>📖</span>
            <span>한글 쓰기 (ㄱ~ㅎ·ㅏ~ㅣ)</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCraftMinigame('garden')}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#8ad17f]/75 bg-[#244223]/95 px-3 text-xs font-bold text-[#e5ffe5] hover:bg-[#315930] whitespace-nowrap shrink-0"
          >
            <span>🌷</span>
            <span>뒷마당 꽃밭 가꾸기</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPanel('bag')}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e5b869]/40 bg-[#1a1511]/92 px-2.5 text-xs font-semibold text-[#f8eedb] hover:border-[#e5b869] whitespace-nowrap shrink-0"
          >
            <Backpack className="h-3.5 w-3.5 text-[#e5b869]" />
            <span>주머니 (B)</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPanel('quests')}
            className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
              readyQuestCount > 0
                ? 'border-[#e5b869] bg-[#3b2c1a]/95 text-[#ffe6a8]'
                : 'border-[#e5b869]/40 bg-[#1a1511]/92 text-[#f8eedb] hover:border-[#e5b869]'
            }`}
          >
            <ScrollText className="h-3.5 w-3.5 text-[#e5b869]" />
            <span>
              부탁 (Q){readyQuestCount > 0 ? ` · ${readyQuestCount}` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPanel('encyclopedia')}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e5b869]/40 bg-[#1a1511]/92 px-2.5 text-xs font-semibold text-[#f8eedb] hover:border-[#e5b869] whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#e5b869]" />
            <span>도감 (N)</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPanel('shop')}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e5b869]/40 bg-[#1a1511]/92 px-2.5 text-xs font-semibold text-[#f8eedb] hover:border-[#e5b869] whitespace-nowrap shrink-0"
          >
            <Store className="h-3.5 w-3.5 text-[#e5b869]" />
            <span>만물상 (P)</span>
          </button>

          <button
            type="button"
            onClick={onToggleVoice}
            aria-label={voiceEnabled ? '대화 음성 끄기' : '대화 음성 켜기'}
            className={`flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap shrink-0 ${
              voiceEnabled
                ? 'border-[#e5b869]/60 bg-[#2c2218]/94 text-[#fae6bd]'
                : 'border-white/15 bg-[#1a1511]/90 text-[#c9bca7]'
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#e5b869]" />
            <span>대화음</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? '국악 배경음 끄기' : '국악 배경음 켜기'}
            title={soundEnabled ? '국악 배경음 켜짐 (클릭하여 끄기)' : '국악 배경음 꺼짐 (클릭하여 켜기)'}
            className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              soundEnabled
                ? 'border-[#e5b869]/80 bg-[#3b2916]/95 text-[#fae6bd]'
                : 'border-white/15 bg-[#1a1511]/90 text-[#c9bca7] hover:bg-[#2a2119]/95'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#e5b869]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span>배경음</span>
            <span
              className={`rounded px-1 py-0.5 text-[10px] font-bold leading-none ${
                soundEnabled
                  ? 'bg-[#e5b869] text-[#261a0e]'
                  : 'bg-white/10 text-[#b7aa95]'
              }`}
            >
              {soundEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onExitFullscreen}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e5b869] bg-[#f7efe0] px-3 text-xs font-bold text-[#1f1610] hover:bg-[#efe0c4] whitespace-nowrap shrink-0"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span>웹사이트 보기</span>
          </button>
        </div>
      </header>

      {/* Center-Top Non-Blocking Catch / Fishing Bite / Action Feedback Banners */}
      <div className="pointer-events-none fixed left-1/2 top-20 z-20 flex w-[min(460px,92vw)] -translate-x-1/2 flex-col items-center gap-2">
        {fishingPhase === 'biting' && (
          <button
            type="button"
            onClick={onPerformToolAction}
            className="pointer-events-auto flex items-center gap-2 rounded-xl border-2 border-[#ffe27a] bg-[#a82c26] px-5 py-2.5 text-sm font-bold text-white shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
          >
            <span className="text-lg">❗</span>
            <span>물고기가 입질했어요! 지금 당겨 올리기 [Space]</span>
          </button>
        )}

        {catchItemMeta && catchBanner && (
          <div
            onClick={onDismissCatchBanner}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') onDismissCatchBanner();
            }}
            className="pointer-events-auto flex w-full cursor-pointer items-center gap-3 rounded-2xl border-2 border-[#e5b869] bg-[#f7efe0] px-4 py-3 text-[#271d16] shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#c89f54] bg-[#efe1c6] text-2xl">
              {catchItemMeta.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[#9c5a20]">
                <span>짜잔! {catchBanner.sourceLabel}</span>
                {catchBanner.isNew && (
                  <span className="rounded bg-[#b83732] px-1.5 py-0.5 text-[10px] text-white">
                    도감 첫 발견!
                  </span>
                )}
              </div>
              <div className="font-joseon text-sm font-bold text-[#1f1610]">
                {catchItemMeta.nameKo} ({catchItemMeta.sellPrice}냥)
              </div>
            </div>
          </div>
        )}

        {!catchItemMeta && actionFeedback && (
          <div className="rounded-xl border border-[#e5b869]/45 bg-[#1b1612]/94 px-4 py-2 text-center text-xs font-medium text-[#f5e7ca] shadow-lg">
            {actionFeedback}
          </div>
        )}
      </div>

      {/* Proximity Action Cue (Only shown when near an entity/NPC & no dialogue/minigame open) */}
      {!hideBottomDock && proximityTarget && (
        <div
          className="pointer-events-auto fixed left-1/2 z-20 -translate-x-1/2 transition-all duration-200"
          style={{ bottom: hudCollapsed ? '52px' : '198px' }}
        >
          <button
            type="button"
            onClick={onTriggerProximity}
            className="flex items-center gap-2 rounded-xl border border-[#e5b869] bg-[#1e1712]/95 px-4 py-2 text-xs font-semibold text-[#fdf3df] shadow-[0_10px_28px_rgba(0,0,0,0.5)] transition-transform hover:scale-[1.02] whitespace-nowrap"
          >
            <span className="rounded bg-[#e5b869] px-1.5 py-0.5 text-[11px] font-bold text-[#1d150f]">
              E
            </span>
            <span>{proximityDetail || PROXIMITY_LABELS[proximityTarget]}</span>
          </button>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Hidden while DialogueBox or CraftMinigameModal is open) */}
      {!hideBottomDock && (
        <div
          className="pointer-events-none fixed left-1/2 bottom-4 w-[min(980px,95vw)] -translate-x-1/2 transition-transform duration-300 ease-out"
          style={{
            transform: hudCollapsed
              ? 'translate(-50%, calc(100% - 34px))'
              : 'translate(-50%, 0)',
          }}
        >
          {/* Collapse / Expand Handle */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onToggleHud}
              aria-label={hudCollapsed ? '조작판 열기' : '조작판 숨기기'}
              className="pointer-events-auto flex items-center gap-1.5 rounded-t-lg border border-b-0 border-[#e5b869]/35 bg-[#1b1612]/94 px-4 py-1.5 text-xs font-medium text-[#f2e6d3] transition-colors hover:bg-[#2a211a] whitespace-nowrap shrink-0"
            >
              {hudCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5 text-[#e5b869]" />
                  <span>도구·규방 제어판 열기 (H)</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5 text-[#e5b869]" />
                  <span>화면 넓게 보기 (H)</span>
                </>
              )}
            </button>
          </div>

          {/* Main Dock Panel (No backdrop-filter over WebGL) */}
          <section className="pointer-events-auto rounded-xl border border-[#e5b869]/30 bg-[#181411]/95 px-4 py-3 text-[#f5efe6] shadow-[0_18px_42px_rgba(0,0,0,0.6)]">
            {/* Row 1: Equippable Tool Hotbar (1-4) + Space Action + Section Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              {/* Tool Ring Slots 1~4 */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(['hand', 'net', 'rod', 'wateringCan'] as ToolId[]).map((tid) => {
                  const meta = TOOLS[tid];
                  const selected = equippedTool === tid;
                  const upgraded =
                    (tid === 'net' && hasGoldNet) || (tid === 'rod' && hasGoldRod);
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => onSelectTool(tid)}
                      title={meta.hintKo}
                      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        selected
                          ? 'border-[#e5b869] bg-[#e5b869] text-[#1c150f]'
                          : 'border-white/12 bg-black/35 text-[#e6dac6] hover:border-[#e5b869]/60'
                      }`}
                    >
                      <span className="text-[10px] opacity-75">[{meta.keyNum}]</span>
                      <span>{TOOL_EMOJI[tid]}</span>
                      <span>{upgraded ? `황금 ${meta.shortKo}` : meta.shortKo}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={onPerformToolAction}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    fishingPhase === 'biting'
                      ? 'border-[#ffe27a] bg-[#b83732] text-white'
                      : 'border-[#e5b869]/65 bg-[#332618] text-[#fce7b2] hover:bg-[#493622]'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#e5b869]" />
                  <span>{toolActionLabel} [Space]</span>
                </button>
              </div>

              {/* Section Tabs */}
              <div className="flex items-center rounded-lg bg-black/40 p-0.5 border border-white/10 shrink-0">
                {(
                  [
                    { id: 'explore', label: '산책·부모님·다도' },
                    { id: 'craft', label: '규방 DIY 공방' },
                    { id: 'wardrobe', label: '한복·염색' },
                    { id: 'stage', label: '시점·시간대' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === tab.id
                        ? 'bg-[#e5b869] text-[#1c1611]'
                        : 'text-[#d8ccb8] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Tab Body */}
            <div className="pt-2.5">
              {activeTab === 'explore' && (
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSwitchMode(mode === 'walk' ? 'craft' : 'walk')}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        mode === 'walk' && !autoStroll
                          ? 'border-[#e5b869] bg-[#e5b869]/20 text-[#fff5e1]'
                          : 'border-white/15 bg-black/30 text-[#e8dcc8] hover:border-[#e5b869]/60'
                      }`}
                    >
                      <Footprints className="h-3.5 w-3.5 text-[#e5b869]" />
                      <span>{mode === 'walk' ? '물레 마루로' : '자유 산책'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onToggleSit}
                      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isSitting && mode === 'walk'
                          ? 'border-[#e5b869] bg-[#e5b869] text-[#1c150f]'
                          : 'border-white/15 bg-black/30 text-[#e8dcc8] hover:border-[#e5b869]/60'
                      }`}
                    >
                      <span>{isSitting && mode === 'walk' ? '일어서기 (C)' : '앉기 (C)'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onToggleRun}
                      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isRunning
                          ? 'border-[#f09d51] bg-[#d96d27]/35 text-[#ffe6cc]'
                          : 'border-white/15 bg-black/30 text-[#e8dcc8] hover:border-[#f09d51]/70'
                      }`}
                    >
                      <span>{isRunning ? '달리기 중 (Shift)' : '달리기 (Shift)'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onTriggerJump}
                      className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1.5 text-xs font-semibold text-[#e8dcc8] transition-colors hover:border-[#e5b869]/60 active:bg-[#e5b869] active:text-[#1c150f] whitespace-nowrap shrink-0"
                    >
                      <span>깡총 뛰기 (J)</span>
                    </button>

                    <button
                      type="button"
                      onClick={onToggleAutoStroll}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        autoStroll
                          ? 'border-[#89b98c] bg-[#437148]/40 text-[#eaffec]'
                          : 'border-white/15 bg-black/30 text-[#e8dcc8] hover:border-[#89b98c]/70'
                      }`}
                    >
                      <Flower2 className="h-3.5 w-3.5 text-[#a7dfaa]" />
                      <span>{autoStroll ? '꽃 산책 중' : '자동 꽃 산책'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onSitForTea}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        mode === 'tea'
                          ? 'border-[#e5b869] bg-[#6d5233]/55 text-[#fff6e3]'
                          : 'border-white/15 bg-black/30 text-[#e8dcc8] hover:border-[#e5b869]/60'
                      }`}
                    >
                      <Coffee className="h-3.5 w-3.5 text-[#e5b869]" />
                      <span>정자 차 마시기</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onVisitParent('sejong')}
                      className="rounded-lg border border-[#b83732]/65 bg-[#b83732]/25 px-3 py-1.5 text-xs font-bold text-[#ffdcd6] transition-colors hover:bg-[#b83732]/40 whitespace-nowrap shrink-0"
                    >
                      세종대왕 아바마마 만나기
                    </button>

                    <button
                      type="button"
                      onClick={() => onVisitParent('soheon')}
                      className="rounded-lg border border-[#a8557c]/65 bg-[#6b2747]/35 px-3 py-1.5 text-xs font-bold text-[#ffdbe9] transition-colors hover:bg-[#6b2747]/55 whitespace-nowrap shrink-0"
                    >
                      소헌왕후 어마마마 만나기
                    </button>

                    <button
                      type="button"
                      onClick={() => onVisitParent('jangyeongsil')}
                      className="rounded-lg border border-[#6ca4dc]/70 bg-[#1f4e78]/50 px-3 py-1.5 text-xs font-bold text-[#dff0ff] transition-colors hover:bg-[#296398]/70 whitespace-nowrap shrink-0"
                    >
                      🔭 장영실 호랑이 만나기
                    </button>

                    <button
                      type="button"
                      onClick={onVisitBackyardGarden}
                      className="rounded-lg border border-[#7bc474]/65 bg-[#294a28]/55 px-3 py-1.5 text-xs font-bold text-[#e6ffe6] transition-colors hover:bg-[#366135]/75 whitespace-nowrap shrink-0"
                    >
                      🌷 뒷마당 꽃밭 가보기
                    </button>
                  </div>

                  {/* Compact Directional Pad for Mouse/Touch Walking */}
                  <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/30 px-2 py-1">
                    <span className="text-[11px] text-[#cbbda8] mr-1 whitespace-nowrap">
                      WASD
                    </span>
                    {(
                      [
                        { icon: ArrowLeft, dx: -1, dz: 0, label: '왼쪽 이동' },
                        { icon: ArrowUp, dx: 0, dz: -1, label: '앞으로 이동' },
                        { icon: ArrowDown, dx: 0, dz: 1, label: '뒤로 이동' },
                        { icon: ArrowRight, dx: 1, dz: 0, label: '오른쪽 이동' },
                      ] as const
                    ).map((btn) => {
                      const Icon = btn.icon;
                      return (
                        <button
                          key={btn.label}
                          type="button"
                          aria-label={btn.label}
                          onPointerDown={() => onMoveInput(btn.dx, btn.dz)}
                          onPointerUp={() => onMoveInput(0, 0)}
                          onPointerLeave={() => onMoveInput(0, 0)}
                          onPointerCancel={() => onMoveInput(0, 0)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-white/12 bg-white/5 text-[#f2e6d3] active:bg-[#e5b869] active:text-[#1b1510]"
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'craft' && (
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onSelectWheel}
                      className={`rounded-lg border px-3 py-1.5 text-left transition-colors whitespace-nowrap shrink-0 ${
                        mode === 'craft' && craftFocus === 'wheel'
                          ? 'border-[#e5b869] bg-[#e5b869]/18 text-[#fff6e5]'
                          : 'border-white/10 bg-black/25 text-[#d8cbb8] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <div className="font-joseon text-xs font-bold">전통 물레</div>
                      <div className="text-[10px] opacity-80">명주실 뽑기</div>
                    </button>

                    {(Object.keys(ACTIVITIES) as GyubangActivity[]).map((actId) => {
                      const item = ACTIVITIES[actId];
                      const selected = mode === 'craft' && craftFocus === actId;
                      return (
                        <button
                          key={actId}
                          type="button"
                          onClick={() => onSelectActivity(actId)}
                          className={`rounded-lg border px-3 py-1.5 text-left transition-colors whitespace-nowrap shrink-0 ${
                            selected
                              ? 'border-[#e5b869] bg-[#e5b869]/18 text-[#fff6e5]'
                              : 'border-white/10 bg-black/25 text-[#d8cbb8] hover:border-white/25 hover:text-white'
                          }`}
                        >
                          <div className="font-joseon text-xs font-bold">{item.titleKo}</div>
                          <div className="text-[10px] opacity-80">{item.subtitleKo}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenCraftMinigame(craftFocus)}
                      className="flex items-center gap-1.5 rounded-lg bg-[#e5b869] px-3.5 py-2 text-xs font-bold text-[#1d150f] hover:bg-[#f2cc7c] whitespace-nowrap shrink-0"
                    >
                      <Hammer className="h-3.5 w-3.5" />
                      <span>DIY 만들기 시작</span>
                    </button>

                    <button
                      type="button"
                      onClick={onTogglePedaling}
                      aria-label={isPedaling ? '물레 페달 멈추기' : '물레 페달 돌리기'}
                      className="flex h-8 items-center gap-1 rounded-lg border border-white/12 bg-black/30 px-2.5 text-xs font-medium text-[#f5efe6] hover:bg-white/10 whitespace-nowrap shrink-0"
                    >
                      {isPedaling ? (
                        <Pause className="h-3.5 w-3.5 text-[#e5b869]" />
                      ) : (
                        <Play className="h-3.5 w-3.5 text-[#e5b869]" />
                      )}
                      <span>{isPedaling ? '물레 중' : '정지'}</span>
                    </button>

                    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-1.5">
                      <span className="text-[11px] text-[#d6c9b4] whitespace-nowrap">속도</span>
                      <input
                        type="range"
                        min={0.3}
                        max={2.4}
                        step={0.1}
                        value={pedalSpeed}
                        onChange={(e) => onChangePedalSpeed(parseFloat(e.target.value))}
                        className="gyubang-slider w-20"
                        aria-label="물레 페달 속도 조절"
                      />
                      <span className="w-8 text-right text-[11px] font-medium tabular-nums text-[#e5b869]">
                        {pedalSpeed.toFixed(1)}x
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'wardrobe' && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-medium text-[#d6c9b4] whitespace-nowrap mr-1">
                      궁중 한복
                    </span>
                    {(Object.keys(HANBOK_PALETTES) as HanbokPaletteId[]).map((pid) => {
                      const p = HANBOK_PALETTES[pid];
                      const selected = hanbokPalette === pid;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => onSelectHanbok(pid)}
                          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            selected
                              ? 'border-[#e5b869] bg-[#e5b869]/18 text-white'
                              : 'border-white/10 bg-black/25 text-[#d8cbb8] hover:border-white/25'
                          }`}
                        >
                          <span className="flex -space-x-1">
                            <span
                              className="h-3 w-3 rounded-full border border-white/40"
                              style={{ backgroundColor: p.danguiHex }}
                            />
                            <span
                              className="h-3 w-3 rounded-full border border-white/40"
                              style={{ backgroundColor: p.chimaHex }}
                            />
                          </span>
                          <span>{p.nameKo}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-medium text-[#d6c9b4] whitespace-nowrap mr-1">
                      천연 염색
                    </span>
                    {(Object.keys(DYE_COLORS) as DyeColorId[]).map((did) => {
                      const d = DYE_COLORS[did];
                      const selected = dyeColor === did;
                      return (
                        <button
                          key={did}
                          type="button"
                          onClick={() => onSelectDye(did)}
                          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            selected
                              ? 'border-[#e5b869] bg-[#e5b869]/18 text-white'
                              : 'border-white/10 bg-black/25 text-[#d8cbb8] hover:border-white/25'
                          }`}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-white/40"
                            style={{ backgroundColor: d.hex }}
                          />
                          <span>{d.nameKo}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'stage' && (
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-medium text-[#d6c9b4] whitespace-nowrap mr-1">
                        카메라 시점
                      </span>
                      {(Object.keys(CAMERA_VIEWS) as CameraViewId[]).map((vid) => {
                        const v = CAMERA_VIEWS[vid];
                        const selected = cameraView === vid;
                        return (
                          <button
                            key={vid}
                            type="button"
                            onClick={() => onSelectCamera(vid)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              selected
                                ? 'border-[#e5b869] bg-[#e5b869]/18 text-white'
                                : 'border-white/10 bg-black/25 text-[#d8cbb8] hover:border-white/25'
                            }`}
                          >
                            {v.nameKo}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-medium text-[#d6c9b4] whitespace-nowrap mr-1">
                        한국 시간대
                      </span>
                      <button
                        type="button"
                        onClick={onEnableLiveTime}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          timeAutoSync
                            ? 'border-[#e5b869] bg-[#e5b869] text-[#1c150f]'
                            : 'border-white/15 bg-black/30 text-[#d8cbb8] hover:border-[#e5b869]/60'
                        }`}
                      >
                        🇰🇷 실시간 ({koreaClock.periodLabelKo})
                      </button>
                      {(Object.keys(TIME_PRESETS) as TimeOfDayId[]).map((tid) => {
                        const t = TIME_PRESETS[tid];
                        const manualSelected = !timeAutoSync && timeOfDay === tid;
                        const liveHighlight = timeAutoSync && timeOfDay === tid;
                        return (
                          <button
                            key={tid}
                            type="button"
                            onClick={() => onSelectTime(tid)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              manualSelected
                                ? 'border-[#e5b869] bg-[#e5b869]/22 text-white'
                                : liveHighlight
                                  ? 'border-[#e5b869]/50 bg-[#e5b869]/10 text-[#fae6bd]'
                                  : 'border-white/10 bg-black/25 text-[#d8cbb8] hover:border-white/25'
                            }`}
                          >
                            {t.nameKo}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-medium text-[#d6c9b4] whitespace-nowrap mr-1">
                        한국 날씨
                      </span>
                      <button
                        type="button"
                        onClick={onEnableLiveWeather}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          weatherAutoSync
                            ? 'border-[#8ad17f] bg-[#8ad17f] text-[#142412]'
                            : 'border-white/15 bg-black/30 text-[#d8cbb8] hover:border-[#8ad17f]/60'
                        }`}
                      >
                        🇰🇷 실시간
                      </button>
                      {(Object.keys(WEATHER_META) as WeatherKind[]).map((wid) => {
                        const w = WEATHER_META[wid];
                        const manualSelected = !weatherAutoSync && weather === wid;
                        const liveHighlight = weatherAutoSync && weather === wid;
                        return (
                          <button
                            key={wid}
                            type="button"
                            onClick={() => onSelectWeather(wid)}
                            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              manualSelected
                                ? 'border-[#e5b869] bg-[#e5b869]/22 text-white'
                                : liveHighlight
                                  ? 'border-[#8ad17f]/55 bg-[#8ad17f]/12 text-[#e6ffe4]'
                                  : 'border-white/10 bg-black/25 text-[#d8cbb8] hover:border-white/25'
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
              )}

              {/* Subtle 1-line guidance footer */}
              <div className="mt-2 border-t border-white/8 pt-1.5 text-[11px] text-[#c7b9a4] truncate">
                {focusMessage ?? TOOLS[equippedTool].hintKo}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
