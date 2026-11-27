import React, { useEffect, useState } from 'react';
import { DialogueNode } from '../scene/types';

interface DialogueBoxProps {
  nodes: Record<string, DialogueNode>;
  speakerKey: 'sejong' | 'soheon' | 'princess' | 'jangyeongsil';
  onChirp: (speaker: 'sejong' | 'soheon' | 'princess' | 'jangyeongsil') => void;
  onRewardTag?: (tag: string) => void;
  onClose: () => void;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  nodes,
  speakerKey,
  onChirp,
  onRewardTag,
  onClose,
}) => {
  const [nodeId, setNodeId] = useState<string>('root');
  const [lineIndex, setLineIndex] = useState<number>(0);
  const [charCount, setCharCount] = useState<number>(0);

  const node = nodes[nodeId] ?? nodes.root;
  const safeLineIndex = Math.min(lineIndex, Math.max(0, node.lines.length - 1));
  const fullLine = node.lines[safeLineIndex] ?? '';
  const isLineComplete = charCount >= fullLine.length;
  const isLastLine = safeLineIndex >= node.lines.length - 1;

  // Typewriter reveal with cute Animal Crossing-style voice chirps
  useEffect(() => {
    setCharCount(0);
  }, [nodeId, safeLineIndex]);

  useEffect(() => {
    if (isLineComplete) return;
    const timer = window.setTimeout(() => {
      setCharCount((prev) => {
        const next = prev + 1;
        if (next % 3 === 1) {
          onChirp(speakerKey);
        }
        return next;
      });
    }, 26);
    return () => clearTimeout(timer);
  }, [charCount, fullLine, isLineComplete, onChirp, speakerKey]);

  const handleAdvance = () => {
    if (!isLineComplete) {
      setCharCount(fullLine.length);
      return;
    }
    if (!isLastLine) {
      setLineIndex((i) => i + 1);
      return;
    }
    if (!node.choices || node.choices.length === 0) {
      onClose();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        onClose();
      } else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        if (!isLineComplete || !isLastLine || !node.choices?.length) {
          e.preventDefault();
          handleAdvance();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleChoice = (nextNodeId: string | null, rewardTag?: string) => {
    if (rewardTag) {
      onRewardTag?.(rewardTag);
    }
    if (!nextNodeId) {
      onClose();
      return;
    }
    setNodeId(nextNodeId);
    setLineIndex(0);
  };

  const portraitStyle: Record<'sejong' | 'soheon' | 'princess', React.CSSProperties> = {
    sejong: {
      backgroundImage: 'url(/assets/aistudio/Gemini_Generated_Image_fois45fois45fois_7afb7303.png)',
      backgroundSize: '290% auto',
      backgroundPosition: '13% 12%',
    },
    soheon: {
      backgroundImage: 'url(/assets/aistudio/Gemini_Generated_Image_fois45fois45fois_7afb7303.png)',
      backgroundSize: '295% auto',
      backgroundPosition: '58% 16%',
    },
    princess: {
      backgroundImage: 'url(/assets/aistudio/Gemini_Generated_Image_fois45fois45fois_7afb7303.png)',
      backgroundSize: '330% auto',
      backgroundPosition: '93% 61%',
    },
  };

  return (
    <div className="pointer-events-auto fixed bottom-6 left-1/2 z-50 w-[min(680px,92vw)] -translate-x-1/2">
      {/* Speaker Nameplate + Character Portrait */}
      <div className="mb-1.5 flex items-end justify-between px-2">
        <div className="flex items-end gap-2.5">
          {speakerKey === 'jangyeongsil' ? (
            <div
              role="img"
              aria-label={node.speakerName}
              className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#e5b869] bg-[#18314b] shadow-lg"
            >
              <svg viewBox="0 0 64 64" className="h-full w-full">
                {/* Night-sky star backdrop */}
                <circle cx="12" cy="14" r="1.3" fill="#ffd977" />
                <circle cx="52" cy="12" r="1.3" fill="#ffd977" />
                <circle cx="48" cy="24" r="1" fill="#fff0b5" />
                {/* Indigo Danryeong Robe & White Collar */}
                <path d="M12 64 C14 48, 50 48, 52 64 Z" fill="#204b6e" />
                <path d="M24 50 L32 57 L40 50" fill="none" stroke="#fbf5ea" strokeWidth="2.4" />
                {/* Samo Winged Hat */}
                <ellipse cx="14" cy="22" rx="8" ry="3.2" transform="rotate(-12 14 22)" fill="#18151a" />
                <ellipse cx="50" cy="22" rx="8" ry="3.2" transform="rotate(12 50 22)" fill="#18151a" />
                <path d="M21 23 L23 11 Q32 7 41 11 L43 23 Z" fill="#1d1a20" />
                <rect x="21" y="21" width="22" height="2.4" rx="1" fill="#e5b869" />
                {/* Tiger Ears */}
                <circle cx="19" cy="26" r="4.5" fill="#e6842c" />
                <circle cx="45" cy="26" r="4.5" fill="#e6842c" />
                {/* Tiger Head */}
                <ellipse cx="32" cy="36" rx="15" ry="13.5" fill="#ea8b34" />
                {/* Forehead Stripes */}
                <path d="M27 25 L29 29 M32 24 L32 29 M37 25 L35 29" stroke="#231914" strokeWidth="1.8" strokeLinecap="round" />
                {/* Cream Cheeks & Muzzle */}
                <ellipse cx="32" cy="40.5" rx="9.5" ry="6.2" fill="#fbf1df" />
                {/* Clear Eyes */}
                <circle cx="25.5" cy="34.5" r="3.2" fill="#ffffff" />
                <circle cx="38.5" cy="34.5" r="3.2" fill="#ffffff" />
                <circle cx="25.8" cy="34.5" r="2.1" fill="#3a2315" />
                <circle cx="38.2" cy="34.5" r="2.1" fill="#3a2315" />
                <circle cx="26.5" cy="33.7" r="0.8" fill="#ffffff" />
                <circle cx="38.9" cy="33.7" r="0.8" fill="#ffffff" />
                {/* Nose & Smile */}
                <ellipse cx="32" cy="38.5" rx="2.5" ry="1.7" fill="#e5808b" />
                <path d="M28.5 42 Q32 45 35.5 42" fill="none" stroke="#2c1d15" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
          ) : (
            <div
              role="img"
              aria-label={node.speakerName}
              className="h-14 w-14 shrink-0 rounded-full border-2 border-[#e5b869] bg-[#2a2018] bg-no-repeat shadow-lg"
              style={portraitStyle[speakerKey]}
            />
          )}
          <div
            className="inline-flex items-baseline gap-2.5 rounded-lg px-4 py-1.5 text-[#faf3e6] shadow-md"
            style={{ backgroundColor: node.speakerAccent }}
          >
            <span className="font-joseon text-sm font-bold whitespace-nowrap">
              {node.speakerName}
            </span>
            <span className="text-[11px] opacity-85 whitespace-nowrap">
              {node.speakerRole}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-white/20 bg-[#1a1512]/90 px-3 py-1 text-xs font-medium text-[#f5efe6] hover:bg-[#2a211b] whitespace-nowrap shrink-0"
        >
          대화 닫기 (Esc)
        </button>
      </div>

      {/* Warm Hanji Dialogue Card */}
      <div
        onClick={handleAdvance}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleAdvance();
        }}
        className="cursor-pointer rounded-2xl border-2 border-[#c89f54] bg-[#f7efe0] px-6 py-5 text-[#271d16] shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
      >
        <p className="font-batang min-h-[3.4rem] text-[15px] leading-relaxed sm:text-base">
          {fullLine.slice(0, charCount)}
        </p>

        {/* Dialogue Choices or Continue Cue */}
        {isLineComplete && isLastLine && node.choices && node.choices.length > 0 ? (
          <div
            className="mt-4 flex flex-wrap gap-2 border-t border-[#271d16]/12 pt-3"
            onClick={(e) => e.stopPropagation()}
          >
            {node.choices.map((choice) => (
              <button
                key={choice.label}
                type="button"
                onClick={() => handleChoice(choice.nextNodeId, choice.rewardTag)}
                className="rounded-lg border border-[#b0863e]/45 bg-[#efe2ca] px-3.5 py-2 text-xs font-semibold text-[#2e2016] transition-colors hover:bg-[#e5b869] hover:text-[#1c140e] whitespace-nowrap shrink-0"
              >
                {choice.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-3 flex justify-end text-xs font-medium text-[#7b5b34]">
            <span>{isLineComplete ? '클릭 또는 [E]로 계속' : '클릭하여 전체 보기'}</span>
          </div>
        )}
      </div>
    </div>
  );
};
