import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, Check, ChevronRight, Eraser, Eye, EyeOff, RotateCcw } from 'lucide-react';
import {
  ALL_HANGUL_CHARS,
  HANGUL_CONSONANTS,
  HANGUL_VOWELS,
} from '../game/hangulData';

interface HangulWritingBoardProps {
  onCharacterStamped?: (char: string) => void;
  onFinishBook: () => void;
}

const CANVAS_SIZE = 380;

export const HangulWritingBoard: React.FC<HangulWritingBoardProps> = ({
  onCharacterStamped,
  onFinishBook,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [inkColor, setInkColor] = useState<'#1b1612' | '#a62c27'>('#1b1612');
  const [masteredChars, setMasteredChars] = useState<Set<string>>(() => new Set());
  const [accuracy, setAccuracy] = useState<number>(0);
  const [hasDrawn, setHasDrawn] = useState<boolean>(false);
  const [strokeCount, setStrokeCount] = useState<number>(0);
  const [justStamped, setJustStamped] = useState<boolean>(false);

  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetMaskRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const currentMeta = ALL_HANGUL_CHARS[selectedIndex] ?? ALL_HANGUL_CHARS[0];

  // Build invisible target glyph hitmask whenever character changes
  useEffect(() => {
    let mask = targetMaskRef.current;
    if (!mask) {
      mask = document.createElement('canvas');
      mask.width = CANVAS_SIZE;
      mask.height = CANVAS_SIZE;
      targetMaskRef.current = mask;
    }
    const ctx = mask.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.fillStyle = '#000000';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 28;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.font = '700 250px "Noto Serif KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(currentMeta.char, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 8);
    ctx.fillText(currentMeta.char, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 8);
  }, [currentMeta.char]);

  const clearBoard = useCallback(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    setAccuracy(0);
    setHasDrawn(false);
    setStrokeCount(0);
    setJustStamped(false);
  }, []);

  useEffect(() => {
    clearBoard();
  }, [selectedIndex, clearBoard]);

  const evaluateTracing = useCallback(() => {
    const drawCanvas = drawCanvasRef.current;
    const maskCanvas = targetMaskRef.current;
    if (!drawCanvas || !maskCanvas) return 0;

    const dCtx = drawCanvas.getContext('2d', { willReadFrequently: true });
    const mCtx = maskCanvas.getContext('2d', { willReadFrequently: true });
    if (!dCtx || !mCtx) return 0;

    const dData = dCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;
    const mData = mCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;

    let targetPixels = 0;
    let coveredTarget = 0;
    let totalInk = 0;
    let outsideInk = 0;

    // Sample every 4px stride for crisp, instantaneous evaluation
    for (let y = 0; y < CANVAS_SIZE; y += 4) {
      for (let x = 0; x < CANVAS_SIZE; x += 4) {
        const idx = (y * CANVAS_SIZE + x) * 4 + 3;
        const isTarget = mData[idx] > 40;
        const isInk = dData[idx] > 40;
        if (isTarget) {
          targetPixels++;
          if (isInk) coveredTarget++;
        }
        if (isInk) {
          totalInk++;
          if (!isTarget) outsideInk++;
        }
      }
    }

    if (targetPixels === 0 || totalInk < 8) return 0;
    const coverageRatio = Math.min(1, coveredTarget / (targetPixels * 0.52));
    const precisionPenalty = Math.max(0.35, 1 - (outsideInk / Math.max(1, totalInk)) * 0.65);
    const score = Math.round(Math.min(100, coverageRatio * precisionPenalty * 100));
    setAccuracy(score);

    if (score >= 65) {
      setMasteredChars((prev) => {
        if (prev.has(currentMeta.char)) return prev;
        const next = new Set(prev);
        next.add(currentMeta.char);
        return next;
      });
      if (!justStamped) {
        setJustStamped(true);
        onCharacterStamped?.(currentMeta.char);
      }
    }
    return score;
  }, [currentMeta.char, justStamped, onCharacterStamped]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    lastPtRef.current = pt;
    setHasDrawn(true);
    setStrokeCount((s) => s + 1);

    const ctx = drawCanvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPtRef.current) return;
    const pt = getCanvasPoint(e);
    const ctx = drawCanvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPtRef.current = null;
    evaluateTracing();
  };

  const handleStampAndNext = () => {
    if (hasDrawn) {
      setMasteredChars((prev) => {
        const next = new Set(prev);
        next.add(currentMeta.char);
        return next;
      });
      if (!justStamped) {
        onCharacterStamped?.(currentMeta.char);
      }
    }
    setSelectedIndex((idx) => (idx + 1) % ALL_HANGUL_CHARS.length);
  };

  const masteredConsonants = useMemo(
    () => HANGUL_CONSONANTS.filter((c) => masteredChars.has(c.char)).length,
    [masteredChars],
  );
  const masteredVowels = useMemo(
    () => HANGUL_VOWELS.filter((v) => masteredChars.has(v.char)).length,
    [masteredChars],
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[400px_1fr]">
      {/* Left: Large Hanji Brush Writing Canvas */}
      <div className="flex flex-col items-center">
        <div className="relative w-[310px] h-[310px] sm:w-[380px] sm:h-[380px] overflow-hidden rounded-2xl border-4 border-[#8e6734] bg-[#fbf4e4] shadow-[inset_0_2px_20px_rgba(92,62,25,0.16)] select-none">
          {/* Traditional 4-quadrant calligraphy grid */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 380 380"
          >
            <rect
              x="14"
              y="14"
              width="352"
              height="352"
              fill="none"
              stroke="#c9b48d"
              strokeWidth="2"
            />
            <line
              x1="190"
              y1="14"
              x2="190"
              y2="366"
              stroke="#d5c29f"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <line
              x1="14"
              y1="190"
              x2="366"
              y2="190"
              stroke="#d5c29f"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
          </svg>

          {/* Large Translucent Guide Character */}
          {showGuide && (
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center font-joseon font-bold text-[#2b2016]/16"
              style={{ fontSize: '245px', lineHeight: 1 }}
            >
              {currentMeta.char}
            </div>
          )}

          {/* Active Brush Drawing Canvas */}
          <canvas
            ref={drawCanvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative z-10 h-full w-full touch-none cursor-crosshair"
          />

          {/* Top-left subtle stamp indicator when >=65% */}
          {justStamped && (
            <div className="pointer-events-none absolute right-4 top-4 z-20 flex h-14 w-14 flex-col items-center justify-center rounded-lg border-2 border-[#b83732] bg-[#f9ede8]/95 text-[#b83732] shadow">
              <span className="font-joseon text-base font-bold leading-none">參</span>
              <span className="text-[10px] font-bold">참잘함</span>
            </div>
          )}
        </div>

        {/* Canvas Brush Controls */}
        <div className="mt-3 flex w-full max-w-[380px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setInkColor('#1b1612')}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                inkColor === '#1b1612'
                  ? 'border-[#e5b869] bg-[#2a221c] text-white'
                  : 'border-white/15 bg-black/30 text-[#cbbda8]'
              }`}
            >
              먹물
            </button>
            <button
              type="button"
              onClick={() => setInkColor('#a62c27')}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                inkColor === '#a62c27'
                  ? 'border-[#e5b869] bg-[#6e1f1b] text-white'
                  : 'border-white/15 bg-black/30 text-[#cbbda8]'
              }`}
            >
              주묵(붉은붓)
            </button>
            <button
              type="button"
              onClick={() => setShowGuide((g) => !g)}
              className="flex items-center gap-1 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1.5 text-xs font-medium text-[#e3d6c1] hover:border-[#e5b869]/60"
            >
              {showGuide ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>본보기</span>
            </button>
          </div>

          <button
            type="button"
            onClick={clearBoard}
            className="flex items-center gap-1 rounded-lg border border-white/15 bg-black/30 px-3 py-1.5 text-xs font-semibold text-[#f3e6cf] hover:border-[#e5b869]"
          >
            <Eraser className="h-3.5 w-3.5 text-[#e5b869]" />
            <span>지우고 다시 쓰기</span>
          </button>
        </div>
      </div>

      {/* Right: Character Details, Accuracy Gauge, Full 24-Char Picker (ㄱ~ㅎ / ㅏ~ㅣ) */}
      <div className="flex flex-col justify-between gap-4">
        <div className="space-y-3">
          {/* Current Character Card */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#241d17] p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-[#e5b869] bg-[#17120e] font-joseon text-4xl font-bold text-[#ffe39c]">
                {currentMeta.char}
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <h3 className="font-joseon text-lg font-bold text-white">
                    {currentMeta.nameKo} ({currentMeta.char})
                  </h3>
                  <span className="text-xs text-[#e5b869]">
                    소리 [{currentMeta.soundKo}] · {currentMeta.strokes}획
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#dfd3bf]">
                  훈민정음 원리: {currentMeta.originKo}
                </p>
              </div>
            </div>

            <div className="text-right text-xs tabular-nums">
              <div className="text-[#cbbda8]">필사 정확도</div>
              <div
                className={`text-lg font-bold ${
                  accuracy >= 65 ? 'text-[#8ce6a0]' : 'text-[#f6d388]'
                }`}
              >
                {accuracy}%
              </div>
            </div>
          </div>

          {/* Consonants 14 (ㄱ~ㅎ) */}
          <div className="rounded-xl border border-white/10 bg-[#211a14] p-3.5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-joseon font-bold text-[#f4d793]">
                자음 14자 (ㄱ ~ ㅎ)
              </span>
              <span className="tabular-nums text-[#cbbda8]">
                연습 도장 {masteredConsonants}/14
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {HANGUL_CONSONANTS.map((item) => {
                const idx = ALL_HANGUL_CHARS.findIndex((c) => c.char === item.char);
                const selected = selectedIndex === idx;
                const done = masteredChars.has(item.char);
                return (
                  <button
                    key={item.char}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`relative flex h-10 items-center justify-center rounded-lg border font-joseon text-base font-bold transition-colors ${
                      selected
                        ? 'border-[#e5b869] bg-[#e5b869] text-[#1c150f]'
                        : done
                          ? 'border-[#6fb87e]/60 bg-[#233a27] text-[#dfffe5]'
                          : 'border-white/12 bg-black/30 text-[#f2e6d3] hover:border-[#e5b869]/60'
                    }`}
                  >
                    <span>{item.char}</span>
                    {done && !selected && (
                      <Check className="absolute right-0.5 top-0.5 h-2.5 w-2.5 text-[#8ce6a0]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vowels 10 (ㅏ~ㅣ) */}
          <div className="rounded-xl border border-white/10 bg-[#211a14] p-3.5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-joseon font-bold text-[#f4d793]">
                모음 10자 (ㅏ ~ ㅣ)
              </span>
              <span className="tabular-nums text-[#cbbda8]">
                연습 도장 {masteredVowels}/10
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
              {HANGUL_VOWELS.map((item) => {
                const idx = ALL_HANGUL_CHARS.findIndex((c) => c.char === item.char);
                const selected = selectedIndex === idx;
                const done = masteredChars.has(item.char);
                return (
                  <button
                    key={item.char}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`relative flex h-10 items-center justify-center rounded-lg border font-joseon text-base font-bold transition-colors ${
                      selected
                        ? 'border-[#e5b869] bg-[#e5b869] text-[#1c150f]'
                        : done
                          ? 'border-[#6fb87e]/60 bg-[#233a27] text-[#dfffe5]'
                          : 'border-white/12 bg-black/30 text-[#f2e6d3] hover:border-[#e5b869]/60'
                    }`}
                  >
                    <span>{item.char}</span>
                    {done && !selected && (
                      <Check className="absolute right-0.5 top-0.5 h-2.5 w-2.5 text-[#8ce6a0]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-3">
          <div className="text-xs text-[#cbbda8] tabular-nums">
            {hasDrawn
              ? `획 ${strokeCount}번 작성됨 · 완료 글자 ${masteredChars.size}/24자`
              : '왼쪽 한지 화판 위 글자 본을 따라 마우스나 손가락으로 붓글씨를 써 보세요!'}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={clearBoard}
              className="flex items-center gap-1 rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-xs font-medium text-[#e8dcc8] hover:border-white/35"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>초기화</span>
            </button>

            <button
              type="button"
              onClick={handleStampAndNext}
              className="flex items-center gap-1 rounded-lg border border-[#e5b869] bg-[#362818] px-3.5 py-2 text-xs font-bold text-[#ffe5a3] hover:bg-[#493621]"
            >
              <span>{hasDrawn ? '도장 찍고 다음 글자' : '다음 글자로'}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              disabled={masteredChars.size === 0 && !hasDrawn}
              onClick={onFinishBook}
              className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold ${
                masteredChars.size > 0 || hasDrawn
                  ? 'bg-[#e5b869] text-[#1d150f] hover:bg-[#f2cc7c]'
                  : 'cursor-not-allowed bg-white/10 text-white/40'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              <span>훈민정음 필사본 완성!</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
