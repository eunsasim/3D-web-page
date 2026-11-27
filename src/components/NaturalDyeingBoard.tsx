import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Droplets, Sparkles } from 'lucide-react';
import { DYE_COLORS, DyeColorId } from '../scene/types';

interface NaturalDyeingBoardProps {
  initialDye?: DyeColorId;
  onFinishDyeing: () => void;
}

const DYE_STAGE_DESCRIPTIONS = [
  {
    min: 0,
    max: 35,
    title: '1단계 · 초벌 담금 (물빛 스며들기)',
    desc: '하얀 명주 비단을 옹기 독에 살짝 담가, 천연 물감이 실올 사이로 은은하게 올라오도록 해주세요.',
  },
  {
    min: 35,
    max: 75,
    title: '2단계 · 고루 치대기 (빛깔 배어들기)',
    desc: '얼룩이 지지 않도록 비단을 부드럽게 저어가며 구석구석 자연의 빛깔을 들이세요.',
  },
  {
    min: 75,
    max: 100,
    title: '3단계 · 매염과 햇살 건조 (영롱한 발색)',
    desc: '백반 매염으로 색을 단단히 고정하면 비단 특유의 윤기와 깊은 색감이 살아납니다.',
  },
];

export const NaturalDyeingBoard: React.FC<NaturalDyeingBoardProps> = ({
  initialDye = 'jjok',
  onFinishDyeing,
}) => {
  const [selectedDye, setSelectedDye] = useState<DyeColorId>(initialDye);
  const [soakProgress, setSoakProgress] = useState<number>(8);
  const [evenness, setEvenness] = useState<number>(62);
  const [isDipping, setIsDipping] = useState<boolean>(false);
  const [isStirring, setIsStirring] = useState<boolean>(false);
  const [mordantApplied, setMordantApplied] = useState<boolean>(false);

  const clothCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animPhaseRef = useRef<number>(0);

  const dyeMeta = DYE_COLORS[selectedDye];

  const currentStage = useMemo(() => {
    return (
      DYE_STAGE_DESCRIPTIONS.find(
        (s) => soakProgress >= s.min && soakProgress < s.max,
      ) ?? DYE_STAGE_DESCRIPTIONS[2]
    );
  }, [soakProgress]);

  // Continuous soaking / stirring progression
  useEffect(() => {
    const id = window.setInterval(() => {
      if (isDipping) {
        setSoakProgress((p) => Math.min(mordantApplied ? 100 : 88, p + 0.95));
      }
      if (isStirring) {
        setEvenness((e) => Math.min(100, e + 1.4));
        setSoakProgress((p) => Math.min(mordantApplied ? 100 : 92, p + 0.55));
      }
    }, 45);
    return () => window.clearInterval(id);
  }, [isDipping, isStirring, mordantApplied]);

  // Real-time capillary silk dyeing canvas animation
  useEffect(() => {
    let rafId = 0;
    const renderCloth = () => {
      animPhaseRef.current += 0.04;
      const t = animPhaseRef.current;
      const canvas = clothCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          // 1. Base Cream White Raw Silk Cloth Silhouette (gentle swaying ribbon)
          ctx.save();
          ctx.beginPath();
          const topX = w * 0.24;
          const clothW = w * 0.52;
          const sway = isStirring ? Math.sin(t * 3.2) * 8 : Math.sin(t * 0.9) * 2.5;
          const dipOffset = isDipping ? 18 : 0;

          ctx.moveTo(topX, 24);
          ctx.lineTo(topX + clothW, 24);
          ctx.bezierCurveTo(
            topX + clothW + sway,
            h * 0.45,
            topX + clothW - sway * 0.7,
            h * 0.72,
            topX + clothW + sway * 0.5,
            h * 0.8 + dipOffset,
          );
          ctx.lineTo(topX + sway * 0.5, h * 0.8 + dipOffset);
          ctx.bezierCurveTo(
            topX - sway * 0.7,
            h * 0.72,
            topX + sway,
            h * 0.45,
            topX,
            24,
          );
          ctx.closePath();
          ctx.clip();

          // Raw cream silk base
          ctx.fillStyle = '#f8f2e4';
          ctx.fillRect(0, 0, w, h);

          // Subtle silk weave horizontal/vertical sheen
          ctx.strokeStyle = 'rgba(210, 196, 168, 0.22)';
          ctx.lineWidth = 1;
          for (let y = 26; y < h; y += 5) {
            ctx.beginPath();
            ctx.moveTo(topX - 20, y);
            ctx.lineTo(topX + clothW + 20, y);
            ctx.stroke();
          }

          // 2. Progressive Natural Dye Capillary Creep from bottom up!
          const soakFrac = Math.min(1, soakProgress / 100);
          const dyeTopY = h * (0.88 - soakFrac * 0.84);
          const grad = ctx.createLinearGradient(0, dyeTopY - 42, 0, h * 0.88);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(0.28, `${dyeMeta.hex}66`);
          grad.addColorStop(0.62, `${dyeMeta.hex}cc`);
          grad.addColorStop(1, dyeMeta.liquidHex);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 8) {
            const wave =
              Math.sin(x * 0.045 + t * 1.4) * (10 - (evenness / 100) * 6) +
              Math.cos(x * 0.09 - t) * 4;
            ctx.lineTo(x, dyeTopY + wave);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fill();

          // Organic wet dye blooms across soaked cloth
          const bloomCount = Math.floor(soakFrac * 14);
          for (let i = 0; i < bloomCount; i++) {
            const bx = topX + ((i * 37) % Math.max(40, clothW));
            const by = dyeTopY + 25 + ((i * 53) % Math.max(30, h * 0.72 - dyeTopY));
            const br = 24 + (i % 4) * 10;
            const bGrad = ctx.createRadialGradient(bx, by, 2, bx, by, br);
            bGrad.addColorStop(0, `${dyeMeta.liquidHex}55`);
            bGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = bGrad;
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
          }

          // Vertical silk fold highlights
          const sheenGrad = ctx.createLinearGradient(topX, 0, topX + clothW, 0);
          sheenGrad.addColorStop(0, 'rgba(0,0,0,0.1)');
          sheenGrad.addColorStop(0.28, 'rgba(255,255,255,0.22)');
          sheenGrad.addColorStop(0.52, 'rgba(0,0,0,0.06)');
          sheenGrad.addColorStop(0.76, 'rgba(255,255,255,0.18)');
          sheenGrad.addColorStop(1, 'rgba(0,0,0,0.14)');
          ctx.fillStyle = sheenGrad;
          ctx.fillRect(topX - 16, 0, clothW + 32, h);

          ctx.restore();

          // 3. Wooden Bamboo Drying Rod at Top
          ctx.fillStyle = '#8b5e34';
          ctx.beginPath();
          ctx.roundRect(topX - 24, 14, clothW + 48, 12, 6);
          ctx.fill();
          ctx.strokeStyle = '#d9b16d';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // 4. Steaming Onggi Dye Bath Vat at Bottom
          const vatY = h * 0.78;
          ctx.fillStyle = '#3d2417';
          ctx.beginPath();
          ctx.ellipse(w / 2, vatY + 26, w * 0.38, 34, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#5c3823';
          ctx.beginPath();
          ctx.ellipse(w / 2, vatY, w * 0.36, 20, 0, 0, Math.PI * 2);
          ctx.fill();

          // Shimmering Dye Liquid inside Vat
          ctx.fillStyle = dyeMeta.liquidHex;
          ctx.beginPath();
          ctx.ellipse(w / 2, vatY + 2, w * 0.31, 14, 0, 0, Math.PI * 2);
          ctx.fill();

          // Liquid ripples
          ctx.strokeStyle = 'rgba(255, 250, 236, 0.35)';
          ctx.lineWidth = 1.5;
          const rippleR = (t * 14) % 44;
          ctx.beginPath();
          ctx.ellipse(w / 2, vatY + 2, 16 + rippleR * 1.4, 4 + rippleR * 0.2, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      rafId = requestAnimationFrame(renderCloth);
    };
    rafId = requestAnimationFrame(renderCloth);
    return () => cancelAnimationFrame(rafId);
  }, [dyeMeta.hex, dyeMeta.liquidHex, evenness, isDipping, isStirring, soakProgress]);

  const handleSelectDye = (did: DyeColorId) => {
    setSelectedDye(did);
    setSoakProgress(8);
    setEvenness(60);
    setMordantApplied(false);
  };

  const handleApplyMordant = () => {
    setMordantApplied(true);
    setEvenness(100);
    setSoakProgress(100);
  };

  const readyToFinish = soakProgress >= 92 && evenness >= 80;

  return (
    <div className="grid items-center gap-6 lg:grid-cols-[380px_1fr]">
      {/* Left: Live Capillary Silk Dyeing Canvas */}
      <div className="flex flex-col items-center rounded-2xl border border-[#e5b869]/30 bg-[#17120e] p-4">
        <canvas
          ref={clothCanvasRef}
          width={340}
          height={340}
          className="h-[300px] w-[300px] sm:h-[340px] sm:w-[340px] rounded-xl"
        />
        <div className="mt-2 flex items-center gap-4 text-xs tabular-nums text-[#e6dac6]">
          <span>
            물듦 정도: <strong className="text-[#ffe29e]">{Math.round(soakProgress)}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            고른 결: <strong className="text-[#9ae6a8]">{Math.round(evenness)}%</strong>
          </span>
        </div>
      </div>

      {/* Right: Dye Palette, Immersion Controls & Progression */}
      <div className="space-y-4">
        {/* Dye Selection */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-4">
          <div className="mb-2 text-xs font-semibold text-[#f4d793]">
            1. 천연 염색 물감 고르기
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(Object.keys(DYE_COLORS) as DyeColorId[]).map((did) => {
              const d = DYE_COLORS[did];
              const selected = selectedDye === did;
              return (
                <button
                  key={did}
                  type="button"
                  onClick={() => handleSelectDye(did)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-[#e5b869] bg-[#e5b869]/20 text-white'
                      : 'border-white/12 bg-black/30 text-[#d8ccb8] hover:border-white/30'
                  }`}
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-full border border-white/40"
                    style={{ backgroundColor: d.hex }}
                  />
                  <div className="text-left">
                    <div>{d.nameKo}</div>
                    <div className="text-[10px] opacity-75">{d.botanicalKo}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage Guidance & Dual Bars */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-4 space-y-3">
          <div>
            <h3 className="font-joseon text-base font-bold text-[#ffe29e]">
              {currentStage.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#dfd3bf]">{currentStage.desc}</p>
          </div>

          <div className="space-y-2">
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-[#cbbda8] tabular-nums">
                <span>비단 천 스며들기 ({dyeMeta.nameKo})</span>
                <span>{Math.round(soakProgress)}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-black/45">
                <div
                  className="h-full transition-all duration-100"
                  style={{ width: `${soakProgress}%`, backgroundColor: dyeMeta.hex }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px] text-[#cbbda8] tabular-nums">
                <span>얼룩 없이 고른 결</span>
                <span>{Math.round(evenness)}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/45">
                <div
                  className="h-full bg-[#7ed696] transition-all duration-100"
                  style={{ width: `${evenness}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onPointerDown={() => setIsDipping(true)}
            onPointerUp={() => setIsDipping(false)}
            onPointerLeave={() => setIsDipping(false)}
            onPointerCancel={() => setIsDipping(false)}
            className="flex items-center gap-1.5 rounded-xl border border-[#e5b869] bg-[#362818] px-4 py-2.5 text-xs font-bold text-[#ffe5a3] active:scale-95"
          >
            <Droplets className="h-4 w-4 text-[#e5b869]" />
            <span>비단 천 깊이 담그기 (꾹 누르기)</span>
          </button>

          <button
            type="button"
            onPointerDown={() => setIsStirring(true)}
            onPointerUp={() => setIsStirring(false)}
            onPointerLeave={() => setIsStirring(false)}
            onPointerCancel={() => setIsStirring(false)}
            className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/35 px-4 py-2.5 text-xs font-bold text-[#f3e6cf] hover:border-[#e5b869] active:scale-95"
          >
            <span>나무 막대로 고루 치대기 (꾹 누르기)</span>
          </button>

          {soakProgress >= 75 && !mordantApplied && (
            <button
              type="button"
              onClick={handleApplyMordant}
              className="flex items-center gap-1.5 rounded-xl bg-[#4f8b62] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#5ca071]"
            >
              <Sparkles className="h-4 w-4" />
              <span>백반 매염으로 색 고정하기!</span>
            </button>
          )}

          {readyToFinish && (
            <button
              type="button"
              onClick={onFinishDyeing}
              className="flex items-center gap-1.5 rounded-xl bg-[#e5b869] px-5 py-2.5 text-xs font-bold text-[#1d150f] hover:bg-[#f2cc7c]"
            >
              <Check className="h-4 w-4" />
              <span>고운 {dyeMeta.nameKo} 비단필 완성!</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
