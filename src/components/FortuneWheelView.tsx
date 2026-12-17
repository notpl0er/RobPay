import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Coins,
  Copy,
  Gift,
  Percent,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Ticket as TicketIcon,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppCopy, COPY } from '../i18n';
import {
  CustomerUser,
  StaffUser,
  WheelPrizeConfig,
  WheelReward,
  WheelStateResponse,
} from '../types';
import {
  playWheelStartSound,
  playWheelTickSound,
  playWheelWinSound,
} from '../utils/sound';

interface FortuneWheelViewProps {
  copy: AppCopy['wheel'];
  wheelState: WheelStateResponse | null;
  currentCustomer: CustomerUser | null;
  currentStaff: StaffUser | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSpin: () => Promise<{
    ok: boolean;
    prizeIndex?: number;
    prize?: WheelPrizeConfig;
    reward?: WheelReward | null;
    state?: WheelStateResponse;
    error?: string;
  }>;
  onCommitWheelState?: (nextState: WheelStateResponse) => void;
  onResetCooldown?: () => Promise<void>;
  onClearRecentWinners?: () => Promise<void>;
  onGoToAccount: () => void;
  onUseRewardInShop: (reward?: WheelReward) => void;
}

const SLICE_COUNT = 10;
const SLICE_DEG = 360 / SLICE_COUNT;
const WHEEL_CX = 220;
const WHEEL_CY = 220;
const WHEEL_R = 192;

function polarToCartesian(cx: number, cy: number, radius: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function createSectorPath(
  cx: number,
  cy: number,
  radius: number,
  startAngleDeg: number,
  endAngleDeg: number
): string {
  const start = polarToCartesian(cx, cy, radius, endAngleDeg);
  const end = polarToCartesian(cx, cy, radius, startAngleDeg);
  const largeArc = endAngleDeg - startAngleDeg <= 180 ? '0' : '1';
  return [
    `M ${cx} ${cy}`,
    `L ${start.x.toFixed(2)} ${start.y.toFixed(2)}`,
    `A ${radius} ${radius} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.ceil(msRemaining / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getSectorTheme(index: number, _prize: WheelPrizeConfig) {
  const isAlt = index % 2 === 0;
  return {
    fill: isAlt ? '#112214' : '#162B1A',
    accent: '#B4FF00',
    text: '#F4F5F7',
    sub: '#B4FF00',
  };
}

const ROBRUN_CASH_SPRITE = '/assets/aistudio/robrun_cash_clean.png';

export default function FortuneWheelView({
  copy,
  wheelState,
  currentCustomer,
  currentStaff,
  soundEnabled,
  onToggleSound,
  onSpin,
  onCommitWheelState,
  onResetCooldown,
  onClearRecentWinners,
  onGoToAccount,
  onUseRewardInShop,
}: FortuneWheelViewProps) {
  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [pointerKickDeg, setPointerKickDeg] = useState<number>(0);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [spinError, setSpinError] = useState<string>('');
  const [lastResult, setLastResult] = useState<{
    prize: WheelPrizeConfig;
    reward: WheelReward | null;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [twinkleStep, setTwinkleStep] = useState<number>(0);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [resettingCooldown, setResettingCooldown] = useState<boolean>(false);

  const rotationRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const pointerKickTimerRef = useRef<number | null>(null);
  const pendingStateRef = useRef<WheelStateResponse | null>(null);
  const onCommitWheelStateRef = useRef(onCommitWheelState);
  onCommitWheelStateRef.current = onCommitWheelState;

  const prizes = wheelState?.prizes ?? [];
  const rewards = wheelState?.rewards ?? [];
  const recentWinners = wheelState?.recentWinners ?? [];
  const isOwner = currentStaff?.role === 'owner' || currentCustomer?.role === 'owner';

  const getPrizeCopy = (prize: WheelPrizeConfig) =>
    copy.prizes[prize.id] ?? {
      shortLabel: prize.shortLabel,
      title: prize.title,
      subtitle: prize.subtitle,
    };

  const getRewardCopy = (reward: WheelReward) =>
    copy.prizes[reward.prizeId] ?? {
      shortLabel: reward.shortLabel,
      title: reward.title,
      subtitle: '',
    };

  const getWinnerCopy = (winner: { prizeTitle: string; shortLabel: string }) => {
    const matched = Object.entries(COPY.RU.wheel.prizes).find(
      ([, ruPrize]) =>
        ruPrize.shortLabel === winner.shortLabel || ruPrize.title === winner.prizeTitle
    );
    if (matched && copy.prizes[matched[0]]) {
      return copy.prizes[matched[0]];
    }
    return { title: winner.prizeTitle, shortLabel: winner.shortLabel };
  };

  // Continuous LED lighting twinkle
  useEffect(() => {
    const timer = window.setInterval(() => {
      setTwinkleStep((prev) => (prev + 1) % 6);
    }, 160);
    return () => window.clearInterval(timer);
  }, []);

  // Cooldown timer tick
  useEffect(() => {
    if (!wheelState?.nextFreeSpinAt) return;
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [wheelState?.nextFreeSpinAt]);

  useEffect(() => {
    setLastResult(null);
    setSpinError('');
  }, [currentCustomer?.id]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }
      if (pointerKickTimerRef.current !== null) {
        window.clearTimeout(pointerKickTimerRef.current);
      }
      if (pendingStateRef.current) {
        const stateToCommit = pendingStateRef.current;
        pendingStateRef.current = null;
        onCommitWheelStateRef.current?.(stateToCommit);
      }
    };
  }, []);

  const cooldownMs = wheelState?.nextFreeSpinAt
    ? Math.max(0, wheelState.nextFreeSpinAt - nowMs)
    : 0;
  const effectiveCanSpin = Boolean(
    currentCustomer &&
      ((wheelState?.bonusSpins ?? 0) > 0 || !wheelState?.nextFreeSpinAt || cooldownMs <= 0)
  );

  const handleCopyCode = (code: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(code);
    }
    setCopiedCode(code);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 1600);
  };

  const triggerSpinAnimation = (
    prizeIndex: number,
    prize: WheelPrizeConfig,
    reward: WheelReward | null,
    spunState?: WheelStateResponse
  ) => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const startRot = rotationRef.current;
    // Target angle so sector `prizeIndex` center lands at 12 o'clock (0 deg)
    const desiredMod = (360 - prizeIndex * SLICE_DEG) % 360;
    const jitter = (Math.random() - 0.5) * (SLICE_DEG * 0.46);
    const currentMod = ((startRot % 360) + 360) % 360;
    let delta = desiredMod - currentMod;
    if (delta < 0) delta += 360;

    const extraTurns = reducedMotion ? 1 : 6 + Math.floor(Math.random() * 2);
    const endRot = startRot + extraTurns * 360 + delta + jitter;
    const durationMs = reducedMotion ? 900 : 5400;
    const startedAt = performance.now();

    let lastPegIndex = Math.floor((startRot + SLICE_DEG / 2) / SLICE_DEG);

    const step = (now: number) => {
      const elapsed = now - startedAt;
      const t = Math.min(1, elapsed / durationMs);
      // Smooth quintic ease-out for crisp realistic wheel deceleration
      const eased = 1 - Math.pow(1 - t, 4.4);
      const velocityRatio = Math.pow(1 - t, 3.2);
      const currentRot = startRot + (endRot - startRot) * eased;

      rotationRef.current = currentRot;
      setRotationDeg(currentRot);

      const currentPegIndex = Math.floor((currentRot + SLICE_DEG / 2) / SLICE_DEG);
      if (currentPegIndex !== lastPegIndex) {
        lastPegIndex = currentPegIndex;
        playWheelTickSound(velocityRatio);
        setPointerKickDeg(-Math.max(10, Math.round(14 + velocityRatio * 18)));
        if (pointerKickTimerRef.current !== null) {
          window.clearTimeout(pointerKickTimerRef.current);
        }
        pointerKickTimerRef.current = window.setTimeout(() => {
          setPointerKickDeg(0);
        }, 70);
      }

      if (t < 1) {
        animFrameRef.current = window.requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
        setPointerKickDeg(0);
        setSpinning(false);
        const finalState = pendingStateRef.current ?? spunState;
        if (finalState) {
          pendingStateRef.current = null;
          onCommitWheelStateRef.current?.(finalState);
        }
        setLastResult({ prize, reward });
        playWheelWinSound(prize.rarity === 'epic' || prize.rarity === 'legendary');
      }
    };

    animFrameRef.current = window.requestAnimationFrame(step);
  };

  const availableRewards = useMemo(
    () => rewards.filter((r) => r.status === 'available'),
    [rewards]
  );
  const usedRewards = useMemo(
    () => rewards.filter((r) => r.status === 'used'),
    [rewards]
  );

  const [showBonusWarningModal, setShowBonusWarningModal] = useState<boolean>(false);

  const executeSpin = async () => {
    setSpinError('');
    setLastResult(null);
    setSpinning(true);
    playWheelStartSound();

    const result = await onSpin();
    if (!result.ok || typeof result.prizeIndex !== 'number' || !result.prize) {
      setSpinning(false);
      setSpinError(result.error ?? copy.spinFailedError);
      return;
    }

    if (result.state) {
      pendingStateRef.current = result.state;
    }

    triggerSpinAnimation(result.prizeIndex, result.prize, result.reward ?? null, result.state);
  };

  const handleSpinClick = async () => {
    if (spinning) return;
    if (!currentCustomer) {
      onGoToAccount();
      return;
    }
    if (!effectiveCanSpin) {
      if (cooldownMs > 0) {
        setSpinError(`${copy.cooldownPrefix} ${formatCountdown(cooldownMs)}`);
      }
      return;
    }

    if (availableRewards.length > 0) {
      setShowBonusWarningModal(true);
      return;
    }

    await executeSpin();
  };

  const isLastResultUsed = Boolean(
    lastResult?.reward &&
      rewards.find((r) => r.id === lastResult.reward?.id)?.status === 'used'
  );

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#22252C] pb-4">
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#B4FF00] font-[var(--font-mono)]">
            {copy.kicker}
          </div>
          <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F4F5F7]">
            {copy.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#8E939D] max-w-2xl leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-sm border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              soundEnabled
                ? 'bg-[#B4FF00]/10 border-[#B4FF00]/45 text-[#B4FF00]'
                : 'bg-[#191B1F] border-[#262930] text-[#8E939D] hover:text-[#F4F5F7]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{soundEnabled ? copy.soundOn : copy.soundOff}</span>
          </button>

          {isOwner && onResetCooldown && currentCustomer && (
            <button
              type="button"
              disabled={resettingCooldown || spinning}
              onClick={async () => {
                setResettingCooldown(true);
                try {
                  await onResetCooldown();
                } finally {
                  setResettingCooldown(false);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-[#191B1F] border border-[#2E323B] hover:border-[#B4FF00] text-xs font-semibold text-[#E4E6EB] hover:text-[#B4FF00] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.ownerResetBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Wheel + Rewards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Festive Wheel Stage */}
        <section className="lg:col-span-7 bg-[#16181D] border border-[#252830] rounded-sm p-5 sm:p-8 flex flex-col items-center relative overflow-hidden">
          {/* Subtle Festive Ambient Glow Behind Wheel */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full opacity-35"
            style={{
              background:
                'radial-gradient(circle, rgba(180, 255, 0, 0.16) 0%, rgba(255, 209, 102, 0.08) 42%, transparent 72%)',
            }}
          />

          {/* Wheel Assembly */}
          <div className="relative w-full max-w-[440px] pt-4 pb-2 mx-auto flex flex-col items-center">

            {/* Top Mechanical Pointer Needle */}
            <div
              className="relative z-30 -mb-4 transition-transform duration-75 ease-out origin-top"
              style={{ transform: `rotate(${pointerKickDeg}deg)` }}
            >
              <svg viewBox="0 0 46 52" className="w-11 h-12 drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]" aria-hidden="true">
                <circle cx="23" cy="11" r="8" fill="#191B1F" stroke="#FFD166" strokeWidth="2.5" />
                <path
                  d="M 14 14 L 32 14 L 23 47 Z"
                  fill="#B4FF00"
                  stroke="#0D0E11"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <circle cx="23" cy="11" r="3" fill="#B4FF00" />
              </svg>
            </div>

            {/* Interactive Rotating Wheel SVG */}
            <div className="relative w-full aspect-square max-w-[420px] select-none">
              <svg
                viewBox="0 0 440 440"
                className="w-full h-full drop-shadow-[0_22px_50px_rgba(0,0,0,0.75)]"
                role="img"
                aria-label={copy.title}
              >
                {/* Outer Static Bezel */}
                <circle
                  cx={WHEEL_CX}
                  cy={WHEEL_CY}
                  r={212}
                  fill="#121418"
                  stroke="#2C303A"
                  strokeWidth="4"
                />
                <circle
                  cx={WHEEL_CX}
                  cy={WHEEL_CY}
                  r={203}
                  fill="none"
                  stroke="#B4FF00"
                  strokeOpacity="0.32"
                  strokeWidth="1.5"
                />

                {/* Static Perimeter Stud Lights */}
                {Array.from({ length: 20 }, (_, i) => {
                  const pt = polarToCartesian(WHEEL_CX, WHEEL_CY, 207, i * 18);
                  const lit = spinning ? (i + twinkleStep) % 2 === 0 : i % 2 === 0;
                  return (
                    <circle
                      key={i}
                      cx={pt.x}
                      cy={pt.y}
                      r={2.8}
                      fill={i % 2 === 0 ? '#B4FF00' : '#FFD166'}
                      opacity={lit ? 0.95 : 0.25}
                    />
                  );
                })}

                {/* Rotating Sectors Group */}
                <g transform={`rotate(${rotationDeg} ${WHEEL_CX} ${WHEEL_CY})`}>
                  <circle cx={WHEEL_CX} cy={WHEEL_CY} r={WHEEL_R + 4} fill="#14161B" />

                  {/* Embedded Garland LED lights along spokes & rim */}
                  {Array.from({ length: SLICE_COUNT }, (_, idx) => {
                    const angle = idx * SLICE_DEG;
                    const outerPt = polarToCartesian(WHEEL_CX, WHEEL_CY, WHEEL_R - 6, angle);
                    const lit = spinning ? (idx + twinkleStep) % 2 === 0 : (idx + twinkleStep) % 3 !== 0;
                    const ledColor = idx % 4 === 0 ? '#FFD166' : idx % 4 === 1 ? '#B4FF00' : idx % 4 === 2 ? '#FF5A5F' : '#7DD3FC';
                    return (
                      <g key={`spoke-led-${idx}`}>
                        <line
                          x1={WHEEL_CX}
                          y1={WHEEL_CY}
                          x2={outerPt.x}
                          y2={outerPt.y}
                          stroke="#2A2E39"
                          strokeWidth="2.5"
                        />
                        <circle
                          cx={outerPt.x}
                          cy={outerPt.y}
                          r={4}
                          fill={ledColor}
                          opacity={lit ? 1 : 0.35}
                        />
                      </g>
                    );
                  })}

                  {prizes.map((prize, idx) => {
                    const startAngle = idx * SLICE_DEG - SLICE_DEG / 2;
                    const endAngle = idx * SLICE_DEG + SLICE_DEG / 2;
                    const midAngle = idx * SLICE_DEG;
                    const theme = getSectorTheme(idx, prize);
                    const prizeShort = getPrizeCopy(prize).shortLabel;

                    return (
                      <g key={prize.id}>
                        <path
                          d={createSectorPath(WHEEL_CX, WHEEL_CY, WHEEL_R, startAngle, endAngle)}
                          fill={theme.fill}
                          stroke="#2B303A"
                          strokeWidth="1.8"
                        />

                        {/* Inner Accent Arc Strip Near Rim */}
                        <path
                          d={`M ${polarToCartesian(WHEEL_CX, WHEEL_CY, WHEEL_R - 4, startAngle + 2).x.toFixed(2)} ${polarToCartesian(WHEEL_CX, WHEEL_CY, WHEEL_R - 4, startAngle + 2).y.toFixed(2)} A ${WHEEL_R - 4} ${WHEEL_R - 4} 0 0 1 ${polarToCartesian(WHEEL_CX, WHEEL_CY, WHEEL_R - 4, endAngle - 2).x.toFixed(2)} ${polarToCartesian(WHEEL_CX, WHEEL_CY, WHEEL_R - 4, endAngle - 2).y.toFixed(2)}`}
                          fill="none"
                          stroke={theme.accent}
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          opacity={prize.rarity === 'legendary' || prize.rarity === 'epic' ? 0.95 : 0.65}
                        />

                        {/* Sector Label or Cash Icon */}
                        {prize.kind === 'virts_bonus' ? (
                          <g transform={`rotate(${midAngle} ${WHEEL_CX} ${WHEEL_CY})`}>
                            <image
                              href={ROBRUN_CASH_SPRITE}
                              x={WHEEL_CX - 26}
                              y={WHEEL_CY - 168}
                              width="52"
                              height="52"
                              preserveAspectRatio="xMidYMid meet"
                            />
                            <text
                              x={WHEEL_CX}
                              y={WHEEL_CY - 96}
                              textAnchor="middle"
                              fill={theme.text}
                              fontFamily="Oswald, sans-serif"
                              fontWeight="700"
                              fontSize="19"
                              letterSpacing="0.04em"
                            >
                              {prizeShort}
                            </text>
                          </g>
                        ) : (
                          <g transform={`rotate(${midAngle} ${WHEEL_CX} ${WHEEL_CY})`}>
                            <text
                              x={WHEEL_CX}
                              y={WHEEL_CY - 118}
                              textAnchor="middle"
                              fill={theme.text}
                              fontFamily="Oswald, sans-serif"
                              fontWeight="700"
                              fontSize={prizeShort.length > 5 ? '18' : '22'}
                              letterSpacing="0.04em"
                            >
                              {prizeShort}
                            </text>
                            <text
                              x={WHEEL_CX}
                              y={WHEEL_CY - 96}
                              textAnchor="middle"
                              fill={theme.sub}
                              fontFamily="Manrope, sans-serif"
                              fontWeight="700"
                              fontSize="10"
                              letterSpacing="0.08em"
                            >
                              {prize.kind === 'discount'
                                ? copy.sectorTypes.discount
                                : copy.sectorTypes.spin}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {/* Metallic Rim Pegs at Sector Dividers */}
                  {Array.from({ length: SLICE_COUNT }, (_, idx) => {
                    const pegAngle = idx * SLICE_DEG + SLICE_DEG / 2;
                    const pt = polarToCartesian(WHEEL_CX, WHEEL_CY, WHEEL_R - 2, pegAngle);
                    return (
                      <circle
                        key={idx}
                        cx={pt.x}
                        cy={pt.y}
                        r={4.2}
                        fill="#F4F5F7"
                        stroke="#111215"
                        strokeWidth="1.6"
                      />
                    );
                  })}
                </g>

                {/* Center Stationary Hub */}
                <circle
                  cx={WHEEL_CX}
                  cy={WHEEL_CY}
                  r={42}
                  fill="#141519"
                  stroke="#FFD166"
                  strokeWidth="3"
                />
                <circle
                  cx={WHEEL_CX}
                  cy={WHEEL_CY}
                  r={34}
                  fill="#191B1F"
                  stroke="#2B303A"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Center Interactive Spin Medallion Overlay Button */}
              <button
                type="button"
                onClick={handleSpinClick}
                disabled={spinning}
                aria-label={copy.spinBtn}
                title={copy.spinBtn}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-[78px] h-[78px] rounded-full flex flex-col items-center justify-center bg-[#15171C] hover:bg-[#1E2128] border-2 border-[#FFD166] shadow-[0_0_22px_rgba(255,209,102,0.4)] hover:shadow-[0_0_32px_rgba(255,209,102,0.7)] hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:cursor-not-allowed group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD166]"
              >
                <Sparkles
                  className={`w-7 h-7 text-[#FFD166] transition-transform duration-300 group-hover:rotate-12 ${
                    spinning ? 'animate-spin' : ''
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Primary Spin Action Bar Under Wheel */}
          <div className="w-full max-w-[440px] mt-4 space-y-3 relative z-10">
            {spinError && (
              <div className="bg-red-500/10 border border-red-500/35 rounded-sm px-3.5 py-2.5 text-xs text-red-300 text-center">
                {spinError}
              </div>
            )}

            {!currentCustomer ? (
              <button
                type="button"
                onClick={onGoToAccount}
                className="w-full py-3.5 px-5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-sm sm:text-base tracking-wider uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <User className="w-4 h-4" />
                <span>{copy.authRequiredBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={spinning || !effectiveCanSpin}
                onClick={handleSpinClick}
                className="w-full py-3.5 px-5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:bg-[#23262E] disabled:text-[#8E939D] text-[#0D0E11] font-[var(--font-display)] font-bold text-sm sm:text-base tracking-wider uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                <Gift className={`w-4 h-4 ${spinning ? 'animate-bounce' : ''}`} />
                <span>
                  {spinning
                    ? copy.spinningBtn
                    : effectiveCanSpin
                      ? copy.spinBtn
                      : `${copy.cooldownPrefix} ${formatCountdown(cooldownMs)}`}
                </span>
              </button>
            )}

            {/* Quiet Status Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8E939D] px-0.5">
              <div className="flex items-center gap-2 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#B4FF00] shrink-0" />
                {currentCustomer ? (
                  (wheelState?.bonusSpins ?? 0) > 0 ? (
                    <span className="text-[#B4FF00] font-semibold">
                      {copy.bonusSpinsLabel}: {wheelState!.bonusSpins}
                    </span>
                  ) : effectiveCanSpin ? (
                    <span className="text-[#F4F5F7] font-medium">{copy.freeSpinReady}</span>
                  ) : (
                    <span>
                      {copy.nextFreeSpinIn}{' '}
                      <strong className="font-[var(--font-mono)] text-[#F4F5F7]">
                        {formatCountdown(cooldownMs)}
                      </strong>
                    </span>
                  )
                ) : (
                  <span>{copy.authHint}</span>
                )}
              </div>
              <span className="text-[11px] text-[#6E7480]">{copy.orderBonusRule}</span>
            </div>
          </div>
        </section>

        {/* Right Column: Result Reveal, Won Rewards Inventory, Recent Winners */}
        <div className="lg:col-span-5 space-y-5">
          {/* Newly Won Prize Reveal Banner */}
          {lastResult && (
            <div
              className={`rounded-sm p-5 space-y-3.5 animate-fade-in ${
                isLastResultUsed
                  ? 'bg-[#141519] border border-[#2B303A] opacity-75'
                  : 'bg-[#191B1F] border-2 border-[#B4FF00]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div
                    className={`text-[11px] font-bold tracking-[0.14em] uppercase font-[var(--font-mono)] ${
                      isLastResultUsed ? 'text-[#8E939D]' : 'text-[#B4FF00]'
                    }`}
                  >
                    {isLastResultUsed ? copy.bonusUsedBadge : copy.winHeading}
                  </div>
                  <h2
                    className={`font-[var(--font-display)] text-2xl font-bold uppercase tracking-wide ${
                      isLastResultUsed ? 'text-[#8E939D] line-through' : 'text-[#F4F5F7]'
                    }`}
                  >
                    {getPrizeCopy(lastResult.prize).title}
                  </h2>
                  <p className="text-xs text-[#8E939D]">{getPrizeCopy(lastResult.prize).subtitle}</p>
                </div>
                <div
                  className={`w-11 h-11 rounded-sm border flex items-center justify-center shrink-0 ${
                    isLastResultUsed
                      ? 'bg-[#1C1E24] border-[#2B303A] text-[#6E7480]'
                      : 'bg-[#B4FF00]/15 border-[#B4FF00]/45 text-[#B4FF00]'
                  }`}
                >
                  {lastResult.prize.kind === 'discount' ? (
                    <Percent className="w-5 h-5" />
                  ) : lastResult.prize.kind === 'virts_bonus' ? (
                    <Coins className="w-5 h-5" />
                  ) : (
                    <RotateCcw className="w-5 h-5" />
                  )}
                </div>
              </div>

              {lastResult.reward?.promoCode && (
                <div
                  className={`rounded-sm px-3.5 py-2.5 flex items-center justify-between gap-2 border ${
                    isLastResultUsed
                      ? 'bg-[#111215] border-[#22252C] opacity-70'
                      : 'bg-[#111215] border-[#2C303A]'
                  }`}
                >
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#6E7480]">
                      {copy.personalCodeLabel}
                    </div>
                    <div
                      className={`font-[var(--font-mono)] text-sm font-bold tracking-wider ${
                        isLastResultUsed ? 'text-[#8E939D] line-through' : 'text-[#B4FF00]'
                      }`}
                    >
                      {lastResult.reward.promoCode}
                    </div>
                  </div>
                  {!isLastResultUsed && (
                    <button
                      type="button"
                      onClick={() => handleCopyCode(lastResult.reward!.promoCode!)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1E2026] hover:bg-[#2A2D35] text-xs font-semibold text-[#F4F5F7] transition-colors cursor-pointer"
                    >
                      {copiedCode === lastResult.reward.promoCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#B4FF00]" />
                          <span>{copy.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{copy.copyBtn}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}

              {lastResult.prize.kind !== 'extra_spin' && (
                isLastResultUsed ? (
                  <div className="w-full py-2.5 px-4 rounded-sm bg-[#1B1D22] border border-[#252830] text-[#6E7480] font-[var(--font-display)] font-semibold text-xs tracking-wider uppercase text-center select-none">
                    {copy.bonusUsedBtn}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onUseRewardInShop(lastResult.reward ?? undefined)}
                    className="w-full py-2.5 px-4 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{copy.useInShopBtn}</span>
                  </button>
                )
              )}
            </div>
          )}

          {/* My Rewards Inventory */}
          <section className="bg-[#191B1F] border border-[#252830] rounded-sm p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#23262E] pb-3">
              <div className="flex items-center gap-2">
                <TicketIcon className="w-4 h-4 text-[#B4FF00]" />
                <h2 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#F4F5F7]">
                  {copy.myRewardsTitle}
                </h2>
              </div>
              <span className="font-[var(--font-mono)] text-xs text-[#8E939D] tabular-nums">
                {availableRewards.length} {copy.activeCountSuffix}
              </span>
            </div>

            {!currentCustomer ? (
              <p className="text-xs text-[#8E939D] leading-relaxed">{copy.authRequiredDesc}</p>
            ) : availableRewards.length === 0 && usedRewards.length === 0 ? (
              <p className="text-xs text-[#8E939D] leading-relaxed">{copy.emptyRewards}</p>
            ) : (
              <div className="space-y-2.5 max-h-[280px] overflow-y-auto scrollbar-thin pr-1">
                {availableRewards.map((reward) => {
                  const rewardText = getRewardCopy(reward);
                  return (
                  <div
                    key={reward.id}
                    className="bg-[#141519] border border-[#2B303A] rounded-sm p-3.5 flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-[var(--font-display)] text-sm font-bold uppercase text-[#F4F5F7]">
                          {rewardText.title}
                        </div>
                        <div className="text-[11px] text-[#8E939D] tabular-nums">
                          {reward.promoCode ? `${copy.personalCodeLabel}: ` : copy.autoBonusHint}
                          {reward.promoCode && (
                            <span className="font-[var(--font-mono)] text-[#B4FF00] font-semibold">
                              {reward.promoCode}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="font-[var(--font-mono)] text-xs font-bold text-[#B4FF00] shrink-0">
                        {rewardText.shortLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {reward.promoCode && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(reward.promoCode!)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#1E2026] hover:bg-[#2A2D35] text-[11px] font-semibold text-[#E4E6EB] transition-colors cursor-pointer"
                        >
                          {copiedCode === reward.promoCode ? (
                            <>
                              <Check className="w-3 h-3 text-[#B4FF00]" />
                              <span>{copy.copied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>{copy.copyBtn}</span>
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onUseRewardInShop(reward)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-[11px] tracking-wider uppercase transition-colors cursor-pointer ml-auto"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>{copy.applyToOrderBtn}</span>
                      </button>
                    </div>
                  </div>
                  );
                })}

                {usedRewards.map((reward) => {
                  const rewardText = getRewardCopy(reward);
                  return (
                  <div
                    key={reward.id}
                    className="bg-[#121316] border border-[#202228] rounded-sm px-3.5 py-2.5 flex items-center justify-between gap-2 opacity-50 grayscale"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#7E838F] line-through truncate">
                        {rewardText.title}
                      </div>
                      <div className="text-[11px] text-[#555A64] font-[var(--font-mono)]">
                        {copy.usedTag}
                        {reward.usedOrderId ? ` · ${reward.usedOrderId}` : ''}
                      </div>
                    </div>
                    <span className="font-[var(--font-mono)] text-xs text-[#5E646E]">
                      {rewardText.shortLabel}
                    </span>
                  </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Prize Pool & Recent Winners */}
          <section className="bg-[#191B1F] border border-[#252830] rounded-sm p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#23262E] pb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#FFD166]" />
                <h2 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#F4F5F7]">
                  {copy.recentWinnersTitle}
                </h2>
              </div>
              {isOwner && onClearRecentWinners && recentWinners.length > 0 && (
                <button
                  type="button"
                  onClick={onClearRecentWinners}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#221718] hover:bg-red-500/20 text-[11px] font-semibold text-red-300 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{copy.deleteWinnersBtn}</span>
                </button>
              )}
            </div>

            {recentWinners.length === 0 ? (
              <p className="text-xs text-[#8E939D]">{copy.recentEmpty}</p>
            ) : (
              <ul className="divide-y divide-[#22252C]">
                {recentWinners.slice(0, 6).map((winner) => {
                  const winnerText = getWinnerCopy(winner);
                  return (
                  <li
                    key={winner.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="font-semibold text-[#F4F5F7] truncate">
                        {winner.nickname}
                      </span>
                      <span aria-hidden="true" className="text-[#5C616B]">
                        ·
                      </span>
                      <span className="text-[#8E939D] truncate">{winnerText.title}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-[var(--font-mono)] tabular-nums">
                      <span
                        className={
                          winner.rarity === 'legendary'
                            ? 'text-[#FFD166] font-bold'
                            : winner.rarity === 'epic'
                              ? 'text-[#B4FF00] font-bold'
                              : 'text-[#B4B9C2] font-semibold'
                        }
                      >
                        {winnerText.shortLabel}
                      </span>
                      <span className="text-[11px] text-[#5C616B]">{winner.createdAt}</span>
                    </div>
                  </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>

      {showBonusWarningModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#191B1F] border border-[#2E323B] rounded-sm max-w-md w-full p-6 space-y-4 animate-fade-in shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-[#FFD166]/15 border border-[#FFD166]/40 flex items-center justify-center text-[#FFD166] shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-[var(--font-display)] text-lg font-bold uppercase text-[#F4F5F7]">
                  {copy.burnModalTitle}
                </h3>
                <p className="text-xs text-[#8E939D] leading-relaxed mt-1">
                  {copy.burnModalDesc}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowBonusWarningModal(false)}
                className="px-4 py-2 rounded-sm bg-[#23262E] hover:bg-[#2C303A] text-xs font-semibold text-[#F4F5F7] transition-colors cursor-pointer"
              >
                {copy.burnModalCancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShowBonusWarningModal(false);
                  await executeSpin();
                }}
                className="px-4 py-2 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-xs font-bold text-[#0D0E11] uppercase tracking-wider transition-colors cursor-pointer"
              >
                {copy.burnModalConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
