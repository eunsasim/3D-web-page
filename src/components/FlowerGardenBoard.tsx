import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Droplets, RefreshCw, Sparkles, Sprout } from 'lucide-react';
import {
  FLOWER_CATALOG,
  FlowerKindId,
  GARDEN_PLOT_COUNT,
  GardenPlotState,
  createInitialGardenPlots,
} from '../game/gardenData';

interface FlowerGardenBoardProps {
  plots: GardenPlotState[];
  onUpdatePlots: (next: GardenPlotState[]) => void;
  onPlaySound?: (kind: 'seed' | 'water' | 'bloom') => void;
  onFinishGarden: () => void;
}

type GardenTool = 'seed' | 'water';

interface ParticleEffect {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  kind: 'seed' | 'water' | 'sparkle';
  color: string;
}

const PLOT_CENTERS: Array<{ x: number; y: number }> = [
  { x: 120, y: 172 },
  { x: 240, y: 172 },
  { x: 360, y: 172 },
  { x: 120, y: 246 },
  { x: 240, y: 246 },
  { x: 360, y: 246 },
];

const STAGE_NAMES = ['빈 흙밭', '꽃씨 심김', '파릇한 새싹', '꽃봉오리', '활짝 핀 꽃'];

export const FlowerGardenBoard: React.FC<FlowerGardenBoardProps> = ({
  plots,
  onUpdatePlots,
  onPlaySound,
  onFinishGarden,
}) => {
  const [selectedTool, setSelectedTool] = useState<GardenTool>('seed');
  const [selectedFlower, setSelectedFlower] = useState<FlowerKindId>('peony');
  const [statusHint, setStatusHint] = useState<string>(
    '빈 흙밭을 눌러 꽃씨를 뿌린 뒤, 물뿌리개로 물을 주어 6송이 꽃을 모두 피워보세요!',
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const plotsRef = useRef<GardenPlotState[]>(plots);
  const particlesRef = useRef<ParticleEffect[]>([]);
  const pouringPlotRef = useRef<{ idx: number; timer: number } | null>(null);

  useEffect(() => {
    plotsRef.current = plots;
  }, [plots]);

  const bloomedCount = useMemo(
    () => plots.filter((p) => p.stage === 4).length,
    [plots],
  );
  const seededCount = useMemo(
    () => plots.filter((p) => p.stage >= 1).length,
    [plots],
  );
  const allBloomed = bloomedCount === GARDEN_PLOT_COUNT;

  const spawnParticles = (
    cx: number,
    cy: number,
    kind: 'seed' | 'water' | 'sparkle',
    count: number,
  ) => {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const spd = kind === 'water' ? 35 + Math.random() * 55 : 22 + Math.random() * 45;
      particlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 26,
        y: cy - (kind === 'water' ? 42 : 24) + (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * spd * 0.45,
        vy: kind === 'sparkle' ? -25 - Math.random() * 35 : 30 + Math.random() * 50,
        life: 0.75 + Math.random() * 0.35,
        maxLife: 0.9,
        kind,
        color:
          kind === 'water'
            ? '#7fd8ff'
            : kind === 'seed'
              ? '#efd082'
              : '#ffe26a',
      });
    }
  };

  // Live 60fps Backyard Garden Canvas (Soil Plots, Growth Stages, Watering Can, Bees & Butterflies)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const drawFlowerHead = (
      ctx: CanvasRenderingContext2D,
      fx: number,
      fy: number,
      scale: number,
      petalHex: string,
      innerHex: string,
      centerHex: string,
      petalCount = 6,
    ) => {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(scale, scale);
      for (let p = 0; p < petalCount; p++) {
        const a = (p / petalCount) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = petalHex;
        ctx.beginPath();
        ctx.ellipse(0, -10, 6.5, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = innerHex;
        ctx.beginPath();
        ctx.ellipse(0, -7, 3.2, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = centerHex;
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now * 0.001;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          // 1. Warm Sunlit Sky & Backyard Lawn
          const skyGrad = ctx.createLinearGradient(0, 0, 0, 96);
          skyGrad.addColorStop(0, '#c7e3ee');
          skyGrad.addColorStop(1, '#e7efe2');
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, w, 96);

          // Soft Sun in top right
          ctx.fillStyle = 'rgba(255, 224, 130, 0.36)';
          ctx.beginPath();
          ctx.arc(424, 34, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffe17d';
          ctx.beginPath();
          ctx.arc(424, 34, 16, 0, Math.PI * 2);
          ctx.fill();

          // Traditional Palace Kkot-dam Wall (궁궐 담장) in background matching user screenshot!
          ctx.fillStyle = '#d8ccb8';
          ctx.fillRect(0, 52, w, 46);
          ctx.fillStyle = '#3d454e';
          ctx.fillRect(0, 44, w, 11);
          // Wall pillar seams
          ctx.strokeStyle = '#bfb19b';
          ctx.lineWidth = 2;
          for (let wx = 40; wx < w; wx += 100) {
            ctx.beginPath();
            ctx.moveTo(wx, 55);
            ctx.lineTo(wx, 98);
            ctx.stroke();
          }

          // Green Backyard Lawn
          const lawnGrad = ctx.createLinearGradient(0, 98, 0, h);
          lawnGrad.addColorStop(0, '#8ba366');
          lawnGrad.addColorStop(1, '#657d47');
          ctx.fillStyle = lawnGrad;
          ctx.fillRect(0, 98, w, h - 98);

          // Wooden Raised Flowerbed Border Frame
          ctx.fillStyle = '#4f331c';
          ctx.beginPath();
          ctx.roundRect(42, 118, w - 84, 178, 14);
          ctx.fill();
          ctx.strokeStyle = '#9c6c3d';
          ctx.lineWidth = 6;
          ctx.stroke();

          // Soil inner tray
          ctx.fillStyle = '#5a3d24';
          ctx.beginPath();
          ctx.roundRect(50, 126, w - 100, 162, 10);
          ctx.fill();

          // 2. Render 6 Flower Garden Plots
          const curPlots = plotsRef.current;
          let currentBloomed = 0;
          for (let i = 0; i < GARDEN_PLOT_COUNT; i++) {
            const pState = curPlots[i] ?? { id: i, flowerKind: 'peony', stage: 0 };
            const pos = PLOT_CENTERS[i];
            const meta = FLOWER_CATALOG[pState.flowerKind];
            if (pState.stage === 4) currentBloomed++;

            // Soil mound oval
            ctx.fillStyle = pState.stage >= 1 ? '#3b2514' : '#6c4d30';
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y + 12, 42, 16, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = pState.stage === 0 ? 'rgba(235, 206, 145, 0.35)' : 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 1.4;
            ctx.stroke();

            const sway = Math.sin(t * 2.1 + i * 0.9) * 3.2;

            if (pState.stage === 0) {
              // Empty plot subtle label
              ctx.fillStyle = 'rgba(245, 229, 192, 0.65)';
              ctx.font = 'bold 11px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('빈 흙밭', pos.x, pos.y + 16);
            } else if (pState.stage === 1) {
              // Scattered seeds tucked in moist soil
              ctx.fillStyle = '#ebd086';
              for (let s = 0; s < 5; s++) {
                const sx = pos.x + Math.cos(s * 1.4) * 14;
                const sy = pos.y + 10 + Math.sin(s * 1.9) * 5;
                ctx.beginPath();
                ctx.ellipse(sx, sy, 3.6, 2.2, s * 0.5, 0, Math.PI * 2);
                ctx.fill();
              }
            } else if (pState.stage === 2) {
              // Cute Twin-Leaf Green Sprout
              ctx.strokeStyle = '#53a65b';
              ctx.lineWidth = 3.2;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(pos.x, pos.y + 10);
              ctx.quadraticCurveTo(pos.x + sway * 0.4, pos.y - 2, pos.x + sway, pos.y - 12);
              ctx.stroke();

              ctx.fillStyle = '#6ec96b';
              ctx.beginPath();
              ctx.ellipse(pos.x + sway - 9, pos.y - 13, 9, 5, -0.45, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.ellipse(pos.x + sway + 9, pos.y - 13, 9, 5, 0.45, 0, Math.PI * 2);
              ctx.fill();
            } else if (pState.stage === 3) {
              // Leafy Stem + Plump Colored Bud
              ctx.strokeStyle = '#479450';
              ctx.lineWidth = 3.8;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(pos.x, pos.y + 10);
              ctx.quadraticCurveTo(pos.x + sway * 0.5, pos.y - 10, pos.x + sway, pos.y - 28);
              ctx.stroke();

              ctx.fillStyle = '#5ab85d';
              ctx.beginPath();
              ctx.ellipse(pos.x - 11, pos.y - 4, 11, 5.5, -0.4, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.ellipse(pos.x + 11, pos.y - 8, 11, 5.5, 0.4, 0, Math.PI * 2);
              ctx.fill();

              // Bud
              ctx.fillStyle = meta.petalHex;
              ctx.beginPath();
              ctx.ellipse(pos.x + sway, pos.y - 31, 8, 11, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = meta.innerHex;
              ctx.beginPath();
              ctx.ellipse(pos.x + sway - 2, pos.y - 33, 3.5, 6, 0, 0, Math.PI * 2);
              ctx.fill();
            } else if (pState.stage === 4) {
              // Full Blooming Bouquet of 3 Lush Flowers!
              const stems: Array<[number, number, number]> = [
                [-16, -24, 0.68],
                [16, -22, 0.72],
                [0, -38, 0.96],
              ];
              stems.forEach(([ox, oy, fScale]) => {
                const bx = pos.x + ox * 0.5;
                const tx = pos.x + ox + sway * fScale;
                const ty = pos.y + oy;
                ctx.strokeStyle = '#3f8a48';
                ctx.lineWidth = 3.2;
                ctx.beginPath();
                ctx.moveTo(bx, pos.y + 10);
                ctx.quadraticCurveTo(bx + sway * 0.4, pos.y - 10, tx, ty);
                ctx.stroke();

                ctx.fillStyle = '#53b058';
                ctx.beginPath();
                ctx.ellipse(bx - 9, pos.y - 4, 9, 4.5, -0.4, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.ellipse(bx + 9, pos.y - 7, 9, 4.5, 0.4, 0, Math.PI * 2);
                ctx.fill();

                drawFlowerHead(
                  ctx,
                  tx,
                  ty,
                  fScale,
                  meta.petalHex,
                  meta.innerHex,
                  meta.centerHex,
                  pState.flowerKind === 'sunflower' ? 10 : 6,
                );
              });
            }
          }

          // 3. Watering Can Pouring Animation
          if (pouringPlotRef.current) {
            pouringPlotRef.current.timer -= dt;
            const target = PLOT_CENTERS[pouringPlotRef.current.idx];
            if (pouringPlotRef.current.timer <= 0 || !target) {
              pouringPlotRef.current = null;
            } else {
              ctx.save();
              ctx.translate(target.x + 26, target.y - 52);
              ctx.rotate(-0.42);
              ctx.fillStyle = '#7cb9a8';
              ctx.beginPath();
              ctx.roundRect(-12, -10, 22, 18, 4);
              ctx.fill();
              ctx.strokeStyle = '#477a6c';
              ctx.lineWidth = 2;
              ctx.stroke();
              // Spout
              ctx.beginPath();
              ctx.moveTo(-12, -2);
              ctx.lineTo(-24, -10);
              ctx.stroke();
              ctx.restore();
            }
          }

          // 4. Particles (Falling Seeds, Water Droplets, Bloom Sparkles)
          const nextParticles: ParticleEffect[] = [];
          for (let i = 0; i < particlesRef.current.length; i++) {
            const pt = particlesRef.current[i];
            pt.life -= dt;
            if (pt.life <= 0) continue;
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            if (pt.kind !== 'sparkle') pt.vy += 120 * dt;
            const alpha = Math.min(1, pt.life / pt.maxLife);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.kind === 'water' ? 3 : 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            nextParticles.push(pt);
          }
          particlesRef.current = nextParticles;

          // 5. Flying Honeybees (꿀벌) & Butterflies (나비) when flowers bloom!
          const allReady = currentBloomed === GARDEN_PLOT_COUNT;
          const beeCount = allReady ? 5 : Math.floor(currentBloomed / 2);
          const butterflyCount = allReady ? 5 : currentBloomed;

          // Butterflies
          const bColors = ['#f58eb2', '#f5c542', '#4cc4b0', '#9f7ee8', '#ff9e75'];
          for (let b = 0; b < butterflyCount; b++) {
            const bx =
              240 + Math.cos(t * (0.9 + b * 0.14) + b * 1.5) * (115 + (b % 2) * 40);
            const by =
              146 +
              Math.sin(t * (1.45 + b * 0.18) + b * 2.1) * 48 +
              Math.cos(t * 2.6 + b) * 10;
            const flap = 0.35 + Math.abs(Math.sin(t * 9.5 + b * 1.3)) * 0.65;
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(Math.sin(t * 1.4 + b) * 0.35);
            ctx.fillStyle = bColors[b % bColors.length];
            // Left & right wings
            ctx.beginPath();
            ctx.ellipse(-6 * flap, -3, 7 * flap, 5, -0.35, 0, Math.PI * 2);
            ctx.ellipse(6 * flap, -3, 7 * flap, 5, 0.35, 0, Math.PI * 2);
            ctx.ellipse(-4.5 * flap, 4, 5 * flap, 4, 0.35, 0, Math.PI * 2);
            ctx.ellipse(4.5 * flap, 4, 5 * flap, 4, -0.35, 0, Math.PI * 2);
            ctx.fill();
            // Body
            ctx.fillStyle = '#2d2018';
            ctx.beginPath();
            ctx.ellipse(0, 0, 1.8, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Honeybees (꿀벌)
          for (let hIdx = 0; hIdx < beeCount; hIdx++) {
            const hx =
              240 +
              Math.sin(t * (1.35 + hIdx * 0.16) + hIdx * 2.0) * (130 - hIdx * 10);
            const hy =
              132 +
              Math.cos(t * (2.1 + hIdx * 0.22) + hIdx) * 34 +
              Math.sin(t * 5.2 + hIdx) * 5;
            const dir = Math.cos(t * (1.35 + hIdx * 0.16) + hIdx * 2.0) >= 0 ? 1 : -1;
            const wingFlutter = Math.sin(t * 32 + hIdx) * 2.2;

            ctx.save();
            ctx.translate(hx, hy);
            ctx.scale(dir, 1);

            // Faint bee flight trail dots
            ctx.fillStyle = 'rgba(255, 240, 175, 0.5)';
            ctx.beginPath();
            ctx.arc(-11, 2, 1.3, 0, Math.PI * 2);
            ctx.arc(-17, 4, 1.1, 0, Math.PI * 2);
            ctx.fill();

            // Translucent wings
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.beginPath();
            ctx.ellipse(-2, -6 + wingFlutter * 0.4, 4.5, 3.2, -0.3, 0, Math.PI * 2);
            ctx.ellipse(2, -6 - wingFlutter * 0.4, 4.2, 3.0, 0.3, 0, Math.PI * 2);
            ctx.fill();

            // Yellow striped oval body
            ctx.fillStyle = '#f8cb32';
            ctx.beginPath();
            ctx.ellipse(0, 0, 7.5, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#25190d';
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            ctx.moveTo(-2, -4.5);
            ctx.lineTo(-2, 4.5);
            ctx.moveTo(2, -4.5);
            ctx.lineTo(2, 4.5);
            ctx.stroke();

            // Tiny bee stinger & eye
            ctx.fillStyle = '#25190d';
            ctx.beginPath();
            ctx.arc(4.5, -1, 1.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    };
    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleCanvasClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((e.clientY - rect.top) / rect.height) * canvas.height;

    let closestIdx = -1;
    let closestDist = 52;
    PLOT_CENTERS.forEach((pt, idx) => {
      const d = Math.hypot(px - pt.x, py - pt.y);
      if (d < closestDist) {
        closestDist = d;
        closestIdx = idx;
      }
    });

    if (closestIdx === -1) return;
    const curPlot = plots[closestIdx];
    const center = PLOT_CENTERS[closestIdx];

    if (selectedTool === 'seed') {
      if (curPlot.stage === 0) {
        const next = plots.map((p, idx) =>
          idx === closestIdx ? { ...p, flowerKind: selectedFlower, stage: 1 as const } : p,
        );
        onUpdatePlots(next);
        spawnParticles(center.x, center.y, 'seed', 12);
        onPlaySound?.('seed');
        setStatusHint(
          `${closestIdx + 1}번 칸에 '${FLOWER_CATALOG[selectedFlower].nameKo}' 씨앗을 심었어요! 이제 물뿌리개로 물을 주세요.`,
        );
      } else {
        setStatusHint('이미 꽃씨나 싹이 자라고 있어요! 물뿌리개 도구로 물을 주어 키워보세요.');
        setSelectedTool('water');
      }
      return;
    }

    // Watering Tool
    if (curPlot.stage === 0) {
      setStatusHint('빈 흙밭이에요! 먼저 꽃씨 뿌리기 도구로 꽃씨를 심어주세요.');
      setSelectedTool('seed');
      return;
    }
    if (curPlot.stage >= 4) {
      setStatusHint(
        `${closestIdx + 1}번 칸의 ${FLOWER_CATALOG[curPlot.flowerKind].nameKo}이(가) 이미 활짝 피어 있어요!`,
      );
      return;
    }

    const nextStage = Math.min(4, curPlot.stage + 1) as GardenPlotState['stage'];
    const next = plots.map((p, idx) =>
      idx === closestIdx ? { ...p, stage: nextStage } : p,
    );
    onUpdatePlots(next);
    pouringPlotRef.current = { idx: closestIdx, timer: 0.45 };
    spawnParticles(center.x, center.y, 'water', 16);
    if (nextStage === 4) {
      spawnParticles(center.x, center.y - 26, 'sparkle', 14);
      onPlaySound?.('bloom');
    } else {
      onPlaySound?.('water');
    }

    const newBloomed = next.filter((p) => p.stage === 4).length;
    if (newBloomed === GARDEN_PLOT_COUNT) {
      setStatusHint(
        '와아~ 6송이 꽃이 모두 활짝 피었어요! 향기를 맡고 꿀벌과 나비들이 날아다니네요!',
      );
    } else {
      setStatusHint(
        `${closestIdx + 1}번 칸이 '${STAGE_NAMES[nextStage]}' 단계로 쑥쑥 자랐어요!`,
      );
    }
  };

  const handleSowAllEmpty = () => {
    let changed = false;
    const next = plots.map((p, idx) => {
      if (p.stage === 0) {
        changed = true;
        const c = PLOT_CENTERS[idx];
        spawnParticles(c.x, c.y, 'seed', 8);
        return { ...p, flowerKind: selectedFlower, stage: 1 as const };
      }
      return p;
    });
    if (changed) {
      onUpdatePlots(next);
      onPlaySound?.('seed');
      setSelectedTool('water');
      setStatusHint('빈 흙밭에 꽃씨를 모두 뿌렸어요! 이제 물뿌리개로 물을 주어 싹을 틔워보세요!');
    }
  };

  const handleWaterAll = () => {
    let changed = false;
    let newlyBloomed = false;
    const next = plots.map((p, idx) => {
      if (p.stage >= 1 && p.stage < 4) {
        changed = true;
        const nextStage = (p.stage + 1) as GardenPlotState['stage'];
        const c = PLOT_CENTERS[idx];
        spawnParticles(c.x, c.y, 'water', 10);
        if (nextStage === 4) {
          newlyBloomed = true;
          spawnParticles(c.x, c.y - 24, 'sparkle', 10);
        }
        return { ...p, stage: nextStage };
      }
      return p;
    });
    if (changed) {
      onUpdatePlots(next);
      onPlaySound?.(newlyBloomed ? 'bloom' : 'water');
      const count = next.filter((p) => p.stage === 4).length;
      setStatusHint(
        count === GARDEN_PLOT_COUNT
          ? '만개 성공! 꿀벌과 나비들이 뒷마당 꽃밭 위로 모여들었어요!'
          : '모든 화분에 시원한 물을 뿌렸어요! 한 번 더 물을 주면 더 크게 자라나요.',
      );
    } else if (seededCount === 0) {
      setStatusHint('먼저 씨앗을 뿌려야 물을 줄 수 있어요!');
    }
  };

  const handleResetGarden = () => {
    onUpdatePlots(createInitialGardenPlots());
    setSelectedTool('seed');
    setStatusHint('흙을 새로 고르고 준비했어요! 원하는 꽃씨를 다시 심어보세요.');
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[500px_1fr]">
      {/* Left: Interactive Backyard Garden Canvas */}
      <div className="flex flex-col items-center">
        <div className="overflow-hidden rounded-2xl border-2 border-[#e5b869]/45 bg-[#17120e] p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.5)]">
          <canvas
            ref={canvasRef}
            width={480}
            height={320}
            onPointerDown={handleCanvasClick}
            className="h-auto w-full max-w-[480px] cursor-pointer rounded-xl touch-none"
          />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-3 text-xs text-[#e6dac6] tabular-nums">
          <span>
            심은 꽃씨: <strong className="text-[#a5dfa8]">{seededCount} / {GARDEN_PLOT_COUNT}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            활짝 핀 꽃: <strong className="text-[#ffe29e]">{bloomedCount} / {GARDEN_PLOT_COUNT}</strong>
          </span>
          {allBloomed && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-[#ffd869]">🐝 꿀벌 · 🦋 나비 날아다님!</span>
            </>
          )}
        </div>
      </div>

      {/* Right: Tools, Flower Seeds Palette, Quick Care & Finish */}
      <div className="space-y-3.5">
        {/* Step 1: Tool Selector */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-3.5">
          <div className="mb-2 text-xs font-semibold text-[#f4d793]">
            1. 정원 가꾸기 도구 선택 (왼쪽 화단의 각 칸을 직접 눌러보세요!)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedTool('seed')}
              className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-bold transition-colors ${
                selectedTool === 'seed'
                  ? 'border-[#8ad17f] bg-[#2f5b2c] text-[#eaffea]'
                  : 'border-white/12 bg-black/30 text-[#d8ccb8] hover:border-white/30'
              }`}
            >
              <Sprout className="h-4 w-4 text-[#9ae690]" />
              <span>꽃씨 뿌리기</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedTool('water')}
              className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-bold transition-colors ${
                selectedTool === 'water'
                  ? 'border-[#7bc9f0] bg-[#1e4a63] text-[#e8f8ff]'
                  : 'border-white/12 bg-black/30 text-[#d8ccb8] hover:border-white/30'
              }`}
            >
              <Droplets className="h-4 w-4 text-[#8ad8ff]" />
              <span>물뿌리개로 물 주기</span>
            </button>
          </div>
        </div>

        {/* Step 2: Flower Seed Palette */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-3.5">
          <div className="mb-2 text-xs font-semibold text-[#f4d793]">
            2. 심을 꽃씨 고르기 (칸마다 다른 꽃으로 꾸밀 수 있어요)
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(Object.keys(FLOWER_CATALOG) as FlowerKindId[]).map((fid) => {
              const meta = FLOWER_CATALOG[fid];
              const active = selectedFlower === fid;
              return (
                <button
                  key={fid}
                  type="button"
                  onClick={() => {
                    setSelectedFlower(fid);
                    setSelectedTool('seed');
                  }}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'border-[#e5b869] bg-[#e5b869]/20 text-white'
                      : 'border-white/12 bg-black/30 text-[#d8ccb8] hover:border-white/30'
                  }`}
                >
                  <span className="text-base">{meta.icon}</span>
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{meta.nameKo}</div>
                    <div className="truncate text-[10px] opacity-75">{meta.subtitleKo}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Guidance & Growth Stage Strip */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#ffe29e]">
            <span>성장 순서: 씨앗 🌱 → 새싹 🌿 → 꽃봉오리 🌷 → 활짝 핀 꽃 🌺</span>
          </div>
          <p className="text-xs leading-relaxed text-[#dfd3bf]">{statusHint}</p>
        </div>

        {/* Quick Care + Complete Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {seededCount < GARDEN_PLOT_COUNT && (
            <button
              type="button"
              onClick={handleSowAllEmpty}
              className="flex items-center gap-1.5 rounded-xl border border-[#8ad17f]/60 bg-[#2b4d29] px-3.5 py-2 text-xs font-bold text-[#e5ffe5] hover:bg-[#366133]"
            >
              <Sprout className="h-3.5 w-3.5" />
              <span>빈 칸에 씨앗 한 번에 뿌리기</span>
            </button>
          )}

          {seededCount > 0 && !allBloomed && (
            <button
              type="button"
              onClick={handleWaterAll}
              className="flex items-center gap-1.5 rounded-xl border border-[#7bc9f0]/60 bg-[#214b63] px-3.5 py-2 text-xs font-bold text-[#e6f7ff] hover:bg-[#2a5f7d]"
            >
              <Droplets className="h-3.5 w-3.5" />
              <span>모든 칸에 물 뿌리기</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleResetGarden}
            className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-xs font-semibold text-[#d6c9b4] hover:border-white/35"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>다시 심기</span>
          </button>

          {allBloomed && (
            <button
              type="button"
              onClick={onFinishGarden}
              className="flex items-center gap-1.5 rounded-xl bg-[#e5b869] px-5 py-2.5 text-xs font-bold text-[#1d150f] hover:bg-[#f2cc7c]"
            >
              <Check className="h-4 w-4" />
              <span>뒷마당 꽃밭 완성! 3D 정원에도 벌·나비 초대하기</span>
            </button>
          )}
        </div>

        {!allBloomed && bloomedCount > 0 && (
          <div className="flex items-center gap-1.5 text-[11px] text-[#f4d793]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>꽃 6송이가 모두 피어나면 3D 궁궐 뒷마당 정원에도 꿀벌과 나비가 날아다녀요!</span>
          </div>
        )}
      </div>
    </div>
  );
};
