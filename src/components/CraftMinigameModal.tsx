import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CRAFT_RECIPES, ITEM_CATALOG } from '../game/gameData';
import { GardenPlotState } from '../game/gardenData';
import { CraftFocus, DyeColorId } from '../scene/types';
import { EmbroideryButterflyBoard } from './EmbroideryButterflyBoard';
import { FlowerGardenBoard } from './FlowerGardenBoard';
import { HangulWritingBoard } from './HangulWritingBoard';
import { JogakboPatchworkBoard } from './JogakboPatchworkBoard';
import { MinhwaPaintingBoard } from './MinhwaPaintingBoard';
import { NaturalDyeingBoard } from './NaturalDyeingBoard';

export type ModalExperienceId = CraftFocus | 'garden';

interface CraftMinigameModalProps {
  craftId: ModalExperienceId;
  initialDye?: DyeColorId;
  inventory: Record<string, number>;
  gardenPlots: GardenPlotState[];
  onUpdateGardenPlots: (next: GardenPlotState[]) => void;
  onSwitchCraft: (craftId: ModalExperienceId) => void;
  onCharacterStamped?: (char: string) => void;
  onPluckSound?: () => void;
  onGardenSound?: (kind: 'seed' | 'water' | 'bloom') => void;
  onComplete: (craftId: ModalExperienceId, usedIngredients: boolean) => void;
  onClose: () => void;
}

const CRAFT_TABS: Array<{ id: ModalExperienceId; label: string; icon: string }> = [
  { id: 'hangul', label: '한글 쓰기 (ㄱ~ㅎ·ㅏ~ㅣ)', icon: '📖' },
  { id: 'embroidery', label: '전통 나비 자수', icon: '🦋' },
  { id: 'dyeing', label: '천연 염색', icon: '🧣' },
  { id: 'jogakbo', label: '천연염색 조각보', icon: '🪡' },
  { id: 'minhwa', label: '모란 민화 그리기', icon: '🌺' },
  { id: 'garden', label: '뒷마당 꽃밭 가꾸기', icon: '🌷' },
  { id: 'wheel', label: '물레 밟기', icon: '🧶' },
];

export const CraftMinigameModal: React.FC<CraftMinigameModalProps> = ({
  craftId,
  initialDye = 'jjok',
  inventory,
  gardenPlots,
  onUpdateGardenPlots,
  onSwitchCraft,
  onCharacterStamped,
  onPluckSound,
  onGardenSound,
  onComplete,
  onClose,
}) => {
  const isGarden = craftId === 'garden';
  const recipe = isGarden ? null : CRAFT_RECIPES[craftId];
  const outputMeta = recipe ? ITEM_CATALOG[recipe.outputItemId] : null;

  const hasAllIngredients = recipe
    ? recipe.ingredients.every((req) => (inventory[req.itemId] ?? 0) >= req.count)
    : true;
  const [practiceMode, setPracticeMode] = useState<boolean>(!hasAllIngredients);
  const [finished, setFinished] = useState<boolean>(false);
  const [replayNonce, setReplayNonce] = useState<number>(0);

  // Wheel Timing Mini-Game State
  const [wheelHits, setWheelHits] = useState<number>(0);
  const [wheelCursor, setWheelCursor] = useState<number>(50);
  const [wheelAngle, setWheelAngle] = useState<number>(0);
  const wheelDirRef = useRef<number>(1);
  const [wheelHint, setWheelHint] = useState<string>(
    '바늘이 황금 구간(34~66)에 들어올 때 [Space] 또는 발판 밟기 버튼을 누르세요!',
  );

  // Reset state if craftId changes
  useEffect(() => {
    setPracticeMode(!hasAllIngredients);
    setFinished(false);
    setWheelHits(0);
    setWheelCursor(50);
  }, [craftId, hasAllIngredients]);

  const finishCraft = () => {
    if (finished) return;
    setFinished(true);
    onComplete(craftId, isGarden ? true : !practiceMode && hasAllIngredients);
  };

  // Wheel animation loop
  useEffect(() => {
    if (craftId !== 'wheel' || finished) return;
    const id = window.setInterval(() => {
      setWheelCursor((prev) => {
        let next = prev + wheelDirRef.current * 2.9;
        if (next >= 96) {
          next = 96;
          wheelDirRef.current = -1;
        } else if (next <= 4) {
          next = 4;
          wheelDirRef.current = 1;
        }
        return next;
      });
      setWheelAngle((a) => (a + 4 + wheelHits * 4) % 360);
    }, 28);
    return () => window.clearInterval(id);
  }, [craftId, finished, wheelHits]);

  // Spacebar shortcut for wheel mini-game + Escape close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        onClose();
        return;
      }
      if (craftId === 'wheel' && !finished && e.code === 'Space') {
        e.preventDefault();
        if (wheelCursor >= 34 && wheelCursor <= 66) {
          setWheelHits((h) => {
            const next = h + 1;
            setWheelHint(`좋아요! 명주실 가락이 곱게 감겼어요 (${next}/3)`);
            onPluckSound?.();
            if (next >= 3) finishCraft();
            return next;
          });
        } else {
          setWheelHint('조금 벗어났어요! 중앙 황금 구간에 맞혀 다시 밟아보세요.');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleWheelPedal = () => {
    if (finished) return;
    if (wheelCursor >= 34 && wheelCursor <= 66) {
      const next = wheelHits + 1;
      setWheelHits(next);
      setWheelHint(`좋아요! 명주실 가락이 곱게 감겼어요 (${next}/3)`);
      onPluckSound?.();
      if (next >= 3) finishCraft();
    } else {
      setWheelHint('조금 벗어났어요! 중앙 황금 구간에 맞혀 다시 밟아보세요.');
    }
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/62 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-[min(1040px,96vw)] flex-col overflow-hidden rounded-2xl border-2 border-[#e5b869] bg-[#1a1511] text-[#f5efe6] shadow-[0_28px_80px_rgba(0,0,0,0.78)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Royal Experience Tabs + Resource Info */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#231b15] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {CRAFT_TABS.map((tab) => {
              const selected = craftId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSwitchCraft(tab.id)}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'border-[#e5b869] bg-[#e5b869] text-[#1c150f]'
                      : 'border-white/10 bg-black/30 text-[#dfd2be] hover:border-[#e5b869]/60 hover:text-white'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!isGarden && !hasAllIngredients && (
              <span className="text-xs font-medium text-[#e5b869] whitespace-nowrap">
                자유 체험 모드
              </span>
            )}
            {!isGarden && hasAllIngredients && (
              <button
                type="button"
                onClick={() => setPracticeMode((p) => !p)}
                className="rounded-lg border border-white/15 bg-black/30 px-2.5 py-1.5 text-xs font-medium text-[#d6c9b4] hover:border-[#e5b869]/60 whitespace-nowrap"
              >
                {practiceMode ? '재료 써서 정식 제작' : '재료 아껴서 연습하기'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="체험 창 닫기"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/30 text-[#e8dcc8] hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Subtitle / Recipe Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 bg-[#1f1914] px-5 py-2.5 text-xs text-[#d6c9b4]">
          {isGarden ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-joseon text-sm font-bold text-[#f6d388]">
                  뒷마당 꽃밭 정원 가꾸기 체험
                </span>
                <span aria-hidden="true">·</span>
                <span>꽃씨를 뿌리고 물을 주면 새싹과 꽃이 자라 벌·나비가 날아옵니다!</span>
              </div>
              <span className="tabular-nums text-[#e5b869]">
                만개 보상: 엽전 +250냥 · 도장 +2개
              </span>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-joseon text-sm font-bold text-[#f6d388]">
                  {recipe?.titleKo} 체험
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  완성품: {outputMeta?.icon} {outputMeta?.nameKo}
                </span>
                <span aria-hidden="true">·</span>
                {recipe?.ingredients.map((req) => {
                  const reqMeta = ITEM_CATALOG[req.itemId];
                  const owned = inventory[req.itemId] ?? 0;
                  return (
                    <span
                      key={req.itemId}
                      className={owned >= req.count ? 'text-[#a5dfa8]' : 'text-[#f2a696]'}
                    >
                      재료 {reqMeta.icon} {reqMeta.nameKo} ({owned}/{req.count})
                    </span>
                  );
                })}
              </div>
              <span className="tabular-nums text-[#e5b869]">
                정식 완성 보상: 도장 +{recipe?.stampReward ?? 1}개
              </span>
            </>
          )}
        </div>

        {/* Scrollable Large Game Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {finished ? (
            <div className="mx-auto max-w-lg py-10 text-center">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#e5b869] bg-[#e5b869]/18 text-5xl">
                {isGarden ? '🌷' : outputMeta?.icon}
              </div>
              <h3 className="font-joseon text-2xl font-bold text-[#ffe29e]">
                {isGarden
                  ? '뒷마당 꽃밭이 화사하게 만개했어요!'
                  : `짜잔! ${outputMeta?.nameKo} 완성!`}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#dfd3bf]">
                {isGarden
                  ? '공주마마가 정성껏 가꾼 6송이 꽃들이 3D 궁궐 뒷마당에도 피어났어요! 지금 뒷마당으로 나가면 꽃 위를 날아다니는 꿀벌과 나비들을 직접 만날 수 있답니다.'
                  : !practiceMode && hasAllIngredients
                    ? `주머니에 '${outputMeta?.nameKo}' 1개와 왕실 도장 ${recipe?.stampReward ?? 1}개가 추가되었어요! 어마마마·아바마마께 자랑하거나 도감에 기증해 보세요.`
                    : '체험을 훌륭하게 마쳤어요! 정원에서 재료를 모아 정식 제작하면 작품과 왕실 도장을 받을 수 있답니다.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFinished(false);
                    setWheelHits(0);
                    setReplayNonce((n) => n + 1);
                  }}
                  className="rounded-lg border border-white/15 bg-black/35 px-5 py-2.5 text-xs font-semibold text-[#f3e6cf] hover:border-[#e5b869]"
                >
                  {isGarden ? '꽃밭 계속 돌보기' : '한 번 더 체험하기'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg bg-[#e5b869] px-6 py-2.5 text-xs font-bold text-[#1d150f] hover:bg-[#f0ca7d]"
                >
                  {isGarden ? '3D 뒷마당 꽃밭 보러 가기' : '궁궐 정원으로 돌아가기'}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 1. FULL-SCALE HANGUL BRUSH-WRITING GAME */}
              {craftId === 'hangul' && (
                <HangulWritingBoard
                  key={`hangul-${replayNonce}`}
                  onCharacterStamped={onCharacterStamped}
                  onFinishBook={finishCraft}
                />
              )}

              {/* 2. DELICATE KOREAN BUTTERFLY SILK EMBROIDERY */}
              {craftId === 'embroidery' && (
                <EmbroideryButterflyBoard
                  key={`embroidery-${replayNonce}`}
                  onStitchSound={onPluckSound}
                  onFinishEmbroidery={finishCraft}
                />
              )}

              {/* 3. GRADUAL CAPILLARY NATURAL SILK DYEING */}
              {craftId === 'dyeing' && (
                <NaturalDyeingBoard
                  key={`dyeing-${replayNonce}`}
                  initialDye={initialDye}
                  onFinishDyeing={finishCraft}
                />
              )}

              {/* 4. NATURAL-DYED JOGAKBO PATCHWORK */}
              {craftId === 'jogakbo' && (
                <JogakboPatchworkBoard
                  key={`jogakbo-${replayNonce}`}
                  onStitchSound={onPluckSound}
                  onFinishJogakbo={finishCraft}
                />
              )}

              {/* 5. PEONY MINHWA BRUSH PAINTING */}
              {craftId === 'minhwa' && (
                <MinhwaPaintingBoard
                  key={`minhwa-${replayNonce}`}
                  onStrokeSound={onPluckSound}
                  onFinishMinhwa={finishCraft}
                />
              )}

              {/* 5. BACKYARD FLOWER GARDEN GROWING GAME */}
              {craftId === 'garden' && (
                <FlowerGardenBoard
                  key={`garden-${replayNonce}`}
                  plots={gardenPlots}
                  onUpdatePlots={onUpdateGardenPlots}
                  onPlaySound={onGardenSound}
                  onFinishGarden={finishCraft}
                />
              )}

              {/* 6. SPINNING WHEEL GAME */}
              {craftId === 'wheel' && (
                <div className="grid items-center gap-6 md:grid-cols-[320px_1fr]">
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#231b15] p-6">
                    <svg width="240" height="240" viewBox="0 0 240 240">
                      <g transform={`translate(120, 120) rotate(${wheelAngle})`}>
                        <circle
                          cx="0"
                          cy="0"
                          r="92"
                          fill="none"
                          stroke="#9c6a38"
                          strokeWidth="12"
                        />
                        <circle
                          cx="0"
                          cy="0"
                          r="82"
                          fill="none"
                          stroke="#e5b869"
                          strokeWidth="2"
                        />
                        {Array.from({ length: 12 }).map((_, i) => {
                          const ang = (i / 12) * Math.PI * 2;
                          return (
                            <line
                              key={i}
                              x1="0"
                              y1="0"
                              x2={Math.cos(ang) * 88}
                              y2={Math.sin(ang) * 88}
                              stroke="#7d5228"
                              strokeWidth="4"
                            />
                          );
                        })}
                        <circle cx="0" cy="0" r="16" fill="#d9b36c" stroke="#523418" strokeWidth="3" />
                      </g>
                    </svg>
                    <span className="mt-2 text-xs text-[#d6c9b4]">
                      황금 명주실 회전 수레바퀴
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm text-[#e8dcc8]">
                      <span>{wheelHint}</span>
                      <span className="font-bold tabular-nums text-[#e5b869]">
                        성공 {wheelHits} / 3
                      </span>
                    </div>
                    <div className="relative h-12 w-full overflow-hidden rounded-xl border border-white/15 bg-[#120e0b]">
                      <div
                        className="absolute inset-y-0 border-x-2 border-[#e5b869] bg-[#e5b869]/30"
                        style={{ left: '34%', width: '32%' }}
                      />
                      <div
                        className="absolute inset-y-1.5 w-2.5 -translate-x-1/2 rounded bg-[#ffe082] shadow-[0_0_12px_#e5b869]"
                        style={{ left: `${wheelCursor}%` }}
                      />
                    </div>
                    <div className="flex justify-start">
                      <button
                        type="button"
                        onClick={handleWheelPedal}
                        className="rounded-xl bg-[#e5b869] px-7 py-3 text-sm font-bold text-[#1d150f] hover:bg-[#f2cc7c]"
                      >
                        지금 발판 밟기! [Space]
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
