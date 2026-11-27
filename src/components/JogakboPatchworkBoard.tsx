import React, { useMemo, useState } from 'react';
import { Check, Palette, Scissors, Sparkles } from 'lucide-react';

interface JogakboPatchworkBoardProps {
  onStitchSound?: () => void;
  onFinishJogakbo: () => void;
}

interface DyedClothSwatch {
  id: string;
  nameKo: string;
  botanicalKo: string;
  hex: string;
  grainHex: string;
  patternId: string;
}

const NATURAL_SWATCHES: DyedClothSwatch[] = [
  {
    id: 'jjok',
    nameKo: '쪽빛 비단',
    botanicalKo: '맑은 푸른 쪽풀',
    hex: '#285284',
    grainHex: '#4f7fb6',
    patternId: 'jogakbo-weave-jjok',
  },
  {
    id: 'honghwa',
    nameKo: '홍화빛 비단',
    botanicalKo: '붉은 잇꽃 연지',
    hex: '#cf5367',
    grainHex: '#ed8fa0',
    patternId: 'jogakbo-weave-honghwa',
  },
  {
    id: 'chija',
    nameKo: '치자빛 비단',
    botanicalKo: '황금 치자 열매',
    hex: '#e2a93b',
    grainHex: '#f8d27a',
    patternId: 'jogakbo-weave-chija',
  },
  {
    id: 'ssuk',
    nameKo: '쑥빛 비단',
    botanicalKo: '연초록 봄 쑥',
    hex: '#678c62',
    grainHex: '#93ba8e',
    patternId: 'jogakbo-weave-ssuk',
  },
  {
    id: 'sosaek',
    nameKo: '소색 명주',
    botanicalKo: '표백 않은 흰 명주',
    hex: '#f3ead7',
    grainHex: '#ffffff',
    patternId: 'jogakbo-weave-sosaek',
  },
];

interface JogakboPatch {
  id: string;
  labelKo: string;
  points: string;
  cx: number;
  cy: number;
  recommendedSwatchId: string;
}

interface JogakboSeam {
  id: string;
  labelKo: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface JogakboPatternDef {
  id: 'yeouiju' | 'lotus_window';
  titleKo: string;
  subtitleKo: string;
  patches: JogakboPatch[];
  seams: JogakboSeam[];
}

const JOGAKBO_PATTERNS: JogakboPatternDef[] = [
  {
    id: 'yeouiju',
    titleKo: '여의주보 오색 격자',
    subtitleKo: '복을 가운데 모으고 네 귀퉁이를 두른 전통 궁중 조각보',
    patches: [
      { id: 'p_center', labelKo: '가운데 복(福) 방석', points: '118,118 242,118 242,242 118,242', cx: 180, cy: 180, recommendedSwatchId: 'honghwa' },
      { id: 'p_top', labelKo: '위쪽 쪽빛 긴 조각', points: '118,32 242,32 242,118 118,118', cx: 180, cy: 75, recommendedSwatchId: 'chija' },
      { id: 'p_bottom', labelKo: '아래쪽 긴 조각', points: '118,242 242,242 242,328 118,328', cx: 180, cy: 285, recommendedSwatchId: 'jjok' },
      { id: 'p_left', labelKo: '왼쪽 긴 조각', points: '32,118 118,118 118,242 32,242', cx: 75, cy: 180, recommendedSwatchId: 'ssuk' },
      { id: 'p_right', labelKo: '오른쪽 긴 조각', points: '242,118 328,118 328,242 242,242', cx: 285, cy: 180, recommendedSwatchId: 'sosaek' },
      { id: 'p_tl', labelKo: '왼쪽 위 귀퉁이', points: '32,32 118,32 118,118 32,118', cx: 75, cy: 75, recommendedSwatchId: 'jjok' },
      { id: 'p_tr', labelKo: '오른쪽 위 귀퉁이', points: '242,32 328,32 328,118 242,118', cx: 285, cy: 75, recommendedSwatchId: 'honghwa' },
      { id: 'p_bl', labelKo: '왼쪽 아래 귀퉁이', points: '32,242 118,242 118,328 32,328', cx: 75, cy: 285, recommendedSwatchId: 'sosaek' },
      { id: 'p_br', labelKo: '오른쪽 아래 귀퉁이', points: '242,242 328,242 328,328 242,328', cx: 285, cy: 285, recommendedSwatchId: 'chija' },
    ],
    seams: [
      { id: 's1', labelKo: '위 가로 솔기', x1: 32, y1: 118, x2: 328, y2: 118 },
      { id: 's2', labelKo: '아래 가로 솔기', x1: 32, y1: 242, x2: 328, y2: 242 },
      { id: 's3', labelKo: '왼쪽 세로 솔기', x1: 118, y1: 32, x2: 118, y2: 328 },
      { id: 's4', labelKo: '오른쪽 세로 솔기', x1: 242, y1: 32, x2: 242, y2: 328 },
      { id: 's5', labelKo: '위 테두리 마감', x1: 32, y1: 32, x2: 328, y2: 32 },
      { id: 's6', labelKo: '아래 테두리 마감', x1: 32, y1: 328, x2: 328, y2: 328 },
      { id: 's7', labelKo: '왼쪽 테두리 마감', x1: 32, y1: 32, x2: 32, y2: 328 },
      { id: 's8', labelKo: '오른쪽 테두리 마감', x1: 328, y1: 32, x2: 328, y2: 328 },
    ],
  },
  {
    id: 'lotus_window',
    titleKo: '연꽃창 마름모 보자기',
    subtitleKo: '한옥 창살처럼 마름모 꽃잎이 겹치는 우아한 조각보',
    patches: [
      { id: 'l_center', labelKo: '가운데 연꽃 마름모', points: '180,104 256,180 180,256 104,180', cx: 180, cy: 180, recommendedSwatchId: 'chija' },
      { id: 'l_n', labelKo: '위쪽 산봉우리 조각', points: '104,32 256,32 180,104', cx: 180, cy: 62, recommendedSwatchId: 'jjok' },
      { id: 'l_s', labelKo: '아래쪽 산봉우리 조각', points: '180,256 256,328 104,328', cx: 180, cy: 298, recommendedSwatchId: 'honghwa' },
      { id: 'l_w', labelKo: '왼쪽 꽃잎 날개', points: '32,104 104,180 32,256', cx: 62, cy: 180, recommendedSwatchId: 'ssuk' },
      { id: 'l_e', labelKo: '오른쪽 꽃잎 날개', points: '328,104 328,256 256,180', cx: 298, cy: 180, recommendedSwatchId: 'sosaek' },
      { id: 'l_nw', labelKo: '왼쪽 위 모서리', points: '32,32 104,32 180,104 104,180 32,104', cx: 88, cy: 88, recommendedSwatchId: 'honghwa' },
      { id: 'l_ne', labelKo: '오른쪽 위 모서리', points: '256,32 328,32 328,104 256,180 180,104', cx: 272, cy: 88, recommendedSwatchId: 'sosaek' },
      { id: 'l_sw', labelKo: '왼쪽 아래 모서리', points: '32,256 104,180 180,256 104,328 32,328', cx: 88, cy: 272, recommendedSwatchId: 'jjok' },
      { id: 'l_se', labelKo: '오른쪽 아래 모서리', points: '256,180 328,256 328,328 256,328 180,256', cx: 272, cy: 272, recommendedSwatchId: 'ssuk' },
    ],
    seams: [
      { id: 'ls1', labelKo: '마름모 왼쪽 위 솔기', x1: 104, y1: 180, x2: 180, y2: 104 },
      { id: 'ls2', labelKo: '마름모 오른쪽 위 솔기', x1: 180, y1: 104, x2: 256, y2: 180 },
      { id: 'ls3', labelKo: '마름모 왼쪽 아래 솔기', x1: 104, y1: 180, x2: 180, y2: 256 },
      { id: 'ls4', labelKo: '마름모 오른쪽 아래 솔기', x1: 180, y1: 256, x2: 256, y2: 180 },
      { id: 'ls5', labelKo: '왼쪽 사선 솔기', x1: 32, y1: 104, x2: 104, y2: 180 },
      { id: 'ls6', labelKo: '오른쪽 사선 솔기', x1: 256, y1: 180, x2: 328, y2: 104 },
      { id: 'ls7', labelKo: '아래 왼쪽 사선 솔기', x1: 32, y1: 256, x2: 104, y2: 180 },
      { id: 'ls8', labelKo: '아래 오른쪽 사선 솔기', x1: 256, y1: 180, x2: 328, y2: 256 },
    ],
  },
];

export const JogakboPatchworkBoard: React.FC<JogakboPatchworkBoardProps> = ({
  onStitchSound,
  onFinishJogakbo,
}) => {
  const [patternId, setPatternId] = useState<'yeouiju' | 'lotus_window'>('yeouiju');
  const [selectedSwatchId, setSelectedSwatchId] = useState<string>('jjok');
  const [placedSwatches, setPlacedSwatches] = useState<Record<string, string>>({});
  const [stitchedSeams, setStitchedSeams] = useState<Record<string, boolean>>({});

  const pattern = useMemo(
    () => JOGAKBO_PATTERNS.find((p) => p.id === patternId) ?? JOGAKBO_PATTERNS[0],
    [patternId],
  );

  const selectedSwatch = useMemo(
    () => NATURAL_SWATCHES.find((s) => s.id === selectedSwatchId) ?? NATURAL_SWATCHES[0],
    [selectedSwatchId],
  );

  const filledPatchCount = useMemo(
    () => pattern.patches.filter((p) => Boolean(placedSwatches[p.id])).length,
    [pattern, placedSwatches],
  );

  const stitchedSeamCount = useMemo(
    () => pattern.seams.filter((s) => Boolean(stitchedSeams[s.id])).length,
    [pattern, stitchedSeams],
  );

  const nextEmptyPatch = useMemo(
    () => pattern.patches.find((p) => !placedSwatches[p.id]) ?? null,
    [pattern, placedSwatches],
  );

  const nextUnstitchedSeam = useMemo(
    () => pattern.seams.find((s) => !stitchedSeams[s.id]) ?? null,
    [pattern, stitchedSeams],
  );

  const allPatchesFilled = filledPatchCount === pattern.patches.length;
  const allSeamsStitched = stitchedSeamCount === pattern.seams.length;
  const isComplete = allPatchesFilled && allSeamsStitched;

  const handleSwitchPattern = (nextId: 'yeouiju' | 'lotus_window') => {
    if (nextId === patternId) return;
    setPatternId(nextId);
    setPlacedSwatches({});
    setStitchedSeams({});
  };

  const handlePlacePatch = (patchId: string) => {
    setPlacedSwatches((prev) => ({ ...prev, [patchId]: selectedSwatchId }));
    onStitchSound?.();
  };

  const handleFillRecommendedPalette = () => {
    const next: Record<string, string> = {};
    for (const p of pattern.patches) {
      next[p.id] = p.recommendedSwatchId;
    }
    setPlacedSwatches(next);
    onStitchSound?.();
  };

  const handleStitchSeam = (seamId: string) => {
    if (!allPatchesFilled) return;
    setStitchedSeams((prev) => ({ ...prev, [seamId]: true }));
    onStitchSound?.();
  };

  const handleStitchNextSeam = () => {
    if (!allPatchesFilled || !nextUnstitchedSeam) return;
    handleStitchSeam(nextUnstitchedSeam.id);
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[400px_1fr]">
      {/* Left: Tactile Wooden Gyubang Worktable with Interactive Jogakbo Bojagi SVG */}
      <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#231b15] p-5">
        <div className="relative rounded-2xl border-4 border-[#6d4827] bg-[#f8f0df] p-3 shadow-inner">
          <svg
            width="360"
            height="360"
            viewBox="0 0 360 360"
            className="h-[310px] w-[310px] sm:h-[360px] sm:w-[360px]"
            role="img"
            aria-label={`${pattern.titleKo} 천연염색 조각보 작업판`}
          >
            <defs>
              {/* Subtle silk cross-weave grain patterns for each botanical dye swatch */}
              {NATURAL_SWATCHES.map((sw) => (
                <pattern
                  key={sw.patternId}
                  id={sw.patternId}
                  width="12"
                  height="12"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="12" height="12" fill={sw.hex} />
                  <path
                    d="M0 4 H12 M0 10 H12 M4 0 V12 M10 0 V12"
                    stroke={sw.grainHex}
                    strokeWidth="0.7"
                    opacity="0.24"
                  />
                </pattern>
              ))}
              <pattern id="jogakbo-hanji-bg" width="24" height="24" patternUnits="userSpaceOnUse">
                <rect width="24" height="24" fill="#f7efde" />
                <path d="M0 12 H24 M12 0 V24" stroke="#e4d6bb" strokeWidth="0.7" />
              </pattern>
            </defs>

            {/* Hanji backing paper */}
            <rect x="0" y="0" width="360" height="360" rx="12" fill="url(#jogakbo-hanji-bg)" />

            {/* Outer wooden frame lines */}
            <rect
              x="26"
              y="26"
              width="308"
              height="308"
              rx="4"
              fill="none"
              stroke="#c4ab82"
              strokeWidth="2"
              strokeDasharray="6 4"
            />

            {/* Patchwork Fabric Polygons */}
            {pattern.patches.map((patch, idx) => {
              const placedId = placedSwatches[patch.id];
              const placedSwatch = placedId
                ? NATURAL_SWATCHES.find((s) => s.id === placedId)
                : null;
              const isNext = nextEmptyPatch?.id === patch.id;

              return (
                <g
                  key={patch.id}
                  onClick={() => handlePlacePatch(patch.id)}
                  className="cursor-pointer transition-opacity hover:opacity-90"
                >
                  <polygon
                    points={patch.points}
                    fill={placedSwatch ? `url(#${placedSwatch.patternId})` : isNext ? '#efe1c1' : '#f4ebda'}
                    stroke="#8c6d46"
                    strokeWidth={placedSwatch ? 1.5 : 1.8}
                    strokeDasharray={placedSwatch ? undefined : '5 4'}
                  />
                  {!placedSwatch && (
                    <>
                      <circle
                        cx={patch.cx}
                        cy={patch.cy}
                        r={15}
                        fill={isNext ? selectedSwatch.hex : '#fff9ee'}
                        stroke={isNext ? '#24180f' : '#8c6d46'}
                        strokeWidth={isNext ? 2.2 : 1.4}
                      />
                      <text
                        x={patch.cx}
                        y={patch.cy + 4.5}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="bold"
                        fill={isNext ? '#ffffff' : '#3a291a'}
                      >
                        {idx + 1}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* Gamchimjil (감침질) Traditional Seam Lines */}
            {pattern.seams.map((seam) => {
              const stitched = Boolean(stitchedSeams[seam.id]);
              const isNextSeam = allPatchesFilled && nextUnstitchedSeam?.id === seam.id;
              return (
                <g
                  key={seam.id}
                  onClick={() => handleStitchSeam(seam.id)}
                  className={allPatchesFilled && !stitched ? 'cursor-pointer' : undefined}
                >
                  {/* Wide hit target for easy click/touch */}
                  {allPatchesFilled && !stitched && (
                    <line
                      x1={seam.x1}
                      y1={seam.y1}
                      x2={seam.x2}
                      y2={seam.y2}
                      stroke="transparent"
                      strokeWidth="22"
                    />
                  )}
                  {stitched && (
                    <>
                      <line
                        x1={seam.x1}
                        y1={seam.y1}
                        x2={seam.x2}
                        y2={seam.y2}
                        stroke="#2d1e12"
                        strokeWidth="3.6"
                        strokeLinecap="round"
                        opacity="0.25"
                      />
                      <line
                        x1={seam.x1}
                        y1={seam.y1}
                        x2={seam.x2}
                        y2={seam.y2}
                        stroke="#fdf7e7"
                        strokeWidth="2.4"
                        strokeDasharray="4 4"
                        strokeLinecap="round"
                      />
                    </>
                  )}
                  {allPatchesFilled && !stitched && (
                    <line
                      x1={seam.x1}
                      y1={seam.y1}
                      x2={seam.x2}
                      y2={seam.y2}
                      stroke={isNextSeam ? '#ffe483' : '#f7d889'}
                      strokeWidth={isNextSeam ? 4.5 : 2.8}
                      strokeDasharray="6 5"
                      strokeLinecap="round"
                      opacity={isNextSeam ? 0.95 : 0.7}
                    />
                  )}
                </g>
              );
            })}

            {/* Royal Corner Knot Tassel when Finished */}
            {isComplete && (
              <g>
                <circle cx="328" cy="328" r="8" fill="#cf5367" stroke="#f6d388" strokeWidth="2" />
                <path d="M328 336 L321 352 M328 336 L328 354 M328 336 L335 352" stroke="#e2a93b" strokeWidth="2.4" strokeLinecap="round" />
              </g>
            )}
          </svg>
        </div>

        {/* Clean Unboxed Metadata Bar with Typographic Separator */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-[#dfd3bf] tabular-nums">
          <span>
            비단 배색: <strong className="text-[#ffe29e]">{filledPatchCount} / {pattern.patches.length} 조각</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            감침질 솔기: <strong className="text-[#ffe29e]">{stitchedSeamCount} / {pattern.seams.length} 줄</strong>
          </span>
        </div>
      </div>

      {/* Right: Traditional Layout Switcher, Dyed Silk Swatches, Step Guide & Finish CTA */}
      <div className="space-y-3.5">
        {/* Pattern Template Selector */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-3.5">
          <div className="mb-2 text-xs font-semibold text-[#f4d793]">
            1. 조각보 본 고르기
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {JOGAKBO_PATTERNS.map((pt) => {
              const active = pt.id === patternId;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => handleSwitchPattern(pt.id)}
                  className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                    active
                      ? 'border-[#e5b869] bg-[#e5b869]/18 text-white'
                      : 'border-white/12 bg-black/30 text-[#d8ccb8] hover:border-white/30'
                  }`}
                >
                  <div className="text-xs font-bold">{pt.titleKo}</div>
                  <div className="mt-0.5 text-[11px] opacity-80">{pt.subtitleKo}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Natural-Dyed Silk Swatch Picker (Explicit botanical labels for color-blind clarity) */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#f4d793]">
              2. 천연염색 비단 천 고르기 (조각을 눌러 원하는 색으로 채워요)
            </span>
            <button
              type="button"
              onClick={handleFillRecommendedPalette}
              className="flex items-center gap-1 rounded-md border border-[#e5b869]/50 bg-[#3a2a19] px-2.5 py-1 text-[11px] font-semibold text-[#ffe4a0] hover:bg-[#4e3821] whitespace-nowrap"
            >
              <Palette className="h-3 w-3" />
              <span>오방색 추천 배색 채우기</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {NATURAL_SWATCHES.map((sw) => {
              const active = sw.id === selectedSwatchId;
              return (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => setSelectedSwatchId(sw.id)}
                  className={`flex min-h-[44px] items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#e5b869] bg-[#e5b869]/20 text-white'
                      : 'border-white/12 bg-black/30 text-[#d8ccb8] hover:border-white/30'
                  }`}
                >
                  <span
                    className="h-5 w-5 shrink-0 rounded border border-white/40"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <span className="min-w-0">
                    <span className="block truncate">{sw.nameKo}</span>
                    <span className="block truncate text-[10px] font-normal opacity-75">
                      {sw.botanicalKo}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Guided Step Card */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-4 space-y-2.5">
          {!allPatchesFilled ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-joseon text-base font-bold text-[#ffe29e]">
                  비단 조각 놓기 · {nextEmptyPatch?.labelKo}
                </h3>
                <span className="text-[11px] text-[#cbbda8] tabular-nums">
                  {filledPatchCount} / {pattern.patches.length}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#dfd3bf]">
                선택한 <strong className="text-[#ffe29e]">{selectedSwatch.nameKo}</strong>으로 왼쪽 번호 칸을 눌러 비단 천을 올려보세요. 놓은 조각을 다시 누르면 색을 바꿀 수도 있어요!
              </p>
            </>
          ) : !allSeamsStitched ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-joseon text-base font-bold text-[#ffe29e]">
                  감침질 바느질 · {nextUnstitchedSeam?.labelKo}
                </h3>
                <span className="text-[11px] text-[#cbbda8] tabular-nums">
                  {stitchedSeamCount} / {pattern.seams.length}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#dfd3bf]">
                아홉 조각의 색 배치가 모두 끝났어요! 이제 점선으로 빛나는 솔기를 직접 누르거나 아래 바느질 버튼을 눌러 튼튼한 감침질로 이어주세요.
              </p>
            </>
          ) : (
            <>
              <h3 className="font-joseon text-base font-bold text-[#9ae6a8]">
                천연염색 오색 조각보 바느질 완성!
              </h3>
              <p className="text-xs leading-relaxed text-[#dfd3bf]">
                작은 비단 조각들이 하나 되어 햇살 아래 빛나는 우리 규방의 오색 조각보가 탄생했어요! 아래 버튼을 눌러 완성품을 주머니에 담아보세요.
              </p>
            </>
          )}

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/45">
            <div
              className="h-full bg-[#e5b869] transition-all duration-200"
              style={{
                width: `${Math.round(
                  ((filledPatchCount + stitchedSeamCount) /
                    (pattern.patches.length + pattern.seams.length)) *
                    100,
                )}%`,
              }}
            />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {!allPatchesFilled && nextEmptyPatch && (
            <button
              type="button"
              onClick={() => handlePlacePatch(nextEmptyPatch.id)}
              className="flex items-center gap-1.5 rounded-xl bg-[#e5b869] px-5 py-2.5 text-xs font-bold text-[#1d150f] hover:bg-[#f2cc7c]"
            >
              <Scissors className="h-4 w-4" />
              <span>다음 조각에 {selectedSwatch.nameKo} 놓기</span>
            </button>
          )}

          {allPatchesFilled && !allSeamsStitched && nextUnstitchedSeam && (
            <button
              type="button"
              onClick={handleStitchNextSeam}
              className="flex items-center gap-1.5 rounded-xl bg-[#e5b869] px-5 py-2.5 text-xs font-bold text-[#1d150f] hover:bg-[#f2cc7c]"
            >
              <Sparkles className="h-4 w-4" />
              <span>한 땀 감침질 꿰매기 ({nextUnstitchedSeam.labelKo})</span>
            </button>
          )}

          {isComplete && (
            <button
              type="button"
              onClick={onFinishJogakbo}
              className="flex items-center gap-1.5 rounded-xl bg-[#559e69] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#64b37a]"
            >
              <Check className="h-4 w-4" />
              <span>천연염색 오색 조각보 완성!</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
