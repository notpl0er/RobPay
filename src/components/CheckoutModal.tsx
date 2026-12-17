import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Clock,
  Coins,
  CreditCard,
  ExternalLink,
  Gift,
  Loader2,
  Package,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Ticket as TicketIcon,
  X,
} from 'lucide-react';
import { AppCopy } from '../i18n';
import { LangCode, WheelReward } from '../types';
import {
  CURRENCIES,
  CurrencyCode,
  convertRubAmount,
  formatCurrencyAmount,
  getLocaleForLang,
} from '../utils/currency';

export type { CurrencyCode };

interface PaymentOption {
  id: string;
  title: string;
  subtitle?: string;
  popular?: boolean;
  cardBadge?: boolean;
  brand: 'sbp-a' | 'sbp-m' | 'mir' | 'paypal' | 'card' | 'wallet';
}

function isSafeHttpsUrl(raw: string | null | undefined): raw is string {
  if (!raw || typeof raw !== 'string') return false;
  try {
    return new URL(raw).protocol === 'https:';
  } catch {
    return false;
  }
}

export interface CheckoutStarterPack {
  tier: 1 | 2 | 3;
  name: string;
  priceRub: number;
  virtsAmount: number;
}

interface CheckoutModalProps {
  isOpen: boolean;
  language?: LangCode;
  copy: AppCopy['purchases']['checkoutModal'];
  wheelCopy?: AppCopy['wheel'];
  virtsUnit: string;
  server: string;
  initialAmountK: number;
  starterPack?: CheckoutStarterPack | null;
  availableWheelRewards?: WheelReward[];
  preselectedWheelReward?: WheelReward | null;
  initialCurrency: CurrencyCode;
  initialPaymentMethod: string;
  onClose: () => void;
  onConfirmAndPay: (payload: {
    amountK: number;
    currency: CurrencyCode;
    paymentMethod: string;
    finalPriceRub: number;
    convertedPrice: number;
    promoCode?: string;
    starterPackTier?: 1 | 2 | 3;
    wheelRewardId?: string;
  }) => Promise<{
    ok: boolean;
    payUrl?: string;
    paypalOrderId?: string;
    paypalCurrency?: 'USD' | 'EUR';
    paypalAmount?: number;
    walletMode?: 'applepay' | 'googlepay' | null;
    completed?: boolean;
    orderId?: string;
    error?: string;
  }>;
  onValidatePromo: (
    code: string
  ) => Promise<{ valid: boolean; code?: string; discountPercent?: number; error?: string }>;
  onCheckPayment?: (orderId: string) => Promise<{ paid: boolean; state?: string } | void>;
  onOrderCreatedFallback?: () => void;
}

const RATE_PER_1K_RUB = 0.95;
const MIN_AMOUNT_K = 500;
const MAX_AMOUNT_K = 50000;

function SbpTriangleIcon() {
  return (
    <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" aria-hidden="true">
      <polygon points="18,4 9,14 18,19" fill="#5B57A2" />
      <polygon points="18,4 27,14 18,19" fill="#D9272E" />
      <polygon points="9,14 9,23 18,19" fill="#0088CC" />
      <polygon points="27,14 27,23 18,19" fill="#F9B233" />
      <polygon points="9,23 18,32 18,19" fill="#18A558" />
      <polygon points="27,23 18,32 18,19" fill="#7D3F98" />
    </svg>
  );
}

function MirLogoMark() {
  return (
    <svg viewBox="0 0 110 34" className="w-20 h-7 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="robpayMirGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1DB954" />
          <stop offset="100%" stopColor="#1E88E5" />
        </linearGradient>
      </defs>
      <path d="M8 28V7h8l6 13 6-13h8v21h-7V16l-5 12h-4l-5-12v12H8z" fill="#1DB954" />
      <path d="M43 28V7h7v12l9-12h7v21h-7V16l-9 12h-7z" fill="#18A974" />
      <path d="M74 28V7h16c6 0 10 3 10 7.5S96 22 90 22h-9v6h-7zm7-11.5h8c2.4 0 4-1 4-2.5s-1.6-2.5-4-2.5h-8v5z" fill="url(#robpayMirGrad)" />
      <path d="M74 7h27c-1.5 3.5-5 5-9.5 5H74V7z" fill="#1E88E5" />
    </svg>
  );
}

function PayPalLogoMark() {
  return (
    <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" aria-hidden="true">
      <path
        d="M12.5 7h8.2c3.5 0 5.6 1.8 5 5.1-.7 4-3.7 5.9-7.5 5.9h-2.4l-1.3 8H9.8L12.5 7z"
        fill="#0070BA"
      />
      <path
        d="M15.8 11.5h6.5c2.8 0 4.5 1.4 4 4.2-.6 3.3-3 4.8-6.2 4.8h-2l-1.1 7h-4.1l2.9-16z"
        fill="#00A1E4"
        opacity="0.92"
      />
    </svg>
  );
}



function RobCoinIcon() {
  return (
    <svg viewBox="0 0 28 28" className="w-5 h-5 shrink-0" aria-hidden="true">
      <polygon points="14,2 25,8.5 25,19.5 14,26 3,19.5 3,8.5" fill="#B4FF00" />
      <polygon points="14,5.5 21.5,10 21.5,18 14,22.5 6.5,18 6.5,10" fill="#0D0E11" />
      <path d="M10.5 15.5l3.5-4.5 3.5 4.5-3.5 3.5-3.5-3.5z" fill="#B4FF00" />
    </svg>
  );
}

function PromoCouponArt() {
  return (
    <svg viewBox="0 0 64 52" className="w-11 h-9 shrink-0" aria-hidden="true">
      <g transform="rotate(-12 32 26)">
        <rect x="10" y="10" width="44" height="28" rx="4" fill="#A3EB00" opacity="0.35" />
      </g>
      <g transform="rotate(8 32 26)">
        <rect x="8" y="12" width="46" height="28" rx="4" fill="#B4FF00" />
        <circle cx="8" cy="26" r="4.5" fill="#1A1C22" />
        <circle cx="54" cy="26" r="4.5" fill="#1A1C22" />
        <line x1="22" y1="16" x2="22" y2="36" stroke="#0D0E11" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.45" />
      </g>
    </svg>
  );
}

export default function CheckoutModal({
  isOpen,
  language = 'RU',
  copy,
  wheelCopy,
  virtsUnit,
  server,
  initialAmountK,
  starterPack = null,
  availableWheelRewards = [],
  preselectedWheelReward = null,
  initialCurrency,
  initialPaymentMethod,
  onClose,
  onConfirmAndPay,
  onValidatePromo,
  onCheckPayment,
  onOrderCreatedFallback,
}: CheckoutModalProps) {
  const locale = getLocaleForLang(language);
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency);
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState<boolean>(false);
  const [selectedMethodId, setSelectedMethodId] = useState<string>('sbp-a');
  const [promoInput, setPromoInput] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountPercent: number } | null>(null);
  const [promoStatus, setPromoStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [promoChecking, setPromoChecking] = useState<boolean>(false);
  const [selectedBonusRewardId, setSelectedBonusRewardId] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>('');
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);
  const [invoiceUrl, setInvoiceUrl] = useState<string | null>(null);
  const [invoiceGateway, setInvoiceGateway] = useState<'cactuspay' | 'paypal' | null>(null);
  const [invoiceExpiresAt, setInvoiceExpiresAt] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [checkingPayment, setCheckingPayment] = useState<boolean>(false);
  const [paymentCheckMessage, setPaymentCheckMessage] = useState<string>('');

  const currencyRef = useRef<HTMLDivElement>(null);

  const lockedAmountK = starterPack
    ? Math.round(starterPack.virtsAmount / 1000)
    : Math.max(MIN_AMOUNT_K, Math.min(MAX_AMOUNT_K, initialAmountK || MIN_AMOUNT_K));

  useEffect(() => {
    if (!isOpen) return;
    setCurrency(initialCurrency);
    setPromoInput('');
    setAppliedPromo(null);
    setPromoStatus(null);
    setPromoChecking(false);
    setSelectedBonusRewardId(null);

    if (preselectedWheelReward && preselectedWheelReward.status === 'available') {
      if (
        preselectedWheelReward.kind === 'discount' &&
        preselectedWheelReward.promoCode &&
        typeof preselectedWheelReward.discountPercent === 'number'
      ) {
        setPromoInput(preselectedWheelReward.promoCode);
        setAppliedPromo({
          code: preselectedWheelReward.promoCode,
          discountPercent: preselectedWheelReward.discountPercent,
        });
        setPromoStatus({
          type: 'ok',
          text: `${copy.promoApplied}: ${preselectedWheelReward.promoCode} (-${preselectedWheelReward.discountPercent}%)`,
        });
      } else if (
        preselectedWheelReward.kind === 'virts_bonus' &&
        preselectedWheelReward.bonusVirts
      ) {
        setSelectedBonusRewardId(preselectedWheelReward.id);
      }
    }

    setTermsAccepted(true);
    setSubmitError('');
    setCreatedOrderId(null);
    setInvoiceUrl(null);
    setInvoiceGateway(null);
    setInvoiceExpiresAt(null);
    setCheckingPayment(false);
    setPaymentCheckMessage('');
    setCurrencyMenuOpen(false);

    if (initialCurrency === 'UAH') {
      setSelectedMethodId('paypal-uah');
    } else if (initialCurrency === 'USD' || initialCurrency === 'EUR') {
      setSelectedMethodId('paypal');
    } else if (/карт|card/i.test(initialPaymentMethod)) {
      setSelectedMethodId('mir');
    } else {
      setSelectedMethodId('sbp-a');
    }
  }, [
    isOpen,
    initialAmountK,
    initialCurrency,
    initialPaymentMethod,
    preselectedWheelReward,
    copy.promoApplied,
  ]);

  const paymentOptions: PaymentOption[] = useMemo(() => {
    if (currency === 'RUB') {
      return [
        { id: 'sbp-a', title: 'СБП А', subtitle: 'QRCODE', popular: true, brand: 'sbp-a' },
        { id: 'sbp-m', title: 'СБП М', subtitle: 'QRCODE', brand: 'sbp-m' },
        { id: 'mir', title: 'МИР', cardBadge: true, brand: 'mir' },
        { id: 'card-ru', title: 'VISA / MC', subtitle: 'КАРТА РФ', cardBadge: true, brand: 'card' },
      ];
    }
    if (currency === 'UAH') {
      return [
        { id: 'paypal-uah', title: 'PAYPAL', subtitle: 'UAH → USD', popular: true, brand: 'paypal' },
      ];
    }
    return [
      { id: 'paypal', title: 'PAYPAL', subtitle: `${currency} · CHECKOUT`, popular: true, brand: 'paypal' },
    ];
  }, [currency]);

  useEffect(() => {
    if (!paymentOptions.some((opt) => opt.id === selectedMethodId)) {
      setSelectedMethodId(paymentOptions[0]?.id ?? 'sbp-a');
    }
  }, [paymentOptions, selectedMethodId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [isOpen, submitting, onClose]);

  useEffect(() => {
    if (!isOpen || !invoiceUrl || !invoiceExpiresAt) return;
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, invoiceUrl, invoiceExpiresAt]);

  if (!isOpen) return null;

  const currObj = CURRENCIES[currency];
  const discountRate = appliedPromo ? appliedPromo.discountPercent / 100 : 0;
  const basePriceRub = starterPack
    ? starterPack.priceRub
    : Math.max(10, Math.round(lockedAmountK * RATE_PER_1K_RUB));
  const finalPriceRub = Math.max(10, Math.round(basePriceRub * (1 - discountRate)));

  const formatConverted = (rub: number) => convertRubAmount(rub, currency);
  const formatAmountNumber = (val: number) =>
    val.toLocaleString(locale, {
      minimumFractionDigits: Math.abs(val % 1) > 0.001 ? 2 : 0,
      maximumFractionDigits: 2,
    });

  const baseConverted = formatConverted(basePriceRub);
  const finalConverted = formatConverted(finalPriceRub);

  const selectedOption =
    paymentOptions.find((opt) => opt.id === selectedMethodId) ?? paymentOptions[0];
  const resolvedPaymentLabel = selectedOption
    ? `${selectedOption.title}${selectedOption.subtitle ? ` (${selectedOption.subtitle})` : ''}`
    : currency === 'RUB'
      ? 'СБП / QR'
      : 'PAYPAL';

  const handleApplyPromo = async () => {
    const normalized = promoInput.trim().toUpperCase();
    if (!normalized) {
      setAppliedPromo(null);
      setPromoStatus(null);
      return;
    }
    setPromoChecking(true);
    try {
      const result = await onValidatePromo(normalized);
      if (!result.valid || !result.code || typeof result.discountPercent !== 'number') {
        setAppliedPromo(null);
        setPromoStatus({ type: 'err', text: result.error ?? copy.promoInvalid });
        return;
      }
      setAppliedPromo({ code: result.code, discountPercent: result.discountPercent });
      setPromoStatus({
        type: 'ok',
        text: `${copy.promoApplied}: ${result.code} (-${result.discountPercent}%)`,
      });
    } finally {
      setPromoChecking(false);
    }
  };

  const handleResetPromo = () => {
    setPromoInput('');
    setAppliedPromo(null);
    setPromoStatus(null);
  };

  const activeGateway: 'cactuspay' | 'paypal' = currency === 'RUB' ? 'cactuspay' : 'paypal';
  const gatewayName = copy.gateways[activeGateway];
  const activeInvoiceGatewayName = copy.gateways[invoiceGateway ?? activeGateway];
  const safeInvoiceHref = isSafeHttpsUrl(invoiceUrl) ? invoiceUrl : null;
  const formatGatewayText = (template: string, name: string) => template.replace(/\{gateway\}/g, name);

  const activeDiscountRewards = availableWheelRewards.filter(
    (r) => r.status === 'available' && r.kind === 'discount' && Boolean(r.promoCode)
  );
  const activeBonusRewards = availableWheelRewards.filter(
    (r) => r.status === 'available' && r.kind === 'virts_bonus' && Boolean(r.bonusVirts)
  );
  const selectedBonusReward =
    activeBonusRewards.find((r) => r.id === selectedBonusRewardId) ?? null;

  const handlePayClick = async () => {
    if (!termsAccepted) {
      setSubmitError(copy.termsError);
      return;
    }
    setSubmitError('');
    setPaymentCheckMessage('');
    setSubmitting(true);
    try {
      const chosenGateway = activeGateway;
      const result = await onConfirmAndPay({
        amountK: lockedAmountK,
        currency,
        paymentMethod: resolvedPaymentLabel,
        finalPriceRub,
        convertedPrice: finalConverted,
        ...(appliedPromo ? { promoCode: appliedPromo.code } : {}),
        ...(starterPack ? { starterPackTier: starterPack.tier } : {}),
        ...(selectedBonusReward ? { wheelRewardId: selectedBonusReward.id } : {}),
      });
      if (!result.ok) {
        if (result.orderId) {
          setCreatedOrderId(result.orderId);
        }
        setSubmitError(result.error ?? copy.orderCreatedFallback);
        return;
      }
      if (result.completed) {
        onClose();
        return;
      }
      if (result.payUrl && isSafeHttpsUrl(result.payUrl)) {
        if (result.orderId) {
          setCreatedOrderId(result.orderId);
        }
        setInvoiceGateway(chosenGateway);
        setInvoiceUrl(result.payUrl);
        setInvoiceExpiresAt(Date.now() + 10 * 60 * 1000);
        setNowMs(Date.now());
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyInvoice = async () => {
    if (!createdOrderId || !onCheckPayment || checkingPayment) return;
    setCheckingPayment(true);
    setPaymentCheckMessage('');
    try {
      const checkRes = await onCheckPayment(createdOrderId);
      if (checkRes && checkRes.paid) {
        onClose();
      } else {
        setPaymentCheckMessage(formatGatewayText(copy.paymentStillWaiting, activeInvoiceGatewayName));
      }
    } finally {
      setCheckingPayment(false);
    }
  };

  const renderMethodGraphic = (opt: PaymentOption) => {
    if (opt.brand === 'sbp-a' || opt.brand === 'sbp-m') {
      return (
        <div className="flex items-center gap-2">
          <SbpTriangleIcon />
          <div className="text-left leading-tight">
            <div className="font-[var(--font-display)] text-sm sm:text-base font-bold tracking-wide text-[#F4F5F7]">
              {opt.title}
            </div>
            <div className="font-[var(--font-mono)] text-[10px] font-semibold tracking-wider text-[#B4B9C2]">
              {opt.subtitle}
            </div>
          </div>
        </div>
      );
    }
    if (opt.brand === 'mir') {
      return <MirLogoMark />;
    }
    if (opt.brand === 'paypal') {
      return (
        <div className="flex items-center gap-2.5">
          <PayPalLogoMark />
          <div className="text-left leading-tight">
            <div className="font-[var(--font-display)] text-sm sm:text-base font-bold tracking-wide text-[#F4F5F7]">
              {opt.title}
            </div>
            {opt.subtitle && (
              <div className="font-[var(--font-mono)] text-[10px] text-[#8E939D]">
                {opt.subtitle}
              </div>
            )}
          </div>
        </div>
      );
    }
    return (
      <div className="flex flex-col items-center gap-1">
        <div className="w-7 h-7 rounded-sm bg-[#23262E] border border-[#323640] flex items-center justify-center text-[#B4FF00]">
          {opt.brand === 'wallet' ? (
            <QrCode className="w-3.5 h-3.5" />
          ) : (
            <CreditCard className="w-3.5 h-3.5" />
          )}
        </div>
        <div className="text-center leading-tight">
          <div className="font-[var(--font-display)] text-xs sm:text-sm font-bold text-[#F4F5F7]">
            {opt.title}
          </div>
          {opt.subtitle && (
            <div className="font-[var(--font-mono)] text-[10px] text-[#8E939D]">
              {opt.subtitle}
            </div>
          )}
        </div>
      </div>
    );
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[880px] max-h-[95vh] flex flex-col bg-[#131418] border border-[#262930] rounded-lg shadow-[0_28px_80px_rgba(0,0,0,0.85)] overflow-hidden animate-fade-in">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3 border-b border-[#22252C] flex items-center justify-between gap-4 bg-[#16181D] shrink-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <h2
              id="checkout-modal-title"
              className="font-[var(--font-display)] text-lg sm:text-xl font-bold uppercase tracking-wide text-[#F4F5F7]"
            >
              {copy.title}
            </h2>
            <span aria-hidden="true" className="text-[#5C616B]">
              ·
            </span>
            <span className="font-[var(--font-mono)] text-xs sm:text-sm font-semibold text-[#B4FF00] tabular-nums">
              {server}
            </span>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label={copy.closeModalAria}
            className="p-1.5 rounded-sm text-[#8E939D] hover:text-[#F4F5F7] hover:bg-[#20232B] transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-4 overflow-y-auto scrollbar-thin">
          {/* Left Column: Currency + Payment Methods */}
          <div className="space-y-3">
            {/* Currency Switcher Row */}
            <div
              ref={currencyRef}
              className="relative bg-[#1A1C22] border border-[#262930] rounded-md px-3.5 py-2 flex items-center justify-between gap-3"
            >
              <span className="text-xs sm:text-sm text-[#B4B9C2] font-medium">
                {copy.methodsFor}{' '}
                <span className="font-[var(--font-mono)] text-[#B4FF00] font-semibold">
                  {gatewayName}
                </span>
              </span>

              <button
                type="button"
                onClick={() => setCurrencyMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-[#131418] border border-[#2A2E38] hover:border-[#B4FF00] text-xs sm:text-sm font-[var(--font-mono)] font-semibold text-[#F4F5F7] transition-colors cursor-pointer"
              >
                <span>{currObj.flag}</span>
                <span>{currObj.code}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#8E939D] transition-transform ${
                    currencyMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {currencyMenuOpen && (
                <div className="absolute right-3.5 top-[calc(100%+6px)] w-52 bg-[#141519] border border-[#2A2D35] border-t-2 border-t-[#B4FF00] rounded-sm shadow-[0_14px_36px_rgba(0,0,0,0.75)] z-30 divide-y divide-[#22252C]">
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                    const item = CURRENCIES[code];
                    const active = code === currency;
                    const itemGateway =
                      code === 'RUB' ? copy.gateways.cactuspay : copy.gateways.paypal;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          setCurrency(code);
                          setInvoiceUrl(null);
                          setInvoiceGateway(null);
                          setInvoiceExpiresAt(null);
                          setCreatedOrderId(null);
                          setSubmitError('');
                          setPaymentCheckMessage('');
                          setCurrencyMenuOpen(false);
                        }}
                        className={`w-full px-3.5 py-2 flex items-center justify-between text-xs font-[var(--font-mono)] transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#B4FF00]/12 text-[#B4FF00] font-bold'
                            : 'text-[#E4E6EB] hover:bg-[#1E2026]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{item.flag}</span>
                          <span>{item.code}</span>
                        </span>
                        <span className="text-[10px] text-[#8E939D]">{itemGateway}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Payment Method Cards Grid */}
            <div
              className={`grid gap-2.5 ${
                paymentOptions.length === 4 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
              }`}
            >
              {paymentOptions.map((opt) => {
                const isSelected = selectedMethodId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedMethodId(opt.id)}
                    className={`relative ${
                      paymentOptions.length === 4 ? 'h-[74px]' : 'h-[84px]'
                    } rounded-md border px-2.5 py-2 flex items-center justify-center transition-all cursor-pointer overflow-hidden ${
                      isSelected
                        ? 'border-[#B4FF00] bg-[#B4FF00]/8 shadow-[0_0_0_1px_rgba(180,255,0,0.25)]'
                        : 'border-[#262930] bg-[#1A1C22] hover:border-[#3A3F4B] hover:bg-[#1E2128]'
                    }`}
                  >
                    {opt.popular && (
                      <span className="absolute top-0 right-0 bg-[#B4FF00] text-[#0D0E11] text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-bl-sm">
                        {copy.popularTag}
                      </span>
                    )}
                    {opt.cardBadge && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 left-1.5 w-4 h-3.5 rounded-xs bg-[#2A62FF]/20 border border-[#3B82F6]/40 flex items-center justify-center text-[#60A5FA]"
                      >
                        <CreditCard className="w-2.5 h-2.5" />
                      </span>
                    )}
                    {renderMethodGraphic(opt)}
                  </button>
                );
              })}
            </div>

            {currency === 'UAH' && (
              <p className="text-[11px] text-[#8E939D] leading-snug px-1">
                {copy.uahPaypalHint}{' '}
                <span className="font-[var(--font-mono)] text-[#B4B9C2]">
                  (≈ {currObj.symbol}{formatAmountNumber(formatConverted(finalPriceRub))} → $
                  {formatAmountNumber(convertRubAmount(finalPriceRub, 'USD'))} USD)
                </span>
              </p>
            )}
          </div>

          {/* Right Column: Amount, Promo, Agreement, Summary & Pay CTA */}
          <div className="space-y-2.5">
            {/* Locked Order Price Box */}
            <div className="bg-[#1A1C22] border border-[#262930] rounded-md p-3 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#B4B9C2] font-medium">{copy.amountTitle}</span>
                <span className="font-[var(--font-mono)] text-[#8E939D] tabular-nums">
                  {starterPack
                    ? starterPack.name
                    : `${(lockedAmountK * 1000).toLocaleString(locale)} ${virtsUnit}`}
                </span>
              </div>

              <div className="border border-[#B4FF00]/75 bg-[#121316] rounded-md px-3.5 py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-baseline gap-1.5 min-w-0 flex-wrap">
                  <span className="font-[var(--font-mono)] text-lg font-bold text-[#8E939D]">
                    {currObj.symbol}
                  </span>
                  <span className="font-[var(--font-display)] text-xl sm:text-2xl font-bold text-[#F4F5F7] tabular-nums leading-none">
                    {formatAmountNumber(finalConverted)}
                  </span>
                  {discountRate > 0 && appliedPromo && (
                    <>
                      <span className="font-[var(--font-mono)] text-xs text-[#6E7480] line-through tabular-nums">
                        {formatAmountNumber(baseConverted)}
                      </span>
                      <span className="font-[var(--font-mono)] text-[10px] font-bold text-[#B4FF00] bg-[#B4FF00]/12 border border-[#B4FF00]/35 px-1.5 py-0.5 rounded-xs tabular-nums">
                        -{appliedPromo.discountPercent}%
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Promo Code Card */}
            <div className="relative overflow-hidden bg-[#B4FF00]/8 border border-[#B4FF00]/30 rounded-md p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#F4F5F7]">
                  {copy.promoTitle}
                </span>
                <div className="-mt-1 -mr-1 opacity-90">
                  <PromoCouponArt />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-2 bg-[#131418]/95 border border-[#2C303A] focus-within:border-[#B4FF00] rounded-sm px-2.5 py-1.5">
                  <TicketIcon className="w-3.5 h-3.5 text-[#B4FF00] shrink-0" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyPromo();
                      }
                    }}
                    placeholder={copy.promoPlaceholder}
                    className="w-full bg-transparent text-xs text-[#F4F5F7] placeholder-[#6B7280] focus:outline-none uppercase font-[var(--font-mono)]"
                  />
                </div>

                {appliedPromo ? (
                  <button
                    type="button"
                    onClick={handleResetPromo}
                    className="px-3 py-1.5 rounded-sm bg-[#23262E] hover:bg-[#2F333E] text-xs font-semibold text-[#F4F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copy.promoRemove}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={promoChecking}
                    onClick={() => void handleApplyPromo()}
                    className="px-3 py-1.5 rounded-sm bg-[#23262E] hover:bg-[#2F333E] disabled:opacity-50 text-xs font-semibold text-[#F4F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copy.promoApply}
                  </button>
                )}
              </div>

              {promoStatus && (
                <p
                  className={`text-[11px] font-medium ${
                    promoStatus.type === 'ok' ? 'text-[#B4FF00]' : 'text-red-400'
                  }`}
                >
                  {promoStatus.text}
                </p>
              )}

              {(activeDiscountRewards.length > 0 || activeBonusRewards.length > 0) && (
                <div className="pt-2 border-t border-[#B4FF00]/20 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#E4E6EB]">
                    <Gift className="w-3.5 h-3.5 text-[#B4FF00] shrink-0" />
                    <span>{copy.wheelRewardsTitle}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeDiscountRewards.map((reward) => {
                      const isApplied = appliedPromo?.code === reward.promoCode;
                      return (
                        <button
                          key={reward.id}
                          type="button"
                          onClick={() => {
                            if (!reward.promoCode || !reward.discountPercent) return;
                            setPromoInput(reward.promoCode);
                            setAppliedPromo({
                              code: reward.promoCode,
                              discountPercent: reward.discountPercent,
                            });
                            setPromoStatus({
                              type: 'ok',
                              text: `${copy.promoApplied}: ${reward.promoCode} (-${reward.discountPercent}%)`,
                            });
                          }}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm border text-[11px] font-[var(--font-mono)] transition-colors cursor-pointer ${
                            isApplied
                              ? 'bg-[#B4FF00] border-[#B4FF00] text-[#0D0E11] font-bold'
                              : 'bg-[#131418] border-[#2E323B] hover:border-[#B4FF00] text-[#E4E6EB]'
                          }`}
                        >
                          <span>{wheelCopy?.prizes[reward.prizeId]?.shortLabel ?? reward.shortLabel}</span>
                          <span className="opacity-75">· {reward.promoCode}</span>
                        </button>
                      );
                    })}
                    {activeBonusRewards.map((reward) => {
                      const isSelected = selectedBonusRewardId === reward.id;
                      return (
                        <button
                          key={reward.id}
                          type="button"
                          onClick={() =>
                            setSelectedBonusRewardId((prev) =>
                              prev === reward.id ? null : reward.id
                            )
                          }
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm border text-[11px] font-[var(--font-mono)] transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#B4FF00] border-[#B4FF00] text-[#0D0E11] font-bold'
                              : 'bg-[#131418] border-[#2E323B] hover:border-[#B4FF00] text-[#E4E6EB]'
                          }`}
                        >
                          <Coins className="w-3 h-3 shrink-0" />
                          <span>{wheelCopy?.prizes[reward.prizeId]?.shortLabel ?? reward.shortLabel}</span>
                          <span className="opacity-80">
                            {isSelected ? `· ${copy.wheelBonusApplied}` : `· ${copy.wheelUseDiscount}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Terms & Age Checkbox */}
            <label className="flex items-center gap-2 cursor-pointer select-none py-0.5">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => {
                  setTermsAccepted(e.target.checked);
                  if (e.target.checked && submitError === copy.termsError) {
                    setSubmitError('');
                  }
                }}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`w-4 h-4 rounded-xs border flex items-center justify-center shrink-0 transition-colors ${
                  termsAccepted
                    ? 'bg-[#B4FF00] border-[#B4FF00] text-[#0D0E11]'
                    : 'bg-[#131418] border-[#3A3F4B] text-transparent'
                }`}
              >
                <Check className="w-3 h-3" strokeWidth={3} />
              </span>
              <span className="text-[11px] text-[#B4B9C2] leading-snug">
                {copy.termsLabel}
              </span>
            </label>

            {/* Receive Summary & Pay Button */}
            <div className="bg-[#1A1C22] border border-[#262930] rounded-md p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#B4B9C2] font-medium">
                  {copy.youReceive}
                </span>
                <div className="flex flex-col items-end gap-0.5">
                  <div className="flex items-center gap-2 font-[var(--font-display)] text-base sm:text-lg font-bold text-[#F4F5F7] tabular-nums">
                    {starterPack ? (
                      <>
                        <span className="text-[#B4FF00]">{starterPack.name}</span>
                        <Package className="w-5 h-5 text-[#B4FF00] shrink-0" />
                      </>
                    ) : (
                      <>
                        <span>
                          {(lockedAmountK * 1000).toLocaleString(locale)} {virtsUnit}
                        </span>
                        <RobCoinIcon />
                      </>
                    )}
                  </div>
                  {selectedBonusReward?.bonusVirts && (
                    <div className="font-[var(--font-mono)] text-xs font-semibold text-[#B4FF00] tabular-nums">
                      + {selectedBonusReward.bonusVirts.toLocaleString(locale)} {virtsUnit} ({copy.wheelBonusLabel})
                    </div>
                  )}
                </div>
              </div>

              {submitError && (
                <div className="bg-red-500/10 border border-red-500/35 rounded-sm p-2.5 text-xs text-red-300 space-y-1.5">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      {createdOrderId && (
                        <div className="font-[var(--font-mono)] font-semibold text-[#F4F5F7]">
                          {copy.orderCreatedFallback}: {createdOrderId}
                        </div>
                      )}
                      <div>{submitError}</div>
                    </div>
                  </div>
                  {createdOrderId && onOrderCreatedFallback && (
                    <button
                      type="button"
                      onClick={() => {
                        onOrderCreatedFallback();
                        onClose();
                      }}
                      className="px-2.5 py-1 rounded-sm bg-[#23262E] hover:bg-[#2F333E] text-[#F4F5F7] font-semibold transition-colors cursor-pointer"
                    >
                      {copy.goToHistoryBtn}
                    </button>
                  )}
                </div>
              )}

              {safeInvoiceHref ? (
                <div className="bg-[#B4FF00]/10 border border-[#B4FF00]/45 rounded-sm p-3 space-y-2.5">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-bold text-[#B4FF00] uppercase tracking-wider">
                        {formatGatewayText(copy.invoiceReadyTitle, activeInvoiceGatewayName)}
                        {createdOrderId ? ` · ${createdOrderId}` : ''}
                      </div>
                      {invoiceExpiresAt && (
                        <span className="inline-flex items-center gap-1 font-[var(--font-mono)] text-xs font-semibold text-amber-300 tabular-nums">
                          <Clock className="w-3 h-3" />
                          <span>
                            {(() => {
                              const remSec = Math.max(0, Math.ceil((invoiceExpiresAt - nowMs) / 1000));
                              const m = Math.floor(remSec / 60);
                              const s = remSec % 60;
                              return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
                            })()}
                          </span>
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#B4B9C2] leading-snug">
                      {formatGatewayText(copy.invoiceReadyDesc, activeInvoiceGatewayName)}
                    </p>
                    <p className="text-[11px] text-amber-300/90 leading-snug">
                      {copy.paymentWindowHint}
                    </p>
                  </div>
                  {paymentCheckMessage && (
                    <p className="text-[11px] text-amber-300 leading-snug">
                      {paymentCheckMessage}
                    </p>
                  )}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <a
                      href={safeInvoiceHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-3 rounded-md bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs sm:text-sm tracking-wide uppercase transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>{formatGatewayText(copy.openPayPageBtn, activeInvoiceGatewayName)}</span>
                    </a>
                    {createdOrderId && onCheckPayment && (
                      <button
                        type="button"
                        disabled={checkingPayment}
                        onClick={() => void handleVerifyInvoice()}
                        className="py-2.5 px-3 rounded-md bg-[#23262E] hover:bg-[#2F333E] disabled:opacity-50 text-[#F4F5F7] text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw
                          className={`w-3.5 h-3.5 ${checkingPayment ? 'animate-spin text-[#B4FF00]' : ''}`}
                        />
                        <span>{checkingPayment ? copy.checkingPayBtn : copy.checkPayStatusBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePayClick}
                  className="w-full py-2.5 px-4 rounded-md bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-60 text-[#0D0E11] font-[var(--font-display)] font-bold text-sm sm:text-base tracking-wide uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{copy.processingBtn}</span>
                    </>
                  ) : (
                    <span>
                      {copy.payBtnPrefix} {formatCurrencyAmount(finalConverted, currency, language)}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer Legal/Trust Strip */}
        <div className="px-4 sm:px-6 py-2 border-t border-[#22252C] bg-[#101114] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E7480] shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B4FF00]" />
            <span>{formatGatewayText(copy.footerNote, gatewayName)}</span>
          </span>
          <span className="font-[var(--font-mono)] tabular-nums">{resolvedPaymentLabel}</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
