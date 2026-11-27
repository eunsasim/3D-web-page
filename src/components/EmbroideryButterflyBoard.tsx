import React, { useMemo, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';

interface EmbroideryButterflyBoardProps {
  onStitchSound?: () => void;
  onFinishEmbroidery: () => void;
}

interface ThreadSpool {
  id: string;
  nameKo: string;
  hex: string;
  highlightHex: string;
}

const SILK_THREADS: ThreadSpool[] = [
  { id: 'yeonji', nameKo: '홍화 연지실', hex: '#d4456c', highlightHex: '#f58ca8' },
  { id: 'chija', nameKo: '치자 황금실', hex: '#e0ae32', highlightHex: '#fae07d' },
  { id: 'oksil', nameKo: '비취 옥실', hex: '#378f80', highlightHex: '#7ad6c4' },
  { id: 'namsaek', nameKo: '쪽빛 남색실', hex: '#2f5792', highlightHex: '#7da5de' },
  { id: 'moran', nameKo: '자주 모란실', hex: '#884d8d', highlightHex: '#c889cd' },
];

interface ButterflyPart {
  id: string;
  labelKo: string;
  descKo: string;
  suggestedThreadId: string;
  centerX: number;
  centerY: number;
  hitRadius: number;
  stitches: Array<{ x1: number; y1: number; x2: number; y2: number; width?: number }>;
  circles?: Array<{ cx: number; cy: number; r: number }>;
}

function buildSatinFan(
  cx1: number,
  cy1: number,
  cx2: number,
  cy2: number,
  dx1: number,
  dy1: number,
  dx2: number,
  dy2: number,
  count: number,
  width = 3.2,
) {
  const out: Array<{ x1: number; y1: number; x2: number; y2: number; width: number }> = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    out.push({
      x1: cx1 + (cx2 - cx1) * t,
      y1: cy1 + (cy2 - cy1) * t,
      x2: dx1 + (dx2 - dx1) * t,
      y2: dy1 + (dy2 - dy1) * t,
      width,
    });
  }
  return out;
}

const BUTTERFLY_PARTS: ButterflyPart[] = [
  {
    id: 'body',
    labelKo: '1. 나비 몸통 수놓기',
    descKo: '나비의 중심이 되는 가슴과 마디 배를 촘촘한 평수로 수놓아요.',
    suggestedThreadId: 'namsaek',
    centerX: 190,
    centerY: 168,
    hitRadius: 18,
    stitches: [
      ...buildSatinFan(184, 128, 196, 128, 184, 152, 196, 152, 5, 3.3),
      ...buildSatinFan(186, 152, 194, 152, 188, 214, 192, 214, 5, 2.8),
    ],
  },
  {
    id: 'antennae',
    labelKo: '2. 말린 더듬이 & 금실 머리',
    descKo: '머리와 양쪽으로 곱게 말린 더듬이 끝에 금실 매듭을 달아요.',
    suggestedThreadId: 'chija',
    centerX: 190,
    centerY: 96,
    hitRadius: 18,
    stitches: [
      { x1: 187, y1: 122, x2: 170, y2: 88, width: 2.2 },
      { x1: 170, y1: 88, x2: 158, y2: 86, width: 2.2 },
      { x1: 193, y1: 122, x2: 210, y2: 88, width: 2.2 },
      { x1: 210, y1: 88, x2: 222, y2: 86, width: 2.2 },
    ],
    circles: [
      { cx: 190, cy: 120, r: 6 },
      { cx: 157, cy: 87, r: 3.2 },
      { cx: 223, cy: 87, r: 3.2 },
    ],
  },
  {
    id: 'upper_left_wing',
    labelKo: '3. 왼쪽 윗날개 바탕',
    descKo: '비단결처럼 윤기 흐르게 왼쪽 큰 날개를 부채꼴로 채워요.',
    suggestedThreadId: 'yeonji',
    centerX: 112,
    centerY: 130,
    hitRadius: 18,
    stitches: buildSatinFan(182, 146, 182, 128, 66, 142, 82, 80, 13, 4.2),
  },
  {
    id: 'upper_right_wing',
    labelKo: '4. 오른쪽 윗날개 바탕',
    descKo: '왼쪽과 똑같은 결로 오른쪽 큰 날개를 화사하게 채워요.',
    suggestedThreadId: 'yeonji',
    centerX: 268,
    centerY: 130,
    hitRadius: 18,
    stitches: buildSatinFan(198, 146, 198, 128, 314, 142, 298, 80, 13, 4.2),
  },
  {
    id: 'upper_left_lace',
    labelKo: '5. 왼쪽 윗날개 테두리',
    descKo: '날개 바깥 물결선에 섬세한 가름수 테두리를 둘러요.',
    suggestedThreadId: 'chija',
    centerX: 66,
    centerY: 98,
    hitRadius: 18,
    stitches: [
      { x1: 84, y1: 78, x2: 68, y2: 100, width: 2.8 },
      { x1: 68, y1: 100, x2: 64, y2: 126, width: 2.8 },
      { x1: 64, y1: 126, x2: 72, y2: 148, width: 2.8 },
      { x1: 84, y1: 78, x2: 124, y2: 96, width: 2.6 },
    ],
  },
  {
    id: 'upper_right_lace',
    labelKo: '6. 오른쪽 윗날개 테두리',
    descKo: '오른쪽 날개 바깥에도 반짝이는 테두리 땀을 이어줘요.',
    suggestedThreadId: 'chija',
    centerX: 314,
    centerY: 98,
    hitRadius: 18,
    stitches: [
      { x1: 296, y1: 78, x2: 312, y2: 100, width: 2.8 },
      { x1: 312, y1: 100, x2: 316, y2: 126, width: 2.8 },
      { x1: 316, y1: 126, x2: 308, y2: 148, width: 2.8 },
      { x1: 296, y1: 78, x2: 256, y2: 96, width: 2.6 },
    ],
  },
  {
    id: 'upper_left_petal',
    labelKo: '7. 왼쪽 윗날개 꽃잎 무늬',
    descKo: '윗날개 안에 작은 꽃잎 물방울 무늬를 겹쳐 수놓아요.',
    suggestedThreadId: 'moran',
    centerX: 142,
    centerY: 98,
    hitRadius: 18,
    stitches: buildSatinFan(158, 128, 152, 118, 108, 102, 124, 96, 6, 3.0),
  },
  {
    id: 'upper_right_petal',
    labelKo: '8. 오른쪽 윗날개 꽃잎 무늬',
    descKo: '오른쪽 윗날개 안에도 대칭되는 꽃잎 무늬를 수놓아요.',
    suggestedThreadId: 'moran',
    centerX: 238,
    centerY: 98,
    hitRadius: 18,
    stitches: buildSatinFan(222, 128, 228, 118, 272, 102, 256, 96, 6, 3.0),
  },
  {
    id: 'lower_left_wing',
    labelKo: '9. 왼쪽 제비꼬리 아랫날개',
    descKo: '우아하게 뻗은 호랑나비 왼쪽 아랫날개를 곱게 메워요.',
    suggestedThreadId: 'oksil',
    centerX: 150,
    centerY: 182,
    hitRadius: 18,
    stitches: buildSatinFan(184, 158, 186, 186, 86, 174, 126, 240, 10, 3.8),
  },
  {
    id: 'lower_right_wing',
    labelKo: '10. 오른쪽 제비꼬리 아랫날개',
    descKo: '대칭으로 오른쪽 아랫날개 제비꼬리까지 촘촘히 수놓아요.',
    suggestedThreadId: 'oksil',
    centerX: 230,
    centerY: 182,
    hitRadius: 18,
    stitches: buildSatinFan(196, 158, 194, 186, 294, 174, 254, 240, 10, 3.8),
  },
  {
    id: 'lower_left_tail',
    labelKo: '11. 왼쪽 아랫날개 물결 꼬리',
    descKo: '아랫날개 끝 제비꼬리 곡선을 섬세하게 마무리해요.',
    suggestedThreadId: 'namsaek',
    centerX: 114,
    centerY: 240,
    hitRadius: 18,
    stitches: [
      { x1: 86, y1: 174, x2: 96, y2: 206, width: 2.8 },
      { x1: 96, y1: 206, x2: 114, y2: 242, width: 3.1 },
      { x1: 114, y1: 242, x2: 130, y2: 222, width: 2.8 },
    ],
  },
  {
    id: 'lower_right_tail',
    labelKo: '12. 오른쪽 아랫날개 물결 꼬리',
    descKo: '오른쪽 제비꼬리 곡선도 섬세한 사슬수로 마무리해요.',
    suggestedThreadId: 'namsaek',
    centerX: 266,
    centerY: 240,
    hitRadius: 18,
    stitches: [
      { x1: 294, y1: 174, x2: 284, y2: 206, width: 2.8 },
      { x1: 284, y1: 206, x2: 266, y2: 242, width: 3.1 },
      { x1: 266, y1: 242, x2: 250, y2: 222, width: 2.8 },
    ],
  },
  {
    id: 'left_eyespot',
    labelKo: '13. 왼쪽 날개 눈점 금실 매듭',
    descKo: '나비 날개가 보석처럼 빛나도록 동그란 매듭수를 꽂아요.',
    suggestedThreadId: 'chija',
    centerX: 108,
    centerY: 196,
    hitRadius: 18,
    stitches: [],
    circles: [
      { cx: 112, cy: 196, r: 8.5 },
      { cx: 100, cy: 116, r: 5.5 },
    ],
  },
  {
    id: 'right_eyespot',
    labelKo: '14. 오른쪽 날개 눈점 금실 매듭',
    descKo: '반대쪽 날개 눈점에도 영롱한 매듭수를 꽂아요.',
    suggestedThreadId: 'chija',
    centerX: 272,
    centerY: 196,
    hitRadius: 18,
    stitches: [],
    circles: [
      { cx: 268, cy: 196, r: 8.5 },
      { cx: 280, cy: 116, r: 5.5 },
    ],
  },
  {
    id: 'left_blossom',
    labelKo: '15. 왼쪽 여백 들꽃 매화',
    descKo: '비단 위 나비 곁에 작고 앙증맞은 매화 한 송이를 더해요.',
    suggestedThreadId: 'yeonji',
    centerX: 52,
    centerY: 214,
    hitRadius: 18,
    stitches: [
      { x1: 42, y1: 248, x2: 54, y2: 214, width: 2.2 },
      { x1: 54, y1: 214, x2: 68, y2: 196, width: 1.8 },
    ],
    circles: [
      { cx: 54, cy: 204, r: 4.5 },
      { cx: 45, cy: 212, r: 4.5 },
      { cx: 63, cy: 212, r: 4.5 },
      { cx: 49, cy: 222, r: 4.5 },
      { cx: 59, cy: 222, r: 4.5 },
    ],
  },
  {
    id: 'right_blossom',
    labelKo: '16. 오른쪽 여백 들꽃 매화',
    descKo: '오른쪽 비단 위에도 매화를 수놓아 나비 자수를 완성해요!',
    suggestedThreadId: 'yeonji',
    centerX: 328,
    centerY: 214,
    hitRadius: 18,
    stitches: [
      { x1: 338, y1: 248, x2: 326, y2: 214, width: 2.2 },
      { x1: 326, y1: 214, x2: 312, y2: 196, width: 1.8 },
    ],
    circles: [
      { cx: 326, cy: 204, r: 4.5 },
      { cx: 317, cy: 212, r: 4.5 },
      { cx: 335, cy: 212, r: 4.5 },
      { cx: 321, cy: 222, r: 4.5 },
      { cx: 331, cy: 222, r: 4.5 },
    ],
  },
];

export const EmbroideryButterflyBoard: React.FC<EmbroideryButterflyBoardProps> = ({
  onStitchSound,
  onFinishEmbroidery,
}) => {
  const [selectedThreadId, setSelectedThreadId] = useState<string>('nam색');
  // Map of part.id -> chosen thread hex & highlightHex
  const [stitchedMap, setStitchedMap] = useState<
    Record<string, { hex: string; highlightHex: string }>
  >({});
  const [needlePos, setNeedlePos] = useState<{ x: number; y: number }>({ x: 190, y: 162 });

  const doneCount = Object.keys(stitchedMap).length;
  const nextPart = useMemo(
    () => BUTTERFLY_PARTS.find((p) => !stitchedMap[p.id]) ?? null,
    [stitchedMap],
  );

  const selectedThread =
    SILK_THREADS.find((t) => t.id === selectedThreadId) ?? SILK_THREADS[0];

  const handleStitchPart = (part: ButterflyPart) => {
    if (stitchedMap[part.id]) return;
    const threadToUse = selectedThread;
    setStitchedMap((prev) => ({
      ...prev,
      [part.id]: { hex: threadToUse.hex, highlightHex: threadToUse.highlightHex },
    }));
    setNeedlePos({ x: part.centerX, y: part.centerY });
    onStitchSound?.();

    // Auto-select suggested silk color for the upcoming stitch to keep flow effortless
    const upcoming = BUTTERFLY_PARTS.find(
      (p) => p.id !== part.id && !stitchedMap[p.id],
    );
    if (upcoming) {
      setSelectedThreadId(upcoming.suggestedThreadId);
    }
  };

  const handleStitchNextButton = () => {
    if (nextPart) handleStitchPart(nextPart);
  };

  const allDone = doneCount === BUTTERFLY_PARTS.length;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[410px_1fr]">
      {/* Left: Round Bamboo & Brass Embroidery Hoop with Fine Butterfly Pattern */}
      <div className="flex flex-col items-center">
        <div className="relative flex h-[340px] w-[380px] max-w-full items-center justify-center rounded-full border-[12px] border-[#9c6e3b] bg-[#f4ead4] shadow-[inset_0_0_24px_rgba(68,42,18,0.28),0_16px_38px_rgba(0,0,0,0.5)]">
          {/* Brass Hoop Tension Screw at Top */}
          <div className="absolute -top-5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded border border-[#f5d585] bg-[#b48636] px-3 py-1 text-[10px] font-bold text-[#26180a] shadow">
            대나무 수틀
          </div>

          <svg viewBox="0 0 380 300" className="h-full w-full select-none">
            <defs>
              <pattern id="silkWeave" width="6" height="6" patternUnits="userSpaceOnUse">
                <path
                  d="M0 3 H6 M3 0 V6"
                  stroke="#dfcfb0"
                  strokeWidth="0.6"
                  opacity="0.55"
                />
              </pattern>
            </defs>

            {/* Silk weave backdrop */}
            <circle cx="190" cy="150" r="144" fill="url(#silkWeave)" />

            {/* Faint traced butterfly under-sketch guide */}
            <g
              stroke="#b7a487"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              fill="none"
              opacity="0.72"
            >
              {/* Forewings */}
              <path d="M184 146 C140 148, 86 154, 70 132 C60 108, 72 78, 92 78 C128 82, 168 106, 184 128" />
              <path d="M196 146 C240 148, 294 154, 310 132 C320 108, 308 78, 288 78 C252 82, 212 106, 196 128" />
              {/* Swallowtail Hindwings */}
              <path d="M184 156 C142 158, 98 164, 88 180 C84 202, 102 222, 114 242 C134 228, 164 208, 186 186" />
              <path d="M196 156 C238 158, 282 164, 292 180 C296 202, 278 222, 266 242 C246 228, 216 208, 194 186" />
              {/* Body & Antennae */}
              <ellipse cx="190" cy="168" rx="6" ry="44" />
              <path d="M187 122 Q172 86 156 87" />
              <path d="M193 122 Q208 86 224 87" />
            </g>

            {/* Render Completed Satin Silk Stitches */}
            {BUTTERFLY_PARTS.map((part) => {
              const woven = stitchedMap[part.id];
              if (!woven) return null;
              return (
                <g key={`woven-${part.id}`}>
                  {part.stitches.map((st, idx) => (
                    <g key={idx}>
                      <line
                        x1={st.x1}
                        y1={st.y1}
                        x2={st.x2}
                        y2={st.y2}
                        stroke={woven.hex}
                        strokeWidth={st.width ?? 3}
                        strokeLinecap="round"
                      />
                      <line
                        x1={st.x1}
                        y1={st.y1}
                        x2={st.x2}
                        y2={st.y2}
                        stroke={woven.highlightHex}
                        strokeWidth={Math.max(1, (st.width ?? 3) * 0.34)}
                        strokeLinecap="round"
                        opacity="0.65"
                      />
                    </g>
                  ))}
                  {part.circles?.map((c, idx) => (
                    <g key={`c-${idx}`}>
                      <circle
                        cx={c.cx}
                        cy={c.cy}
                        r={c.r}
                        fill={woven.hex}
                        stroke={woven.highlightHex}
                        strokeWidth="1.2"
                      />
                      <circle cx={c.cx - 1} cy={c.cy - 1} r={c.r * 0.35} fill="#fff7d6" opacity="0.7" />
                    </g>
                  ))}
                </g>
              );
            })}

            {/* Clickable Un-stitched Embroidery Targets (non-overlapping, active rendered last) */}
            {[...BUTTERFLY_PARTS]
              .map((part, idx) => ({ part, idx }))
              .sort((a, b) => {
                const aNext = nextPart?.id === a.part.id ? 1 : 0;
                const bNext = nextPart?.id === b.part.id ? 1 : 0;
                return aNext - bNext;
              })
              .map(({ part, idx }) => {
                if (stitchedMap[part.id]) return null;
                const isNext = nextPart?.id === part.id;
                return (
                  <g
                    key={`target-${part.id}`}
                    onClick={() => handleStitchPart(part)}
                    className="cursor-pointer group"
                  >
                    {/* Generous invisible hit circle for easy clicking */}
                    <circle
                      cx={part.centerX}
                      cy={part.centerY}
                      r={part.hitRadius}
                      fill="transparent"
                    />
                    {isNext && (
                      <circle
                        cx={part.centerX}
                        cy={part.centerY}
                        r={17}
                        fill="none"
                        stroke="#f6d178"
                        strokeWidth="2"
                        opacity="0.9"
                      />
                    )}
                    <circle
                      cx={part.centerX}
                      cy={part.centerY}
                      r={isNext ? 13.5 : 11}
                      fill={isNext ? selectedThread.hex : '#fbf4e4'}
                      stroke={isNext ? '#24180f' : '#735838'}
                      strokeWidth={isNext ? 2.4 : 1.5}
                    />
                    <text
                      x={part.centerX}
                      y={part.centerY + 4}
                      textAnchor="middle"
                      fontSize={isNext ? '12' : '10.5'}
                      fontWeight="bold"
                      fill={isNext ? '#ffffff' : '#2d1f14'}
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}

            {/* Tiny Silver Sewing Needle Resting Near Latest Stitch */}
            {doneCount > 0 && (
              <g transform={`translate(${needlePos.x + 14}, ${needlePos.y - 22}) rotate(32)`}>
                <line x1="0" y1="0" x2="0" y2="28" stroke="#c8d2dc" strokeWidth="2.1" strokeLinecap="round" />
                <ellipse cx="0" cy="3" rx="1.2" ry="2.6" fill="#4f3723" />
                <path
                  d={`M0 3 Q10 -6 18 4`}
                  fill="none"
                  stroke={selectedThread.hex}
                  strokeWidth="1.4"
                />
              </g>
            )}
          </svg>
        </div>

        <div className="mt-2.5 flex items-center gap-3 text-xs text-[#dfd3bf] tabular-nums">
          <span>
            나비 자수 완성도: <strong className="text-[#ffe29e]">{doneCount} / {BUTTERFLY_PARTS.length} 땀</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>선택한 실: {selectedThread.nameKo}</span>
        </div>
      </div>

      {/* Right: Silk Thread Palette, Delicate Stitch Guide & Controls */}
      <div className="space-y-3.5">
        {/* Five Traditional Silk Threads */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-3.5">
          <div className="mb-2 text-xs font-semibold text-[#f4d793]">
            1. 오색 명주실 고르기 (각 땀마다 원하는 색으로 배색할 수 있어요!)
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SILK_THREADS.map((sp) => {
              const active = sp.id === selectedThreadId;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSelectedThreadId(sp.id)}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#e5b869] bg-[#e5b869]/20 text-white'
                      : 'border-white/12 bg-black/30 text-[#d8ccb8] hover:border-white/30'
                  }`}
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-full border border-white/40"
                    style={{ backgroundColor: sp.hex }}
                  />
                  <span className="truncate">{sp.nameKo}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Stitch Detail */}
        <div className="rounded-xl border border-white/10 bg-[#231b15] p-4 space-y-2.5">
          {nextPart ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-joseon text-base font-bold text-[#ffe29e]">
                  {nextPart.labelKo}
                </h3>
                <span className="text-[11px] text-[#cbbda8] tabular-nums">
                  {doneCount + 1} / {BUTTERFLY_PARTS.length}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#dfd3bf]">{nextPart.descKo}</p>
            </>
          ) : (
            <>
              <h3 className="font-joseon text-base font-bold text-[#9ae6a8]">
                나비 자수 16땀을 모두 곱게 수놓았어요!
              </h3>
              <p className="text-xs leading-relaxed text-[#dfd3bf]">
                오색 명주실로 한 땀 한 땀 정성껏 수놓은 공주마마표 호랑나비 비단 자수가 완성되었습니다.
              </p>
            </>
          )}

          {/* Compact Progress Bar */}
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/45">
            <div
              className="h-full bg-[#e5b869] transition-all duration-200"
              style={{ width: `${Math.round((doneCount / BUTTERFLY_PARTS.length) * 100)}%` }}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {nextPart && (
            <button
              type="button"
              onClick={handleStitchNextButton}
              className="flex items-center gap-1.5 rounded-xl bg-[#e5b869] px-5 py-2.5 text-xs font-bold text-[#1d150f] hover:bg-[#f2cc7c]"
            >
              <Sparkles className="h-4 w-4" />
              <span>수틀에 한 땀 수놓기 ({nextPart.labelKo})</span>
            </button>
          )}

          {allDone && (
            <button
              type="button"
              onClick={onFinishEmbroidery}
              className="flex items-center gap-1.5 rounded-xl bg-[#559e69] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#64b37a]"
            >
              <Check className="h-4 w-4" />
              <span>나비 비단 자수 작품 완성!</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
