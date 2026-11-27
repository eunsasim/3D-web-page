/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CraftMinigameModal, ModalExperienceId } from './components/CraftMinigameModal';
import { DialogueBox } from './components/DialogueBox';
import { GamePanels, GamePanelTab } from './components/GamePanels';
import { CatchBannerData, GyubangOverlay } from './components/GyubangOverlay';
import { GyubangWebsite } from './components/GyubangWebsite';
import {
  CRAFT_RECIPES,
  INVENTORY_CAPACITY,
  ITEM_CATALOG,
  ShopListing,
  ToolId,
  VILLAGER_QUESTS,
  VillagerQuest,
} from './game/gameData';
import {
  createInitialGardenPlots,
  GARDEN_PLOT_COUNT,
  GardenPlotState,
} from './game/gardenData';
import {
  fetchKoreaLiveWeather,
  getKoreaClockInfo,
  KoreaClockInfo,
  KoreaWeatherInfo,
} from './game/koreaEnvironment';
import { GyubangAudioEngine } from './scene/audio';
import { DialogueTopic, GyubangSceneManager } from './scene/GyubangSceneManager';
import {
  buildFlowerDialogue,
  buildJangYeongsilDialogue,
  buildSejongDialogue,
  buildSoheonDialogue,
  buildTeaDialogue,
  CameraViewId,
  CraftFocus,
  DialogueNode,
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
} from './scene/types';

const STORAGE_KEY = 'gyubang_animal_crossing_save_v1';

interface SavedState {
  bells: number;
  stamps: number;
  inventory: Record<string, number>;
  caughtIds: string[];
  donatedIds: string[];
  completedQuestIds: string[];
  waterCount: number;
  hasGoldNet: boolean;
  hasGoldRod: boolean;
  gardenPlots?: GardenPlotState[];
}

const DEFAULT_INVENTORY: Record<string, number> = {
  silk_spool: 2,
  indigo_leaf: 1,
  hanji_scroll: 2,
  palace_pear: 1,
};

function loadInitialSave(): SavedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedState>;
      if (parsed && typeof parsed.bells === 'number' && parsed.inventory) {
        return {
          bells: parsed.bells,
          stamps: typeof parsed.stamps === 'number' ? parsed.stamps : 1,
          inventory: parsed.inventory,
          caughtIds: Array.isArray(parsed.caughtIds) ? parsed.caughtIds : Object.keys(parsed.inventory),
          donatedIds: Array.isArray(parsed.donatedIds) ? parsed.donatedIds : [],
          completedQuestIds: Array.isArray(parsed.completedQuestIds) ? parsed.completedQuestIds : [],
          waterCount: typeof parsed.waterCount === 'number' ? parsed.waterCount : 0,
          hasGoldNet: Boolean(parsed.hasGoldNet),
          hasGoldRod: Boolean(parsed.hasGoldRod),
          gardenPlots:
            Array.isArray(parsed.gardenPlots) && parsed.gardenPlots.length === GARDEN_PLOT_COUNT
              ? parsed.gardenPlots
              : createInitialGardenPlots(),
        };
      }
    }
  } catch {
    // Ignore storage read issues
  }
  return {
    bells: 1200,
    stamps: 1,
    inventory: { ...DEFAULT_INVENTORY },
    caughtIds: Object.keys(DEFAULT_INVENTORY),
    donatedIds: [],
    completedQuestIds: [],
    waterCount: 0,
    hasGoldNet: false,
    hasGoldRod: false,
    gardenPlots: createInitialGardenPlots(),
  };
}

const SOURCE_LABELS: Record<'bug' | 'fish' | 'pickup' | 'tree' | 'water' | 'craft', string> = {
  bug: '곤충 채집 성공!',
  fish: '낚시 대성공!',
  pickup: '정원 수확!',
  tree: '나무 수확!',
  water: '화단 돌봄 선물!',
  craft: '규방 DIY 완성!',
};

function getQuestItemMatch(
  quest: VillagerQuest,
  inventory: Record<string, number>,
): string | null {
  if (quest.type === 'water_count') return null;
  if (quest.id === 'q_soheon_butterfly') {
    for (const bugId of ['swallowtail', 'emerald_butterfly', 'gold_dragonfly']) {
      if ((inventory[bugId] ?? 0) > 0) return bugId;
    }
    return null;
  }
  if (quest.id === 'q_sejong_fish') {
    for (const fishId of ['pond_crucian', 'sweetfish', 'royal_koi', 'golden_carp']) {
      if ((inventory[fishId] ?? 0) > 0) return fishId;
    }
    return null;
  }
  if (quest.requiredItemId && (inventory[quest.requiredItemId] ?? 0) >= quest.requiredCount) {
    return quest.requiredItemId;
  }
  return null;
}

export default function App() {
  const initialSave = useMemo(() => loadInitialSave(), []);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<GyubangSceneManager | null>(null);
  const audioRef = useRef<GyubangAudioEngine | null>(null);
  const feedbackTimerRef = useRef<number>(0);
  const bannerTimerRef = useRef<number>(0);

  // Scene Visual State (Synchronized with live Korea Time & Weather by default)
  const [koreaClock, setKoreaClock] = useState<KoreaClockInfo>(() => getKoreaClockInfo());
  const [timeAutoSync, setTimeAutoSync] = useState<boolean>(true);
  const [weatherAutoSync, setWeatherAutoSync] = useState<boolean>(true);
  const [liveWeather, setLiveWeather] = useState<KoreaWeatherInfo | null>(null);
  const [mode, setMode] = useState<PrincessMode>('walk');
  const [craftFocus, setCraftFocus] = useState<CraftFocus>('wheel');
  const [activity, setActivity] = useState<GyubangActivity>('embroidery');
  const [hanbokPalette, setHanbokPalette] = useState<HanbokPaletteId>('royal_sunflower');
  const [dyeColor, setDyeColor] = useState<DyeColorId>('jjok');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDayId>(() => getKoreaClockInfo().timeOfDay);
  const [weather, setWeather] = useState<WeatherKind>('clear');
  const [cameraView, setCameraView] = useState<CameraViewId>('overview');
  const [pedalSpeed, setPedalSpeed] = useState<number>(1.0);
  const [isPedaling, setIsPedaling] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [autoStroll, setAutoStroll] = useState<boolean>(false);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [focusMessage, setFocusMessage] = useState<string | null>(null);
  const [proximityTarget, setProximityTarget] = useState<InteractTargetId | null>(null);
  const [proximityDetail, setProximityDetail] = useState<string | null>(null);
  const [activeDialogue, setActiveDialogue] = useState<DialogueTopic | null>(null);
  const [contextLost, setContextLost] = useState<boolean>(false);

  // Animal Crossing Game State
  const [bells, setBells] = useState<number>(initialSave.bells);
  const [stamps, setStamps] = useState<number>(initialSave.stamps);
  const [inventory, setInventory] = useState<Record<string, number>>(initialSave.inventory);
  const [caughtIds, setCaughtIds] = useState<Set<string>>(() => new Set(initialSave.caughtIds));
  const [donatedIds, setDonatedIds] = useState<Set<string>>(() => new Set(initialSave.donatedIds));
  const [completedQuestIds, setCompletedQuestIds] = useState<Set<string>>(
    () => new Set(initialSave.completedQuestIds),
  );
  const [waterCount, setWaterCount] = useState<number>(initialSave.waterCount);
  const [hasGoldNet, setHasGoldNet] = useState<boolean>(initialSave.hasGoldNet);
  const [hasGoldRod, setHasGoldRod] = useState<boolean>(initialSave.hasGoldRod);
  const [equippedTool, setEquippedTool] = useState<ToolId>('net');
  const [fishingPhase, setFishingPhase] = useState<'idle' | 'waiting' | 'biting'>('idle');
  const [isSitting, setIsSitting] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [catchBanner, setCatchBanner] = useState<CatchBannerData | null>(null);
  const [activePanel, setActivePanel] = useState<GamePanelTab | null>(null);
  const [activeCraftGame, setActiveCraftGame] = useState<ModalExperienceId | null>(null);
  const [gardenPlots, setGardenPlots] = useState<GardenPlotState[]>(
    () => initialSave.gardenPlots ?? createInitialGardenPlots(),
  );

  // Persist save automatically
  useEffect(() => {
    try {
      const payload: SavedState = {
        bells,
        stamps,
        inventory,
        caughtIds: Array.from(caughtIds),
        donatedIds: Array.from(donatedIds),
        completedQuestIds: Array.from(completedQuestIds),
        waterCount,
        hasGoldNet,
        hasGoldRod,
        gardenPlots,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [
    bells,
    stamps,
    inventory,
    caughtIds,
    donatedIds,
    completedQuestIds,
    waterCount,
    hasGoldNet,
    hasGoldRod,
    gardenPlots,
  ]);

  const showFeedback = useCallback((msg: string) => {
    setActionFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setActionFeedback(null);
    }, 3200);
  }, []);

  const showCatchToast = useCallback(
    (itemId: string, source: 'bug' | 'fish' | 'pickup' | 'tree' | 'water' | 'craft', isNew: boolean) => {
      setCatchBanner({
        itemId,
        sourceLabel: SOURCE_LABELS[source],
        isNew,
      });
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = window.setTimeout(() => {
        setCatchBanner(null);
      }, 3400);
    },
    [],
  );

  const addItemToInventory = useCallback(
    (itemId: string, qty = 1): { added: boolean; isNew: boolean } => {
      let added = false;
      let isNew = false;

      setInventory((prev) => {
        const currentQty = prev[itemId] ?? 0;
        const usedSlots = Object.values(prev).filter((v) => v > 0).length;
        if (currentQty === 0 && usedSlots >= INVENTORY_CAPACITY) {
          return prev;
        }
        added = true;
        return { ...prev, [itemId]: currentQty + qty };
      });

      setCaughtIds((prev) => {
        if (!prev.has(itemId)) {
          isNew = true;
          const next = new Set(prev);
          next.add(itemId);
          return next;
        }
        return prev;
      });

      return { added, isNew };
    },
    [],
  );

  // Sync tool upgrades & backyard garden plots to 3D manager
  useEffect(() => {
    sceneRef.current?.setToolUpgrades(hasGoldNet, hasGoldRod);
  }, [hasGoldNet, hasGoldRod]);

  useEffect(() => {
    sceneRef.current?.syncGardenPlots(gardenPlots);
  }, [gardenPlots]);

  // Real-time Korea Standard Time (Asia/Seoul) clock ticker (every 15s)
  useEffect(() => {
    const syncClock = () => {
      const clock = getKoreaClockInfo();
      setKoreaClock(clock);
      if (timeAutoSync) {
        setTimeOfDay(clock.timeOfDay);
        sceneRef.current?.setTimeOfDay(clock.timeOfDay);
      }
    };
    syncClock();
    const id = window.setInterval(syncClock, 15_000);
    return () => window.clearInterval(id);
  }, [timeAutoSync]);

  // Real-time Korea (Seoul) weather sync on mount + every 10 minutes
  useEffect(() => {
    let cancelled = false;
    const syncWeather = async () => {
      const info = await fetchKoreaLiveWeather();
      if (cancelled) return;
      setLiveWeather(info);
      if (weatherAutoSync) {
        setWeather(info.kind);
        sceneRef.current?.setWeather(info.kind, info.windFactor);
      }
    };
    void syncWeather();
    const id = window.setInterval(() => {
      void syncWeather();
    }, 600_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [weatherAutoSync]);

  // Ensure scene always reflects current timeOfDay & weather once mounted
  useEffect(() => {
    sceneRef.current?.setTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  useEffect(() => {
    const dynamicWind =
      weatherAutoSync && liveWeather && liveWeather.kind === weather
        ? liveWeather.windFactor
        : undefined;
    sceneRef.current?.setWeather(weather, dynamicWind);
  }, [weather, weatherAutoSync, liveWeather]);

  // Sync website embedded vs fullscreen 3D mode & body scroll
  useEffect(() => {
    sceneRef.current?.setWebsiteEmbeddedMode(!isFullscreen);
    document.body.style.overflow = isFullscreen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  // Mount Three.js Scene Manager
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const audio = new GyubangAudioEngine();
    audioRef.current = audio;

    const manager = new GyubangSceneManager(mount, {
      onSelectActivity: (act) => {
        setActivity(act);
        setCraftFocus(act);
        setMode('craft');
        setCameraView('overview');
        setFocusMessage(null);
        setActiveCraftGame(act);
        const order: Record<GyubangActivity, number> = {
          embroidery: 0,
          dyeing: 1,
          minhwa: 2,
          hangul: 3,
          jogakbo: 4,
        };
        audio.playActivityMotif(order[act]);
      },
      onSelectFocus: (focus) => {
        if (focus === 'princess') {
          setCameraView('princess');
          setFocusMessage(
            '세종대왕과 소헌왕후의 아기 공주 호랑이 — 어마마마·아바마마보다 작은 몸집으로 정원을 누비며 채집과 공부를 즐깁니다.',
          );
          audio.playPluck(4, 0.12);
        } else {
          setMode('craft');
          setCraftFocus('wheel');
          setCameraView('wheel');
          setActiveCraftGame('wheel');
          setFocusMessage(
            '전통 페달 물레 바퀴 — 발판 타이밍에 맞춰 명주실타래를 직접 뽑아보세요!',
          );
          audio.playPluck(3, 0.12);
        }
      },
      onModeChange: (nextMode) => {
        setMode(nextMode);
        setFocusMessage(null);
      },
      onCraftFocusChange: (nextFocus) => {
        setCraftFocus(nextFocus);
      },
      onProximityChange: (target, detail) => {
        setProximityTarget(target);
        setProximityDetail(detail ?? null);
      },
      onOpenDialogue: (topic) => {
        setActiveDialogue(topic);
        audio.playPluck(topic === 'sejong' ? 1 : 5, 0.11);
      },
      onOpenBackyardGarden: () => {
        setActiveCraftGame('garden');
        audio.playPluck(4, 0.12);
      },
      onAutoStrollChange: (active) => {
        setAutoStroll(active);
      },
      onContextLostChange: (lost) => {
        setContextLost(lost);
      },
      onCollectItem: (itemId, source) => {
        setInventory((prev) => {
          const cur = prev[itemId] ?? 0;
          const used = Object.values(prev).filter((v) => v > 0).length;
          if (cur === 0 && used >= INVENTORY_CAPACITY) {
            showFeedback('주머니(16칸)가 가득 찼어요! 만물상에 팔거나 도감에 기증해 비워보세요.');
            return prev;
          }
          setCaughtIds((prevCaught) => {
            const isFirst = !prevCaught.has(itemId);
            showCatchToast(itemId, source, isFirst);
            if (isFirst) {
              const nextCaught = new Set(prevCaught);
              nextCaught.add(itemId);
              return nextCaught;
            }
            return prevCaught;
          });
          return { ...prev, [itemId]: cur + 1 };
        });
      },
      onFishingStateChange: (phase) => {
        setFishingPhase(phase);
      },
      onActionFeedback: (message) => {
        showFeedback(message);
      },
      onEquippedToolChange: (tool) => {
        setEquippedTool(tool);
      },
      onWateredGarden: () => {
        setWaterCount((c) => c + 1);
      },
      onSoundEffect: (sfx) => {
        if (sfx === 'net') audio.playNetSwing();
        else if (sfx === 'splash') audio.playSplash();
        else if (sfx === 'bite') audio.playBiteAlert();
        else if (sfx === 'catch') audio.playCatchFanfare();
        else if (sfx === 'water') audio.playWaterPour();
      },
      onSitStateChange: (sitting) => {
        setIsSitting(sitting);
      },
      onRunStateChange: (running) => {
        setIsRunning(running);
      },
    });
    manager.setToolUpgrades(initialSave.hasGoldNet, initialSave.hasGoldRod);
    manager.syncGardenPlots(initialSave.gardenPlots ?? createInitialGardenPlots());
    sceneRef.current = manager;

    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
      manager.dispose();
      audio.dispose();
      sceneRef.current = null;
      audioRef.current = null;
    };
  }, [initialSave.hasGoldNet, initialSave.hasGoldRod, showCatchToast, showFeedback]);

  // Pause movement/controls while modal/dialogue is open
  useEffect(() => {
    const blocked = activeDialogue !== null || activePanel !== null || activeCraftGame !== null;
    sceneRef.current?.setDialogueOpen(blocked);
  }, [activeDialogue, activePanel, activeCraftGame]);

  // Global Game Hotkeys (1-4 Tools, B Bag, Q Quests, N Encyclopedia, P Shop, H HUD, Esc)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (activeDialogue || activeCraftGame) return;

      if (e.code === 'Escape' && activePanel) {
        setActivePanel(null);
        return;
      }

      if (e.key === '1') {
        sceneRef.current?.setEquippedTool('hand');
      } else if (e.key === '2') {
        sceneRef.current?.setEquippedTool('net');
      } else if (e.key === '3') {
        sceneRef.current?.setEquippedTool('rod');
      } else if (e.key === '4') {
        sceneRef.current?.setEquippedTool('wateringCan');
      } else if (e.key === 'b' || e.key === 'B') {
        setActivePanel((p) => (p === 'bag' ? null : 'bag'));
      } else if (e.key === 'q' || e.key === 'Q') {
        setActivePanel((p) => (p === 'quests' ? null : 'quests'));
      } else if (e.key === 'n' || e.key === 'N') {
        setActivePanel((p) => (p === 'encyclopedia' ? null : 'encyclopedia'));
      } else if (e.key === 'p' || e.key === 'P') {
        setActivePanel((p) => (p === 'shop' ? null : 'shop'));
      } else if (e.key === 'h' || e.key === 'H') {
        setHudCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDialogue, activeCraftGame, activePanel]);

  // Handlers
  const handleSwitchMode = useCallback((nextMode: PrincessMode) => {
    setFocusMessage(null);
    if (nextMode === 'walk') {
      sceneRef.current?.enterWalkMode(true);
      audioRef.current?.playPluck(4, 0.09);
    } else if (nextMode === 'tea') {
      setCameraView('tea');
      sceneRef.current?.enterTeaMode(true);
      audioRef.current?.playPluck(5, 0.09);
    } else {
      setCraftFocus('wheel');
      sceneRef.current?.enterCraftMode();
      audioRef.current?.playPluck(2, 0.09);
    }
  }, []);

  const handleToggleAutoStroll = useCallback(() => {
    setFocusMessage(null);
    sceneRef.current?.toggleAutoStroll();
  }, []);

  const handleSitForTea = useCallback(() => {
    setFocusMessage(null);
    setCameraView('tea');
    sceneRef.current?.enterTeaMode(true);
    audioRef.current?.playPluck(5, 0.09);
  }, []);

  const handleVisitParent = useCallback((parent: 'sejong' | 'soheon' | 'jangyeongsil') => {
    setFocusMessage(null);
    setActivePanel(null);
    sceneRef.current?.goVisitParent(parent);
    audioRef.current?.playPluck(parent === 'sejong' ? 0 : parent === 'soheon' ? 4 : 2, 0.09);
  }, []);

  const handleTriggerProximity = useCallback(() => {
    if (!proximityTarget) return;
    sceneRef.current?.interactWithTarget(proximityTarget);
  }, [proximityTarget]);

  const handleMoveInput = useCallback((x: number, z: number) => {
    sceneRef.current?.setMoveInput(x, z);
  }, []);

  const handleSelectWheel = useCallback(() => {
    setCraftFocus('wheel');
    setFocusMessage(null);
    setCameraView('wheel');
    sceneRef.current?.enterCraftMode();
    sceneRef.current?.setCameraView('wheel');
    setActiveCraftGame('wheel');
    audioRef.current?.playPluck(3, 0.1);
  }, []);

  const handleSelectActivity = useCallback((act: GyubangActivity) => {
    setActivity(act);
    setCraftFocus(act);
    setFocusMessage(null);
    sceneRef.current?.enterCraftMode(act);
    setActiveCraftGame(act);
    const order: Record<GyubangActivity, number> = {
      embroidery: 0,
      dyeing: 1,
      minhwa: 2,
      hangul: 3,
      jogakbo: 4,
    };
    audioRef.current?.playActivityMotif(order[act]);
  }, []);

  const handleOpenCraftMinigame = useCallback((craft: ModalExperienceId) => {
    if (craft === 'garden') {
      setActiveCraftGame('garden');
      sceneRef.current?.setCameraView('backyard');
      setCameraView('backyard');
      return;
    }
    setCraftFocus(craft);
    if (craft === 'wheel') {
      sceneRef.current?.enterCraftMode();
      sceneRef.current?.setCameraView('wheel');
    } else {
      setActivity(craft);
      sceneRef.current?.enterCraftMode(craft);
    }
    setActiveCraftGame(craft);
  }, []);

  const handleVisitBackyardGarden = useCallback(() => {
    setFocusMessage(null);
    setActivePanel(null);
    setCameraView('backyard');
    sceneRef.current?.goVisitBackyardGarden(true);
    audioRef.current?.playPluck(4, 0.1);
    if (!isFullscreen) {
      document.getElementById('courtyard')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isFullscreen]);

  const handleFocus3DCraftZone = useCallback(
    (craft: Exclude<ModalExperienceId, 'garden'>) => {
      setFocusMessage(null);
      setCraftFocus(craft);
      if (craft === 'wheel') {
        setCameraView('wheel');
        sceneRef.current?.enterCraftMode();
        sceneRef.current?.setCameraView('wheel');
      } else {
        setActivity(craft);
        sceneRef.current?.enterCraftMode(craft);
      }
      audioRef.current?.playPluck(3, 0.1);
      if (!isFullscreen) {
        document.getElementById('courtyard')?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [isFullscreen],
  );

  const handleVisitCharacterAndScroll = useCallback(
    (target: 'sejong' | 'soheon' | 'jangyeongsil') => {
      handleVisitParent(target);
      if (!isFullscreen) {
        document.getElementById('courtyard')?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [handleVisitParent, isFullscreen],
  );

  const handleOpenDialogueDirect = useCallback(
    (target: 'sejong' | 'soheon' | 'jangyeongsil') => {
      setActiveDialogue(target);
      audioRef.current?.playPluck(target === 'sejong' ? 1 : target === 'soheon' ? 5 : 2, 0.11);
    },
    [],
  );

  const handleZoomStage = useCallback((scaleFactor: number) => {
    sceneRef.current?.zoomBy(scaleFactor);
  }, []);

  const handleCraftComplete = useCallback(
    (craftId: ModalExperienceId, usedIngredients: boolean) => {
      audioRef.current?.playCatchFanfare();
      sceneRef.current?.triggerCelebration();

      if (craftId === 'garden') {
        setBells((b) => b + 250);
        setStamps((s) => s + 2);
        setWaterCount((c) => c + 1);
        sceneRef.current?.setCameraView('backyard');
        setCameraView('backyard');
        showFeedback('뒷마당 꽃밭 6송이 만개! 3D 정원에도 꿀벌과 나비가 날아다녀요! (+250냥 · 도장 +2)');
        return;
      }

      const recipe = CRAFT_RECIPES[craftId];

      if (!usedIngredients) {
        showFeedback(`'${recipe.titleKo}' 연습 완료! 재료를 모아서 제작하면 작품을 얻어요.`);
        return;
      }

      setInventory((prev) => {
        const next = { ...prev };
        for (const req of recipe.ingredients) {
          const cur = next[req.itemId] ?? 0;
          const left = Math.max(0, cur - req.count);
          if (left === 0) delete next[req.itemId];
          else next[req.itemId] = left;
        }
        next[recipe.outputItemId] = (next[recipe.outputItemId] ?? 0) + 1;
        return next;
      });
      setStamps((s) => s + recipe.stampReward);

      let isNew = false;
      setCaughtIds((prev) => {
        if (!prev.has(recipe.outputItemId)) {
          isNew = true;
          const next = new Set(prev);
          next.add(recipe.outputItemId);
          return next;
        }
        return prev;
      });
      showCatchToast(recipe.outputItemId, 'craft', isNew);
    },
    [showCatchToast, showFeedback],
  );

  const handleSellItem = useCallback(
    (itemId: string, amount: number) => {
      const meta = ITEM_CATALOG[itemId];
      if (!meta) return;
      const owned = inventory[itemId] ?? 0;
      const sellCount = Math.min(owned, amount);
      if (sellCount <= 0) return;

      const earned = meta.sellPrice * sellCount;
      setInventory((prev) => {
        const next = { ...prev };
        const left = (next[itemId] ?? 0) - sellCount;
        if (left <= 0) delete next[itemId];
        else next[itemId] = left;
        return next;
      });
      setBells((b) => b + earned);
      audioRef.current?.playCoinChime();
      showFeedback(`${meta.nameKo} ${sellCount}개를 팔아 ${earned.toLocaleString()}냥을 받았어요!`);
    },
    [inventory, showFeedback],
  );

  const handleUseItem = useCallback(
    (itemId: string) => {
      const meta = ITEM_CATALOG[itemId];
      if (!meta || (inventory[itemId] ?? 0) <= 0) return;
      setInventory((prev) => {
        const next = { ...prev };
        const left = (next[itemId] ?? 0) - 1;
        if (left <= 0) delete next[itemId];
        else next[itemId] = left;
        return next;
      });
      setStamps((s) => s + 1);
      audioRef.current?.playCatchFanfare();
      sceneRef.current?.triggerCelebration();
      showFeedback(`${meta.nameKo}을(를) 맛있게 먹어 힘이 불끈! 왕실 도장 +1개`);
    },
    [inventory, showFeedback],
  );

  const handleDonateItem = useCallback(
    (itemId: string) => {
      const meta = ITEM_CATALOG[itemId];
      if (!meta || donatedIds.has(itemId) || (inventory[itemId] ?? 0) <= 0) return;

      setInventory((prev) => {
        const next = { ...prev };
        const left = (next[itemId] ?? 0) - 1;
        if (left <= 0) delete next[itemId];
        else next[itemId] = left;
        return next;
      });
      setDonatedIds((prev) => {
        const next = new Set(prev);
        next.add(itemId);
        return next;
      });
      setStamps((s) => s + 3);
      setBells((b) => b + 120);
      audioRef.current?.playCatchFanfare();
      showFeedback(`'${meta.nameKo}' 도감 기증 완료! 도장 +3개 & 격려금 120냥`);
    },
    [donatedIds, inventory, showFeedback],
  );

  const handleBuyListing = useCallback(
    (listing: ShopListing) => {
      if (bells < listing.price) return;
      if (listing.kind === 'upgrade_net' && hasGoldNet) return;
      if (listing.kind === 'upgrade_rod' && hasGoldRod) return;

      setBells((b) => b - listing.price);
      audioRef.current?.playCoinChime();

      if (listing.kind === 'upgrade_net') {
        setHasGoldNet(true);
        sceneRef.current?.setEquippedTool('net');
        showFeedback('명품 금테 잠자리채 구매 완료! 채집 범위가 넓어졌어요.');
      } else if (listing.kind === 'upgrade_rod') {
        setHasGoldRod(true);
        sceneRef.current?.setEquippedTool('rod');
        showFeedback('황금 대나무 낚싯대 구매 완료! 물고기가 빨리 입질해요.');
      } else if (listing.kind === 'bundle_craft') {
        addItemToInventory('silk_spool', 2);
        addItemToInventory('indigo_leaf', 2);
        addItemToInventory('hanji_scroll', 2);
        addItemToInventory('safflower', 2);
        showFeedback('규방 종합 재료 꾸러미(명주실·쪽빛·한지·홍화 각 2개)를 주머니에 담았어요!');
      } else if (listing.kind === 'tea_treat') {
        setStamps((s) => s + 2);
        showFeedback('향기로운 국화차 & 다식을 즐겨 왕실 배움 도장 2개를 받았어요!');
      }
    },
    [addItemToInventory, bells, hasGoldNet, hasGoldRod, showFeedback],
  );

  const handleClaimWaterQuest = useCallback(
    (quest: VillagerQuest) => {
      if (completedQuestIds.has(quest.id) || waterCount < quest.requiredCount) return;
      setCompletedQuestIds((prev) => {
        const next = new Set(prev);
        next.add(quest.id);
        return next;
      });
      setBells((b) => b + quest.rewardBells);
      setStamps((s) => s + quest.rewardStamps);
      audioRef.current?.playCatchFanfare();
      showFeedback(
        `부탁 '${quest.titleKo}' 완료! ${quest.rewardBells}냥 · 도장 ${quest.rewardStamps}개 획득!`,
      );
    },
    [completedQuestIds, showFeedback, waterCount],
  );

  const handleSelectHanbok = useCallback((palette: HanbokPaletteId) => {
    setHanbokPalette(palette);
    sceneRef.current?.setHanbokPalette(palette);
    audioRef.current?.playPluck(5, 0.1);
  }, []);

  const handleSelectDye = useCallback((dye: DyeColorId) => {
    setDyeColor(dye);
    sceneRef.current?.setDyeColor(dye);
    audioRef.current?.playPluck(2, 0.1);
  }, []);

  const handleSelectTime = useCallback(
    (time: TimeOfDayId) => {
      setTimeAutoSync(false);
      setTimeOfDay(time);
      sceneRef.current?.setTimeOfDay(time);
      audioRef.current?.playPluck(6, 0.09);
      showFeedback(`정원 시간대를 '${TIME_PRESETS[time].nameKo}' 풍경으로 미리보기 중입니다.`);
    },
    [showFeedback],
  );

  const handleEnableLiveTime = useCallback(() => {
    setTimeAutoSync(true);
    const clock = getKoreaClockInfo();
    setKoreaClock(clock);
    setTimeOfDay(clock.timeOfDay);
    sceneRef.current?.setTimeOfDay(clock.timeOfDay);
    audioRef.current?.playPluck(6, 0.09);
    showFeedback(
      `실제 한국 시간(${clock.formattedTimeKo} · ${clock.periodLabelKo})과 궁궐 정원을 동기화했어요!`,
    );
  }, [showFeedback]);

  const handleSelectWeather = useCallback(
    (nextWeather: WeatherKind) => {
      setWeatherAutoSync(false);
      setWeather(nextWeather);
      sceneRef.current?.setWeather(nextWeather);
      audioRef.current?.playPluck(4, 0.09);
      showFeedback(`정원 날씨를 '${WEATHER_META[nextWeather].nameKo}' 상태로 미리보기 중입니다.`);
    },
    [showFeedback],
  );

  const handleEnableLiveWeather = useCallback(async () => {
    setWeatherAutoSync(true);
    if (liveWeather) {
      setWeather(liveWeather.kind);
      sceneRef.current?.setWeather(liveWeather.kind, liveWeather.windFactor);
    }
    const fresh = await fetchKoreaLiveWeather();
    setLiveWeather(fresh);
    setWeather(fresh.kind);
    sceneRef.current?.setWeather(fresh.kind, fresh.windFactor);
    audioRef.current?.playPluck(4, 0.09);
    showFeedback(
      `실시간 한국(${fresh.cityKo}) 날씨 '${fresh.labelKo}'${
        fresh.tempC !== null ? ` (${fresh.tempC}°C)` : ''
      } 상태로 동기화했어요!`,
    );
  }, [liveWeather, showFeedback]);

  const handleSelectCamera = useCallback((view: CameraViewId) => {
    setCameraView(view);
    setFocusMessage(null);
    sceneRef.current?.setCameraView(view);
  }, []);

  const handleChangePedalSpeed = useCallback((speed: number) => {
    setPedalSpeed(speed);
    sceneRef.current?.setPedalSpeed(speed);
  }, []);

  const handleTogglePedaling = useCallback(() => {
    setIsPedaling((prev) => {
      const next = !prev;
      sceneRef.current?.setIsPedaling(next);
      return next;
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    const enabled = audioRef.current?.toggleAmbient() ?? false;
    setSoundEnabled(enabled);
  }, []);

  const handleToggleVoice = useCallback(() => {
    const enabled = audioRef.current?.toggleVoice() ?? true;
    setVoiceEnabled(enabled);
  }, []);

  const handleToggleHud = useCallback(() => {
    setHudCollapsed((prev) => !prev);
  }, []);

  const handleDialogueChirp = useCallback(
    (speaker: 'sejong' | 'soheon' | 'princess' | 'jangyeongsil') => {
      audioRef.current?.playVoiceChirp(speaker);
    },
    [],
  );

  const handleDialogueRewardTag = useCallback(
    (tag: string) => {
      if (tag === 'sejong_lesson' || tag === 'soheon_lesson' || tag === 'jang_science') {
        setStamps((s) => s + 1);
        setBells((b) => b + 150);
        audioRef.current?.playCoinChime();
        if (tag === 'jang_science') {
          sceneRef.current?.triggerCelebration();
          showFeedback('장영실 호랑이 과학 퀴즈 정답! 엽전 150냥과 왕실 도장 1개를 받았어요!');
        } else {
          showFeedback('수업을 마쳐 칭찬 엽전 150냥과 왕실 도장 1개를 받았어요!');
        }
      } else if (tag === 'flower_view') {
        setStamps((s) => s + 1);
        audioRef.current?.playPluck(5, 0.12);
      } else if (tag.startsWith('quest_turnin:')) {
        const qId = tag.replace('quest_turnin:', '');
        const quest = VILLAGER_QUESTS.find((q) => q.id === qId);
        if (!quest || completedQuestIds.has(qId)) return;
        if (quest.type === 'deliver') {
          const matchItem = getQuestItemMatch(quest, inventory);
          if (matchItem) {
            setInventory((prev) => {
              const next = { ...prev };
              const left = (next[matchItem] ?? 0) - quest.requiredCount;
              if (left <= 0) delete next[matchItem];
              else next[matchItem] = left;
              return next;
            });
          }
        }
        setCompletedQuestIds((prev) => {
          const next = new Set(prev);
          next.add(qId);
          return next;
        });
        setBells((b) => b + quest.rewardBells);
        setStamps((s) => s + quest.rewardStamps);
        audioRef.current?.playCatchFanfare();
        sceneRef.current?.triggerCelebration();
        showFeedback(
          `'${quest.titleKo}' 전달 완료! +${quest.rewardBells}냥 · 도장 +${quest.rewardStamps}개`,
        );
      } else if (tag.startsWith('gift_item:')) {
        const itemId = tag.replace('gift_item:', '');
        const meta = ITEM_CATALOG[itemId];
        if (!meta || (inventory[itemId] ?? 0) <= 0) return;
        setInventory((prev) => {
          const next = { ...prev };
          const left = (next[itemId] ?? 0) - 1;
          if (left <= 0) delete next[itemId];
          else next[itemId] = left;
          return next;
        });
        setBells((b) => b + 200);
        setStamps((s) => s + 2);
        audioRef.current?.playCoinChime();
        sceneRef.current?.triggerCelebration();
        showFeedback(`${meta.nameKo} 선물을 기쁘게 받으셨어요! 답례 +200냥 · 도장 +2개`);
      }
    },
    [completedQuestIds, inventory, showFeedback],
  );

  // Build Animal Crossing dialogues dynamically with Quest Turn-In & Gift choices!
  const dialogueNodes = useMemo(() => {
    if (!activeDialogue) return null;

    if (activeDialogue === 'sejong' || activeDialogue === 'soheon' || activeDialogue === 'jangyeongsil') {
      const base: Record<string, DialogueNode> =
        activeDialogue === 'sejong'
          ? buildSejongDialogue(activity, donatedIds.size + completedQuestIds.size)
          : activeDialogue === 'soheon'
            ? buildSoheonDialogue(
                HANBOK_PALETTES[hanbokPalette].nameKo,
                DYE_COLORS[dyeColor].nameKo,
              )
            : buildJangYeongsilDialogue(donatedIds.size + completedQuestIds.size);

      const extraChoices = [...(base.root.choices ?? [])];
      const cloned: Record<string, DialogueNode> = { ...base };

      // Check deliverable quests for this NPC
      for (const q of VILLAGER_QUESTS) {
        if (q.giver !== activeDialogue || completedQuestIds.has(q.id)) continue;
        const ready =
          q.type === 'water_count'
            ? waterCount >= q.requiredCount
            : getQuestItemMatch(q, inventory) !== null;
        if (ready) {
          const rewardNodeId = `quest_done_${q.id}`;
          extraChoices.unshift({
            label: `[부탁 완료] ${q.titleKo} 전해드리기`,
            nextNodeId: rewardNodeId,
            rewardTag: `quest_turnin:${q.id}`,
          });
          cloned[rewardNodeId] = {
            id: rewardNodeId,
            speakerName: base.root.speakerName,
            speakerRole: '부탁 완료!',
            speakerAccent: base.root.speakerAccent,
            lines: [
              activeDialogue === 'jangyeongsil'
                ? `오호! '${q.titleKo}' 부탁을 벌써 도와주셨군요! 호순 공주마마의 관찰 기록이 연구에 큰 힘이 되옵니다!`
                : `어허, '${q.titleKo}' 부탁을 벌써 척척 해내었구나! 우리 공주 호랑이가 정말 기특하고 야무지다!`,
              `수고한 상으로 엽전 ${q.rewardBells}냥과 왕실 도장 ${q.rewardStamps}개를 내리겠노라!`,
            ],
            choices: [{ label: '감사하옵니다!', nextNodeId: null }],
          };
        }
      }

      // Giftable fruit/craft item in bag
      const giftCandidateId =
        [
          'palace_pear',
          'sweet_persimmon',
          'crafted_jogakbo',
          'crafted_minhwa',
          'crafted_embroidery',
        ].find((id) => (inventory[id] ?? 0) > 0) ?? null;
      if (giftCandidateId) {
        const gMeta = ITEM_CATALOG[giftCandidateId];
        extraChoices.splice(extraChoices.length - 1, 0, {
          label: `${gMeta.icon} ${gMeta.nameKo} 선물 드리기`,
          nextNodeId: 'gift_thanks',
          rewardTag: `gift_item:${giftCandidateId}`,
        });
        cloned.gift_thanks = {
          id: 'gift_thanks',
          speakerName: base.root.speakerName,
          speakerRole: '따뜻한 선물',
          speakerAccent: base.root.speakerAccent,
          lines: [
            activeDialogue === 'jangyeongsil'
              ? `어이쿠! 공주마마께서 직접 준비하신 ${gMeta.nameKo} 선물이군요! 정성이 참 대단하옵니다!`
              : `어머나, 공주마마가 직접 준비한 ${gMeta.nameKo} 선물이구나! 향기도 빛깔도 참 고와라!`,
            '감사한 마음을 담아 답례로 200냥과 도장 2개를 올려 드립니다!',
          ],
          choices: [{ label: '기뻐하시니 저도 행복해요!', nextNodeId: null }],
        };
      }

      cloned.root = {
        ...base.root,
        choices: extraChoices,
      };
      return cloned;
    }

    if (activeDialogue === 'flower_lotus') return buildFlowerDialogue('lotus');
    if (activeDialogue === 'flower_peony') return buildFlowerDialogue('peony');
    if (activeDialogue === 'tea') return buildTeaDialogue();
    return null;
  }, [
    activeDialogue,
    activity,
    completedQuestIds,
    donatedIds.size,
    dyeColor,
    hanbokPalette,
    inventory,
    waterCount,
  ]);

  const speakerKey: 'sejong' | 'soheon' | 'princess' | 'jangyeongsil' =
    activeDialogue === 'sejong'
      ? 'sejong'
      : activeDialogue === 'soheon'
        ? 'soheon'
        : activeDialogue === 'jangyeongsil'
          ? 'jangyeongsil'
          : 'princess';

  const bagSlotsUsed = useMemo(
    () => Object.values(inventory).filter((v) => v > 0).length,
    [inventory],
  );

  const readyQuestCount = useMemo(() => {
    return VILLAGER_QUESTS.filter((q) => {
      if (completedQuestIds.has(q.id)) return false;
      if (q.type === 'water_count') return waterCount >= q.requiredCount;
      return getQuestItemMatch(q, inventory) !== null;
    }).length;
  }, [completedQuestIds, inventory, waterCount]);

  const fullscreenOverlay = (
    <GyubangOverlay
      mode={mode}
      craftFocus={craftFocus}
      activity={activity}
      hanbokPalette={hanbokPalette}
      dyeColor={dyeColor}
      timeOfDay={timeOfDay}
      weather={weather}
      timeAutoSync={timeAutoSync}
      weatherAutoSync={weatherAutoSync}
      koreaClock={koreaClock}
      liveWeather={liveWeather}
      cameraView={cameraView}
      pedalSpeed={pedalSpeed}
      isPedaling={isPedaling}
      soundEnabled={soundEnabled}
      voiceEnabled={voiceEnabled}
      autoStroll={autoStroll}
      hudCollapsed={hudCollapsed}
      focusMessage={focusMessage}
      actionFeedback={actionFeedback}
      proximityTarget={proximityTarget}
      proximityDetail={proximityDetail}
      bells={bells}
      stamps={stamps}
      bagSlotsUsed={bagSlotsUsed}
      donatedCount={donatedIds.size}
      readyQuestCount={readyQuestCount}
      equippedTool={equippedTool}
      hasGoldNet={hasGoldNet}
      hasGoldRod={hasGoldRod}
      fishingPhase={fishingPhase}
      isSitting={isSitting}
      isRunning={isRunning}
      catchBanner={catchBanner}
      dialogueOpen={activeDialogue !== null}
      minigameOpen={activeCraftGame !== null}
      onSwitchMode={handleSwitchMode}
      onToggleSit={() => sceneRef.current?.toggleSit()}
      onToggleRun={() => sceneRef.current?.toggleRun()}
      onTriggerJump={() => sceneRef.current?.triggerJump()}
      onToggleAutoStroll={handleToggleAutoStroll}
      onSitForTea={handleSitForTea}
      onVisitParent={handleVisitParent}
      onTriggerProximity={handleTriggerProximity}
      onMoveInput={handleMoveInput}
      onSelectWheel={handleSelectWheel}
      onSelectActivity={handleSelectActivity}
      onOpenCraftMinigame={handleOpenCraftMinigame}
      onVisitBackyardGarden={handleVisitBackyardGarden}
      onSelectHanbok={handleSelectHanbok}
      onSelectDye={handleSelectDye}
      onSelectTime={handleSelectTime}
      onEnableLiveTime={handleEnableLiveTime}
      onSelectWeather={handleSelectWeather}
      onEnableLiveWeather={() => {
        void handleEnableLiveWeather();
      }}
      onSelectCamera={handleSelectCamera}
      onChangePedalSpeed={handleChangePedalSpeed}
      onTogglePedaling={handleTogglePedaling}
      onToggleSound={handleToggleSound}
      onToggleVoice={handleToggleVoice}
      onToggleHud={handleToggleHud}
      onSelectTool={(tool) => sceneRef.current?.setEquippedTool(tool)}
      onPerformToolAction={() => sceneRef.current?.performToolAction()}
      onOpenPanel={(tab) => setActivePanel(tab)}
      onDismissCatchBanner={() => setCatchBanner(null)}
      onExitFullscreen={() => setIsFullscreen(false)}
    />
  );

  return (
    <div className="min-h-screen bg-[#FAF7F0]">
      <GyubangWebsite
        canvasMountRef={canvasMountRef}
        isFullscreen={isFullscreen}
        contextLost={contextLost}
        bells={bells}
        stamps={stamps}
        bagSlotsUsed={bagSlotsUsed}
        donatedCount={donatedIds.size}
        readyQuestCount={readyQuestCount}
        hanbokPalette={hanbokPalette}
        dyeColor={dyeColor}
        timeOfDay={timeOfDay}
        weather={weather}
        timeAutoSync={timeAutoSync}
        weatherAutoSync={weatherAutoSync}
        koreaClock={koreaClock}
        liveWeather={liveWeather}
        cameraView={cameraView}
        soundEnabled={soundEnabled}
        autoStroll={autoStroll}
        gardenPlots={gardenPlots}
        proximityTarget={proximityTarget}
        proximityDetail={proximityDetail}
        actionFeedback={actionFeedback}
        catchBanner={catchBanner}
        fullscreenOverlay={fullscreenOverlay}
        onEnterFullscreen={() => setIsFullscreen(true)}
        onOpenCraftMinigame={handleOpenCraftMinigame}
        onFocus3DCraftZone={handleFocus3DCraftZone}
        onSelectHanbok={handleSelectHanbok}
        onSelectDye={handleSelectDye}
        onSelectTime={handleSelectTime}
        onEnableLiveTime={handleEnableLiveTime}
        onSelectWeather={handleSelectWeather}
        onEnableLiveWeather={() => {
          void handleEnableLiveWeather();
        }}
        onSelectCamera={handleSelectCamera}
        onZoomStage={handleZoomStage}
        onToggleSound={handleToggleSound}
        onToggleAutoStroll={handleToggleAutoStroll}
        onVisitCharacter={handleVisitCharacterAndScroll}
        onOpenDialogueDirect={handleOpenDialogueDirect}
        onVisitBackyardGarden={handleVisitBackyardGarden}
        onOpenPanel={(tab) => setActivePanel(tab)}
        onTriggerProximity={handleTriggerProximity}
        onDismissCatchBanner={() => setCatchBanner(null)}
      />

      {/* Unified Animal Crossing Drawer: Bag / Quests / Encyclopedia / Shop */}
      {activePanel && (
        <GamePanels
          activeTab={activePanel}
          bells={bells}
          stamps={stamps}
          inventory={inventory}
          caughtIds={caughtIds}
          donatedIds={donatedIds}
          completedQuestIds={completedQuestIds}
          waterCount={waterCount}
          hasGoldNet={hasGoldNet}
          hasGoldRod={hasGoldRod}
          onChangeTab={setActivePanel}
          onClose={() => setActivePanel(null)}
          onSellItem={handleSellItem}
          onUseItem={handleUseItem}
          onDonateItem={handleDonateItem}
          onBuyListing={handleBuyListing}
          onVisitParentForQuest={handleVisitParent}
          onClaimWaterQuest={handleClaimWaterQuest}
        />
      )}

      {/* Playable Craft & Backyard Flower Garden Mini-Game Modal */}
      {activeCraftGame && (
        <CraftMinigameModal
          craftId={activeCraftGame}
          initialDye={dyeColor}
          inventory={inventory}
          gardenPlots={gardenPlots}
          onUpdateGardenPlots={setGardenPlots}
          onSwitchCraft={handleOpenCraftMinigame}
          onCharacterStamped={() => {
            audioRef.current?.playPluck(5, 0.14);
          }}
          onPluckSound={() => {
            audioRef.current?.playPluck(4, 0.11);
          }}
          onGardenSound={(kind) => {
            if (kind === 'water') audioRef.current?.playWaterPour();
            else if (kind === 'bloom') audioRef.current?.playCatchFanfare();
            else audioRef.current?.playPluck(5, 0.1);
          }}
          onComplete={handleCraftComplete}
          onClose={() => setActiveCraftGame(null)}
        />
      )}

      {/* Animal Crossing-Style Dialogue Overlay with Voice Chirps */}
      {activeDialogue && dialogueNodes && (
        <DialogueBox
          nodes={dialogueNodes}
          speakerKey={speakerKey}
          onChirp={handleDialogueChirp}
          onRewardTag={handleDialogueRewardTag}
          onClose={() => setActiveDialogue(null)}
        />
      )}
    </div>
  );
}
