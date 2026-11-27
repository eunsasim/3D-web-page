import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Eraser, Palette, Sparkles, Stamp } from 'lucide-react';

interface MinhwaPaintingBoardProps {
  onStrokeSound?: () => void;
  onFinishMinhwa: () => void;
}

interface MineralPigment {
  id: string;
  nameKo: string;
  roleKo: string;
  hex: string;
}

const MINERAL_PIGMENTS: MineralPigment[] = [
  { id: 'yeonji', nameKo: '연지 진홍', roleKo: '꽃잎 속빛', hex: '#c83457' },
  { id: 'salgu', nameKo: '산호 분홍', roleKo: '겉꽃잎', hex: '#f08ea8' },
  { id: 'chija', nameKo: '치자 황금', roleKo: '꽃술·나비', hex: '#e6b132' },
  { id: 'seokrok', nameKo: '석록 초록', roleKo: '모란 잎', hex: '#3d7c50' },
  { id: 'jjok', nameKo: '쪽빛 회청', roleKo: '괴석 바위', hex: '#3c5e7d' },
  { id: 'meok', nameKo: '송연 먹색', roleKo: '세필 잎맥', hex: '#261d17' },
];

const BRUSH_SIZES = [
  { id: 'fine', label: '세필', radius: 5 },
  { id: 'medium', label: '중필', radius: 13 },
  { id: 'broad', label: '대필', radius: 22 },
] as const;

const MINHWA_STEPS = [
  { id: 'salgu', label: '1. 산호 분홍으로 모란 겉꽃잎 채우기' },
  { id: 'yeonji', label: '2. 연지 진홍으로 꽃잎 안쪽 명암 넣기' },
  { id: 'chija', label: '3. 치자 황금으로 가운데 꽃술·나비 찍기' },
  { id: 'seokrok', label: '4. 석록 초록으로 탐스러운 잎사귀 칠하기' },
  { id: 'jjok', label: '5. 쪽빛 괴석 바위 칠하고 왕실 낙관 찍기' },
];

function drawHanjiBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#fcf6e8');
  bg.addColorStop(0.65, '#f7ecd3');
  bg.addColorStop(1, '#efe0be');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle mulberry paper fiber flecks
  ctx.save();
  for (let i = 0; i < 160; i++) {
    const fx = ((i * 73) % (w - 16)) + 8;
    const fy = ((i * 109) % (h - 16)) + 8;
    const angle = (i * 0.8) % Math.PI;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(182, 152, 108, 0.14)' : 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(angle) * 7, fy + Math.sin(angle) * 7);
    ctx.stroke();
  }
  ctx.restore();
}

export const MinhwaPaintingBoard: React.FC<MinhwaPaintingBoardProps> = ({
  onStrokeSound,
  onFinishMinhwa,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const strokeTickRef = useRef<number>(0);

  const [selectedPigment, setSelectedPigment] = useState<string>('salgu');
  const [brushSize, setBrushSize] = useState<number>(13);
  const [usedPigments, setUsedPigments] = useState<Set<string>>(() => new Set());
  const [strokeCount, setStrokeCount] = useState<number>(0);
  const [sealStamped, setSealStamped] = useState<boolean>(false);

  const activePigment =
    MINERAL_PIGMENTS.find((p) => p.id === selectedPigment) ?? MINERAL_PIGMENTS[0];

  const resetCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawHanjiBackground(ctx, canvas.width, canvas.height);
    setUsedPigments(new Set());
    setStrokeCount(0);
    setSealStamped(false);
  }, []);

  useEffect(() => {
    resetCanvas();
  }, [resetCanvas]);

  const applySoftUnderwash = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    // Main Peony soft wash
    const p1 = ctx.createRadialGradient(178, 152, 10, 178, 152, 68);
    p1.addColorStop(0, 'rgba(200, 52, 87, 0.28)');
    p1.addColorStop(0.55, 'rgba(240, 142, 168, 0.26)');
    p1.addColorStop(1, 'rgba(240, 142, 168, 0)');
    ctx.fillStyle = p1;
    ctx.beginPath();
    ctx.arc(178, 152, 68, 0, Math.PI * 2);
    ctx.fill();

    // Side Peony soft wash
    const p2 = ctx.createRadialGradient(284, 98, 6, 284, 98, 46);
    p2.addColorStop(0, 'rgba(200, 52, 87, 0.24)');
    p2.addColorStop(0.6, 'rgba(240, 142, 168, 0.22)');
    p2.addColorStop(1, 'rgba(240, 142, 168, 0)');
    ctx.fillStyle = p2;
    ctx.beginPath();
    ctx.arc(284, 98, 46, 0, Math.PI * 2);
    ctx.fill();

    // Leaves wash
    const leafSpots = [
      [104, 194, 42],
      [252, 198, 44],
      [152, 238, 38],
      [226, 128, 32],
    ];
    for (const [lx, ly, lr] of leafSpots) {
      const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, lr);
      lg.addColorStop(0, 'rgba(61, 124, 80, 0.24)');
      lg.addColorStop(1, 'rgba(61, 124, 80, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rock wash
    const rg = ctx.createRadialGradient(328, 248, 8, 328, 248, 56);
    rg.addColorStop(0, 'rgba(60, 94, 125, 0.24)');
    rg.addColorStop(1, 'rgba(60, 94, 125, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(328, 248, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    setStrokeCount((c) => c + 12);
    onStrokeSound?.();
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const paintBrushSegment = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer translucent water-spread halo
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = activePigment.hex;
    ctx.lineWidth = brushSize * 1.42;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    // Core mineral pigment stroke
    ctx.globalAlpha = selectedPigment === 'meok' ? 0.8 : 0.46;
    ctx.strokeStyle = activePigment.hex;
    ctx.lineWidth = brushSize;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPtRef.current = pt;
    paintBrushSegment(pt, { x: pt.x + 0.4, y: pt.y + 0.4 });
    setStrokeCount((c) => c + 1);
    setUsedPigments((prev) => {
      if (prev.has(selectedPigment)) return prev;
      const next = new Set(prev);
      next.add(selectedPigment);
      return next;
    });
    onStrokeSound?.();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPtRef.current) return;
    const pt = getCanvasPoint(e);
    paintBrushSegment(lastPtRef.current, pt);
    lastPtRef.current = pt;
    strokeTickRef.current += 1;
    if (strokeTickRef.current % 3 === 0) {
      setStrokeCount((c) => c + 1);
    }
  };

  const handlePointerEnd = () => {
    isDrawingRef.current = false;
    lastPtRef.current = null;
  };

  const handleStampSeal = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.fillStyle = '#b42b26';
        ctx.strokeStyle = '#7e1a17';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(22, 240, 32, 46, 3);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fdf3dc';
        ctx.font = 'bold 11px serif';
        ctx.textAlign = 'center';
        ctx.fillText('公', 38, 255);
        ctx.fillText('主', 38, 268);
        ctx.fillText('印', 38, 281);
        ctx.restore();
      }
    }
    setSealStamped(true);
    onStrokeSound?.();
  };

  const progressPct = Math.min(100, Math.round((strokeCount / 45) * 85 + (sealStamped ? 15 : 0)));
  const canStamp = strokeCount >= 14;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[440px_1fr]">
      {/* Left: Framed Hanji Painting Canvas + Crisp Peony Ink Underdrawing */}
      <div className="flex flex-col items-center">
        <div className="rounded-2xl border-[8px] border-[#52351b] bg-[#2a1a0d] p-2 shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
          <div className="relative h-[310px] w-[400px] max-w-full overflow-hidden rounded border-2 border-[#c89a54]">
            <canvas
              ref={canvasRef}
              width={400}
              height={310}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerLeave={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className="block h-full w-full touch-none cursor-crosshair"
            />

            {/* Crisp Museum-Quality Peony Minhwa Ink Line-Art Overlay */}
            <svg
              viewBox="0 0 400 310"
              className="pointer-events-none absolute inset-0 h-full w-full mix-blend-multiply"
            >
              {/* Scholar's Garden Rock (괴석) */}
              <g stroke="#281e17" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M276 306 C272 278, 288 242, 314 234 C324 220, 354 202, 378 214 C394 224, 396 276, 392 306 Z" />
                <path d="M294 294 C300 272, 314 260, 336 264 C350 266, 356 286, 344 298" strokeWidth="1.3" />
                <path d="M312 246 Q334 238 354 248 M342 224 Q362 232 374 252" strokeWidth="1.1" />
              </g>

              {/* Main Stems & Twigs */}
              <g stroke="#2b2017" strokeWidth="2.4" fill="none" strokeLinecap="round">
                <path d="M180 306 Q178 242 178 192" />
                <path d="M179 258 Q144 234 114 202" strokeWidth="1.9" />
                <path d="M179 242 Q226 218 260 198" strokeWidth="1.9" />
                <path d="M214 218 Q254 166 282 126" strokeWidth="1.8" />
                <path d="M150 226 Q116 146 96 98" strokeWidth="1.6" />
              </g>

              {/* Peony Serrated Leaves + Veins */}
              <g stroke="#241c15" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                {/* Left Leaf Cluster */}
                <path d="M114 202 C92 184, 72 188, 62 206 C76 218, 96 216, 114 202 Z" />
                <path d="M112 202 Q88 200 68 205" strokeWidth="1" />
                <path d="M126 196 C106 168, 88 158, 74 166 C82 186, 100 196, 126 196 Z" />
                <path d="M122 194 Q102 178 82 169" strokeWidth="1" />
                {/* Right Leaf Cluster */}
                <path d="M260 198 C280 176, 306 178, 316 196 C300 212, 278 212, 260 198 Z" />
                <path d="M262 198 Q288 194 310 196" strokeWidth="1" />
                <path d="M242 206 C250 226, 264 242, 282 240 C278 220, 262 208, 242 206 Z" />
                <path d="M245 208 Q262 224 277 236" strokeWidth="1" />
                {/* Upper Mid Leaves */}
                <path d="M236 146 C214 126, 206 112, 214 102 C230 108, 238 124, 236 146 Z" />
                <path d="M152 246 C134 256, 114 268, 108 282 C128 282, 144 268, 152 246 Z" />
              </g>

              {/* Hero Blooming Royal Peony (Center) */}
              <g stroke="#231912" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                {/* Outer Ring Petals (8 ruffled petals) */}
                <path d="M178 118 C156 84, 198 78, 178 118" />
                <path d="M168 120 C134 86, 114 114, 142 138" />
                <path d="M188 120 C222 86, 242 114, 214 138" />
                <path d="M138 138 C102 124, 98 164, 134 168" />
                <path d="M218 138 C254 124, 258 164, 222 168" />
                <path d="M134 166 C108 188, 136 216, 166 196" />
                <path d="M222 166 C248 188, 220 216, 190 196" />
                <path d="M162 194 C168 224, 190 224, 196 194" />

                {/* Middle Cupping Petals */}
                <path d="M156 134 C142 110, 172 100, 178 124" />
                <path d="M200 134 C214 110, 184 100, 178 124" />
                <path d="M144 152 C134 176, 158 192, 174 176" />
                <path d="M212 152 C222 176, 198 192, 182 176" />
                <path d="M158 182 C172 198, 186 198, 198 182" />

                {/* Inner Ruffles */}
                <path d="M160 144 C156 126, 174 122, 178 134 C182 122, 200 126, 196 144" />
                <path d="M158 158 C164 172, 192 172, 198 158" />

                {/* Delicate Stamen Dots */}
                <circle cx="178" cy="148" r="10" strokeDasharray="2 2.5" strokeWidth="1.2" />
                <circle cx="173" cy="145" r="1.3" fill="#231912" />
                <circle cx="183" cy="145" r="1.3" fill="#231912" />
                <circle cx="178" cy="141" r="1.3" fill="#231912" />
                <circle cx="175" cy="152" r="1.3" fill="#231912" />
                <circle cx="182" cy="152" r="1.3" fill="#231912" />
              </g>

              {/* Secondary Side Peony (Upper Right) */}
              <g stroke="#231912" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M284 74 C264 52, 248 76, 266 94" />
                <path d="M284 74 C304 52, 322 76, 302 94" />
                <path d="M262 94 C244 106, 258 132, 282 124" />
                <path d="M306 94 C324 106, 310 132, 286 124" />
                <path d="M270 96 C272 78, 296 78, 298 96 C296 112, 272 112, 270 96 Z" />
                <circle cx="284" cy="94" r="5" strokeDasharray="1.8 2" strokeWidth="1.1" />
              </g>

              {/* Peony Bud (Upper Left) */}
              <g stroke="#231912" strokeWidth="1.4" fill="none" strokeLinecap="round">
                <path d="M96 98 C84 82, 86 64, 96 58 C106 64, 108 82, 96 98 Z" />
                <path d="M90 94 C80 96, 76 86, 84 78" />
                <path d="M102 94 C112 96, 116 86, 108 78" />
              </g>

              {/* Fluttering Minhwa Butterfly Above Hero Peony */}
              <g stroke="#231912" strokeWidth="1.2" fill="none" strokeLinecap="round">
                <path d="M126 52 C110 38, 104 56, 122 62" />
                <path d="M132 52 C148 38, 154 56, 136 62" />
                <path d="M124 62 C114 66, 116 76, 126 68" />
                <path d="M134 62 C144 66, 142 76, 132 68" />
                <line x1="129" y1="50" x2="129" y2="68" strokeWidth="1.6" />
                <path d="M128 50 Q124 42 120 43 M130 50 Q134 42 138 43" strokeWidth="0.9" />
              </g>
            </svg>
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-3 text-xs text-[#d9ccb7] tabular-nums">
          <span>
            채색 완성도: <strong className="text-[#ffe29e]">{progressPct}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>붓터치 {strokeCount}회</span>
          <span aria-hidden="true">·</span>
          <span className={sealStamped ? 'font-bold text-[#ff8f85]' : 'text-[#cbbda8]'}>
            {sealStamped ? '왕실 낙관 찍힘' : '낙관 찍기 대기'}
          </span>
        </div>
      </div>

      {/* Right: Stone Pigments, Brush Sizes & Guided Peony Minhwa Steps */}
      <div className="space-y-3.5">
        {/* Mineral Pigments */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#f4d793]">
            <span className="flex items-center gap-1.5">
              <Palette className="h-3.5 w-3.5" />
              1. 조선 석채(천연 돌물감) 고르기
            </span>
            <span className="text-[11px] font-normal text-[#cbbda8]">
              한지 위를 붓으로 문질러 곱게 칠해보세요
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {MINERAL_PIGMENTS.map((pig) => {
              const active = selectedPigment === pig.id;
              return (
                <button
                  key={pig.id}
                  type="button"
                  onClick={() => setSelectedPigment(pig.id)}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'border-[#e5b869] bg-[#e5b869]/20 text-white'
                      : 'border-white/12 bg-black/30 text-[#d8ccb8] hover:border-white/30'
                  }`}
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-full border border-white/40"
                    style={{ backgroundColor: pig.hex }}
                  />
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{pig.nameKo}</div>
                    <div className="truncate text-[10px] opacity-75">{pig.roleKo}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Brush Sizes + Helper */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#231b15] px-3.5 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-[#d6c9b4]">붓 굵기:</span>
            {BRUSH_SIZES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBrushSize(b.radius)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  brushSize === b.radius
                    ? 'border-[#e5b869] bg-[#e5b869] text-[#1c150f]'
                    : 'border-white/12 bg-black/30 text-[#dfd2be]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={applySoftUnderwash}
              className="flex items-center gap-1 rounded-lg border border-[#e5b869]/40 bg-[#322618] px-2.5 py-1 text-xs font-semibold text-[#ffe29e] hover:border-[#e5b869]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>연한 밑채색 살짝 깔기</span>
            </button>
            <button
              type="button"
              onClick={resetCanvas}
              className="flex items-center gap-1 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1 text-xs font-medium text-[#d6c9b4] hover:border-white/35"
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>지우기</span>
            </button>
          </div>
        </div>

        {/* 5-Stage Minhwa Guide */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-3.5">
          <div className="mb-2 text-xs font-semibold text-[#f4d793]">
            모란도(부귀화) 채색 길잡이
          </div>
          <ul className="space-y-1.5 text-xs">
            {MINHWA_STEPS.map((step) => {
              const done = usedPigments.has(step.id) && (step.id !== 'jjok' || sealStamped);
              return (
                <li
                  key={step.id}
                  className={`flex items-center gap-2 ${
                    done ? 'text-[#9ee3aa]' : 'text-[#cbbda8]'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                      done
                        ? 'border-[#64b978] bg-[#428853] text-white'
                        : 'border-white/20 bg-black/30 text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                  <span>{step.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Stamp & Finish */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={!canStamp || sealStamped}
            onClick={handleStampSeal}
            className="flex items-center gap-1.5 rounded-xl border border-[#e36c64] bg-[#4a1c19] px-4 py-2.5 text-xs font-bold text-[#ffd6d2] disabled:cursor-not-allowed disabled:opacity-45 hover:bg-[#5e2420]"
          >
            <Stamp className="h-4 w-4" />
            <span>
              {sealStamped
                ? '공주마마 낙관 찍기 완료!'
                : canStamp
                  ? '왼쪽 아래 왕실 낙관(도장) 찍기'
                  : '모란꽃을 조금 더 칠하면 낙관을 찍을 수 있어요'}
            </span>
          </button>

          {sealStamped && (
            <button
              type="button"
              onClick={onFinishMinhwa}
              className="flex items-center gap-1.5 rounded-xl bg-[#e5b869] px-5 py-2.5 text-xs font-bold text-[#1d150f] hover:bg-[#f2cc7c]"
            >
              <Check className="h-4 w-4" />
              <span>모란꽃 민화 족자 완성!</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
