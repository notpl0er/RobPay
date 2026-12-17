import React from 'react';

const ROBRUN_CASH_SPRITE = '/assets/aistudio/robrun_cash_clean.png';

interface StackSlot {
  rightPx: number;
  bottomPx: number;
  sizePx: number;
  rotate: number;
}

/**
 * Coordinates anchored from the bottom-right corner so stacks pack tightly
 * next to one another and peek inward from the card's bottom-right edge
 * (clipped cleanly by the parent card's overflow-hidden).
 */
const CORNER_SLOTS: readonly StackSlot[] = [
  // Primary corner stack anchored flush into the bottom-right corner (no empty corner gap)
  { rightPx: -24, bottomPx: -22, sizePx: 70, rotate: 4 },
  // 2nd stack tucked tightly left along bottom edge
  { rightPx: 10, bottomPx: -21, sizePx: 56, rotate: -4 },
  // 3rd stack tucked above-right along right edge
  { rightPx: -20, bottomPx: 12, sizePx: 54, rotate: -10 },
  // 4th stack tucked diagonally inward
  { rightPx: 14, bottomPx: 10, sizePx: 50, rotate: 6 },
  // 5th stack extending left along bottom edge
  { rightPx: 42, bottomPx: -21, sizePx: 52, rotate: -8 },
  // 6th stack extending upward along right edge
  { rightPx: -18, bottomPx: 40, sizePx: 48, rotate: 8 },
  // 7th stack middle-left
  { rightPx: 42, bottomPx: 8, sizePx: 46, rotate: 12 },
  // 8th stack upper-mid
  { rightPx: 14, bottomPx: 34, sizePx: 46, rotate: -10 },
  // 9th stack deeper bottom-left
  { rightPx: 70, bottomPx: -22, sizePx: 48, rotate: 6 },
  // 10th stack upper-left of pile
  { rightPx: 40, bottomPx: 32, sizePx: 44, rotate: -6 },
  // 11th stack top-right edge
  { rightPx: -18, bottomPx: 62, sizePx: 44, rotate: -14 },
  // 12th stack dense crown
  { rightPx: 68, bottomPx: 8, sizePx: 44, rotate: 10 },
  // Extra dense stacks for 20M–50M custom amounts
  { rightPx: 16, bottomPx: 54, sizePx: 40, rotate: 8 },
  { rightPx: 94, bottomPx: -22, sizePx: 44, rotate: -8 },
  { rightPx: 64, bottomPx: 32, sizePx: 40, rotate: -12 },
  { rightPx: 38, bottomPx: 54, sizePx: 38, rotate: 10 },
];

export function getCashStackCount(amountK: number): number {
  if (amountK <= 500) return 1;
  if (amountK <= 1000) return 2;
  if (amountK <= 1500) return 3;
  if (amountK <= 2500) return 5;
  if (amountK <= 4000) return 7;
  if (amountK <= 5000) return 8;
  if (amountK <= 7500) return 10;
  if (amountK <= 10000) return 12;
  if (amountK <= 25000) return 14;
  return 16;
}

interface RobRunCashPileProps {
  amountK: number;
  variant?: 'card-bg' | 'thumbnail' | 'inline';
  active?: boolean;
  className?: string;
}

export default function RobRunCashPile({
  amountK,
  variant = 'card-bg',
  active = false,
  className = '',
}: RobRunCashPileProps) {
  const count = getCashStackCount(amountK);

  if (variant === 'thumbnail') {
    const thumbCount = Math.min(count, 8);
    const thumbSlots: readonly { left: string; top: string; size: number; rotate: number }[] = [
      { left: '50%', top: '52%', size: 54, rotate: -4 },
      { left: '34%', top: '56%', size: 42, rotate: 10 },
      { left: '66%', top: '48%', size: 42, rotate: -12 },
      { left: '48%', top: '34%', size: 38, rotate: 6 },
      { left: '26%', top: '40%', size: 36, rotate: -10 },
      { left: '68%', top: '66%', size: 38, rotate: 8 },
      { left: '34%', top: '70%', size: 36, rotate: -6 },
      { left: '62%', top: '30%', size: 34, rotate: 14 },
    ];
    const used = thumbSlots.slice(0, thumbCount);

    return (
      <div
        className={`relative w-full h-full flex items-center justify-center select-none ${className}`}
        aria-hidden="true"
      >
        {thumbCount === 1 ? (
          <img
            src={ROBRUN_CASH_SPRITE}
            alt=""
            referrerPolicy="no-referrer"
            className="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)] group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <div className="relative w-full h-full">
            {used.map((slot, idx) => (
              <img
                key={idx}
                src={ROBRUN_CASH_SPRITE}
                alt=""
                referrerPolicy="no-referrer"
                style={{
                  left: slot.left,
                  top: slot.top,
                  width: `${thumbCount <= 2 ? 40 : thumbCount <= 4 ? 34 : 28}px`,
                  height: `${thumbCount <= 2 ? 40 : thumbCount <= 4 ? 34 : 28}px`,
                  transform: `translate(-50%, -50%) rotate(${slot.rotate}deg)`,
                  zIndex: idx + 1,
                }}
                className="absolute object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.8)] transition-transform duration-200 group-hover:scale-105"
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'inline') {
    const inlineCount = Math.min(count, 10);
    return (
      <div
        className={`inline-flex items-center -space-x-3.5 select-none ${className}`}
        aria-hidden="true"
      >
        {Array.from({ length: inlineCount }).map((_, idx) => (
          <img
            key={idx}
            src={ROBRUN_CASH_SPRITE}
            alt=""
            referrerPolicy="no-referrer"
            className="w-8 h-8 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] transition-transform duration-150"
          />
        ))}
      </div>
    );
  }

  // 'card-bg': packed ascending pile anchored bottom-right, peeking from inner edge
  const visibleSlots = CORNER_SLOTS.slice(0, count);

  return (
    <div
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <div
        className={`absolute inset-0 transition-opacity duration-200 ${
          active ? 'opacity-95' : 'opacity-80 group-hover:opacity-100'
        }`}
      >
        {visibleSlots.map((slot, idx) => (
          <img
            key={idx}
            src={ROBRUN_CASH_SPRITE}
            alt=""
            referrerPolicy="no-referrer"
            style={{
              right: `${slot.rightPx}px`,
              bottom: `${slot.bottomPx}px`,
              width: `${slot.sizePx}px`,
              height: `${slot.sizePx}px`,
              transform: `rotate(${slot.rotate}deg)`,
              zIndex: idx + 1,
            }}
            className="absolute object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)] transition-transform duration-200 group-hover:scale-105"
          />
        ))}
      </div>
    </div>
  );
}
