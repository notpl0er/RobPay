import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  Gift,
  Layers,
  LifeBuoy,
  Lock,
  MessageSquare,
  Package,
  RotateCcw,
  Send,
  ShoppingBag,
  Star,
  Ticket as TicketIcon,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { AppCopy } from '../i18n';
import { CustomerUser, LangCode, Order, Ticket, WheelReward } from '../types';
import {
  formatOrderDisplayPrice,
  formatRubPriceForLang,
  getCurrencyForLang,
  getLocaleForLang,
} from '../utils/currency';
import CheckoutModal, { CheckoutStarterPack } from './CheckoutModal';
import RobRunCashPile from './RobRunCashPile';
import starterTier1Banner from '../assets/images/starter_tier1_banner_1797328347353.jpg';
import starterTier2Banner from '../assets/images/starter_tier2_banner_1797328348427.jpg';
import starterTier3Banner from '../assets/images/starter_tier3_banner_1797328347830.jpg';

interface PurchasesViewProps {
  language: LangCode;
  copy: AppCopy['purchases'];
  wheelCopy?: AppCopy['wheel'];
  supportCopy: AppCopy['support'];
  currentCustomer: CustomerUser | null;
  orders: Order[];
  tickets: Ticket[];
  activeChatTicketId: string | null;
  reviewedOrderIds: Set<string>;
  defaultServer?: string;
  availableWheelRewards?: WheelReward[];
  preselectedWheelReward?: WheelReward | null;
  onClearPreselectedWheelReward?: () => void;
  onGoToAccount: () => void;
  onSelectChatTicket: (ticketId: string | null) => void;
  onSendChatReply: (
    ticketId: string,
    text: string
  ) => Promise<{ ok: boolean; error?: string } | void>;
  onOpenTicketInSupport: (ticketId: string) => void;
  onCreateOrder: (
    order: Omit<Order, 'id' | 'status' | 'createdAt'>
  ) => Promise<{ ok: boolean; order?: Order; error?: string }>;
  onPayOrder: (orderId: string) => Promise<{
    ok: boolean;
    payUrl?: string;
    paypalOrderId?: string;
    paypalCurrency?: 'USD' | 'EUR';
    paypalAmount?: number;
    walletMode?: 'applepay' | 'googlepay' | null;
    completed?: boolean;
    error?: string;
  }>;
  onOpenWalletCheckout?: (orderId: string, method: 'applepay' | 'googlepay') => void;
  onCheckPayment?: (orderId: string) => Promise<{ paid: boolean; state?: string } | void>;
  onValidatePromo: (
    code: string
  ) => Promise<{ valid: boolean; code?: string; discountPercent?: number; error?: string }>;
  onGoToReviewOrder: (orderId: string) => void;
  onAskSupportForOrder: (orderId: string) => void;
  onDeleteOrder: (orderId: string) => Promise<void>;
}

const PRESET_AMOUNTS = [500, 1000, 1500, 2500, 5000, 10000];
const MIN_AMOUNT_K = 500;
const MAX_AMOUNT_K = 50000;
const RATE_PER_1K_RUB = 0.95;
const STARTER_TIER_BANNERS: readonly [string, string, string] = [
  starterTier1Banner,
  starterTier2Banner,
  starterTier3Banner,
];

interface StarterPackItem {
  title: string;
  images: string[];
  cashAmountK?: number;
}

interface StarterTierBundle {
  tier: 0 | 1 | 2;
  equivalentK: number;
  virtsTitle: string;
  priceRub: number;
  items: StarterPackItem[];
}

const STARTER_TIER_BUNDLES: readonly StarterTierBundle[] = [
  {
    tier: 0,
    equivalentK: 840,
    priceRub: 800,
    virtsTitle: '500 000 виртов',
    items: [
      {
        title: '500 000 виртов',
        images: [],
        cashAmountK: 500,
      },
      {
        title: 'Longhorn Van',
        images: ['/assets/aistudio/MiniVEm_6fe3270f.webp'],
      },
      {
        title: 'Пара ключей',
        images: [
          '/assets/aistudio/_____1_724f6cee.webp',
          '/assets/aistudio/_____1.2_fffd06d4.webp',
        ],
      },
      {
        title: 'Документ на участок 1 Уровня',
        images: ['/assets/aistudio/_____1_a8d10fb4.webp'],
      },
    ],
  },
  {
    tier: 1,
    equivalentK: 3025,
    priceRub: 2850,
    virtsTitle: '1 000 000 виртов',
    items: [
      {
        title: '1 000 000 виртов',
        images: [],
        cashAmountK: 1000,
      },
      {
        title: 'Royal E',
        images: ['/assets/aistudio/_____2_d0cfcd9c.webp'],
      },
      {
        title: 'Пара ключей',
        images: [
          '/assets/aistudio/_____2_b58946bf.webp',
          '/assets/aistudio/_____2.2_232b3802.webp',
        ],
      },
      {
        title: 'Документ на участок 2 Уровня',
        images: ['/assets/aistudio/_____2_80e298a8.webp'],
      },
    ],
  },
  {
    tier: 2,
    equivalentK: 11800,
    priceRub: 11200,
    virtsTitle: '5 000 000 виртов',
    items: [
      {
        title: '5 000 000 виртов',
        images: [],
        cashAmountK: 5000,
      },
      {
        title: 'Royal J',
        images: ['/assets/aistudio/_____3_4ee38e2c.webp'],
      },
      {
        title: 'Пара ключей',
        images: [
          '/assets/aistudio/_____3_bc1ba88a.webp',
          '/assets/aistudio/_____3.2_b6634874.webp',
        ],
      },
      {
        title: 'Документ на участок 3 Уровня',
        images: ['/assets/aistudio/_____3_c4f9b70c.webp'],
      },
    ],
  },
];

export default function PurchasesView({
  language,
  copy,
  wheelCopy,
  supportCopy,
  currentCustomer,
  orders,
  tickets,
  activeChatTicketId,
  reviewedOrderIds,
  defaultServer,
  availableWheelRewards = [],
  preselectedWheelReward = null,
  onClearPreselectedWheelReward,
  onGoToAccount,
  onSelectChatTicket,
  onSendChatReply,
  onOpenTicketInSupport,
  onCreateOrder,
  onPayOrder,
  onOpenWalletCheckout,
  onCheckPayment,
  onValidatePromo,
  onGoToReviewOrder,
  onAskSupportForOrder,
  onDeleteOrder,
}: PurchasesViewProps) {
  const defaultDigits = defaultServer ? defaultServer.replace('#eu - ', '') : '';
  const [amountKInput, setAmountKInput] = useState<string>(String(MIN_AMOUNT_K));
  const [serverDigits, setServerDigits] = useState<string>(defaultDigits);
  const [amountError, setAmountError] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [checkoutModalOpen, setCheckoutModalOpen] = useState<boolean>(false);
  const [activeStarterPack, setActiveStarterPack] = useState<CheckoutStarterPack | null>(null);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [checkingOrderId, setCheckingOrderId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [chatReplyText, setChatReplyText] = useState<string>('');
  const [sendingChat, setSendingChat] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string>('');
  const [orderActionError, setOrderActionError] = useState<{
    orderId: string;
    text: string;
  } | null>(null);
  const serverInputRef = useRef<HTMLInputElement>(null);
  const chatBoxRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const autoCheckedExpiredRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setChatError('');
  }, [activeChatTicketId]);

  const hasTimedProcessingOrder = useMemo(
    () => orders.some((o) => o.status === 'processing' && Boolean(o.expiresAt)),
    [orders]
  );

  useEffect(() => {
    if (!hasTimedProcessingOrder) return;
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasTimedProcessingOrder]);

  useEffect(() => {
    if (!onCheckPayment) return;
    for (const order of orders) {
      if (order.status === 'processing' && order.expiresAt) {
        const exp = new Date(order.expiresAt).getTime();
        if (exp <= nowMs && !autoCheckedExpiredRef.current.has(order.id)) {
          autoCheckedExpiredRef.current.add(order.id);
          void onCheckPayment(order.id);
        }
      }
    }
  }, [orders, nowMs, onCheckPayment]);

  useEffect(() => {
    if (defaultDigits) {
      setServerDigits((prev) => (prev === '' ? defaultDigits : prev));
    }
  }, [defaultDigits]);

  const ticketByOrderId = useMemo(() => {
    const map = new Map<string, Ticket>();
    for (const ticket of tickets) {
      if (ticket.orderId && !map.has(ticket.orderId)) {
        map.set(ticket.orderId, ticket);
      }
    }
    return map;
  }, [tickets]);

  const activeChatTicket = useMemo(
    () => tickets.find((t) => t.id === activeChatTicketId) ?? null,
    [tickets, activeChatTicketId]
  );

  useEffect(() => {
    if (activeChatTicket && chatBoxRef.current) {
      chatBoxRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeChatTicket?.id]);

  const parsedInput = Number(amountKInput);
  const amountK = Number.isFinite(parsedInput) ? Math.round(parsedInput) : 0;
  const effectiveK = Math.max(MIN_AMOUNT_K, Math.min(MAX_AMOUNT_K, amountK || MIN_AMOUNT_K));
  const priceRub = Math.max(10, Math.round(effectiveK * RATE_PER_1K_RUB));

  const handleServerChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 5);
    setServerDigits(digitsOnly);
    if (errorMsg) setErrorMsg('');
  };

  const handleAmountBlur = () => {
    if (!Number.isFinite(parsedInput) || parsedInput < MIN_AMOUNT_K) {
      setAmountKInput(String(MIN_AMOUNT_K));
      setAmountError('');
      return;
    }
    if (parsedInput > MAX_AMOUNT_K) {
      setAmountKInput(String(MAX_AMOUNT_K));
      setAmountError('');
    }
  };

  const locale = getLocaleForLang(language);
  const activeCurrency = getCurrencyForLang(language);

  const formatOrderItemLabel = (order: Order): string => {
    if (order.orderType === 'starter_pack' || order.starterPackTier || order.starterPackName) {
      if (order.starterPackTier && copy.starterPacks.tierTabs[order.starterPackTier - 1]) {
        return `${copy.starterPacks.tierTitlePrefix} · ${copy.starterPacks.tierTabs[order.starterPackTier - 1]}`;
      }
      return order.starterPackName || copy.starterPacks.tierTitlePrefix;
    }
    return `${order.amount.toLocaleString(locale)} ${copy.virtsUnit}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedInput) || amountK < MIN_AMOUNT_K || amountK > MAX_AMOUNT_K) {
      setAmountError(copy.errorMinAmount);
      return;
    }
    if (!/^0\d{4}$/.test(serverDigits)) {
      setErrorMsg(copy.errorServer);
      return;
    }
    setAmountError('');
    setErrorMsg('');
    setActiveStarterPack(null);
    setCheckoutModalOpen(true);
  };

  const handleBuyStarterPack = (tierIdx: 0 | 1 | 2) => {
    if (!currentCustomer) {
      onGoToAccount();
      return;
    }
    const bundle = STARTER_TIER_BUNDLES[tierIdx];
    let effectiveDigits = serverDigits;
    if (!/^0\d{4}$/.test(effectiveDigits) && defaultDigits && /^0\d{4}$/.test(defaultDigits)) {
      effectiveDigits = defaultDigits;
      setServerDigits(defaultDigits);
    }
    if (!/^0\d{4}$/.test(effectiveDigits)) {
      setErrorMsg(copy.errorServer);
      serverInputRef.current?.focus();
      serverInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const tier = (tierIdx + 1) as 1 | 2 | 3;
    const virtsAmount = tierIdx === 0 ? 500000 : tierIdx === 1 ? 1000000 : 5000000;
    const packName = `${copy.starterPacks.tierTitlePrefix} · ${copy.starterPacks.tierTabs[tierIdx]}`;
    setAmountError('');
    setErrorMsg('');
    setActiveStarterPack({
      tier,
      name: packName,
      priceRub: bundle.priceRub,
      virtsAmount,
    });
    setCheckoutModalOpen(true);
  };

  const handleCopy = (id: string) => {
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F4F5F7]">
          {copy.title}
        </h1>
        <p className="text-sm text-[#8E939D]">{copy.subtitle}</p>
      </div>

      {!currentCustomer ? (
        <section className="bg-[#191B1F] border border-[#252830] rounded-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-sm bg-[#141519] border border-[#2A2D35] flex items-center justify-center text-[#B4FF00] shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[#F4F5F7]">
                {copy.authRequiredTitle}
              </h2>
              <p className="text-sm text-[#8E939D] leading-relaxed max-w-2xl">
                {copy.authRequiredDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToAccount}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>{copy.authRequiredBtn}</span>
          </button>
        </section>
      ) : (
        <>
          {preselectedWheelReward && preselectedWheelReward.status === 'available' && (
            <div className="bg-[#B4FF00]/10 border border-[#B4FF00]/45 rounded-sm px-4 py-3 flex items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-center gap-2.5 min-w-0 text-xs sm:text-sm text-[#F4F5F7]">
                <Gift className="w-4 h-4 text-[#B4FF00] shrink-0" />
                <span className="truncate">
                  {copy.checkoutModal.wheelRewardsTitle}:{' '}
                  <strong className="text-[#B4FF00] font-[var(--font-mono)]">
                    {wheelCopy?.prizes[preselectedWheelReward.prizeId]?.title ??
                      preselectedWheelReward.title}
                    {preselectedWheelReward.promoCode
                      ? ` (${preselectedWheelReward.promoCode})`
                      : ''}
                  </strong>{' '}
                  — {copy.checkoutModal.wheelBonusApplied.toLowerCase()}
                </span>
              </div>
              {onClearPreselectedWheelReward && (
                <button
                  type="button"
                  onClick={onClearPreselectedWheelReward}
                  className="text-[#8E939D] hover:text-[#F4F5F7] p-1 shrink-0 cursor-pointer"
                  aria-label={copy.checkoutModal.wheelBonusRemove}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Purchase Builder */}
          <form
            onSubmit={handleSubmit}
            className="bg-[#191B1F] border border-[#252830] rounded-sm p-5 sm:p-6 space-y-6"
          >
            {/* Preset Packages */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#8E939D]">
                {copy.selectPackage}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {PRESET_AMOUNTS.map((k) => {
                  const active = amountK === k;
                  const label = k >= 1000 ? `${(k / 1000).toLocaleString(locale)}M` : `${k}K`;
                  const pkgPrice = Math.round(k * RATE_PER_1K_RUB);
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setAmountKInput(String(k));
                        setAmountError('');
                      }}
                      className={`relative overflow-hidden p-3 sm:p-3.5 rounded-sm border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[104px] group ${
                        active
                          ? 'bg-[#B4FF00]/12 border-[#B4FF00] shadow-[0_0_20px_rgba(180,255,0,0.15)] ring-1 ring-[#B4FF00]/30'
                          : 'bg-[#141519] border-[#262930] hover:border-[#3A3F4B] hover:bg-[#181a20]'
                      }`}
                    >
                      {/* Ascending Rob Run Cash Stacks anchored bottom-right, peeking inward without overflowing */}
                      <RobRunCashPile
                        amountK={k}
                        variant="card-bg"
                        active={active}
                        className="absolute inset-0"
                      />

                      <div className="relative z-10">
                        <div
                          className={`font-[var(--font-display)] text-lg sm:text-xl font-bold tabular-nums tracking-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] ${
                            active ? 'text-[#B4FF00]' : 'text-[#F4F5F7]'
                          }`}
                        >
                          {label}
                        </div>
                        <div className="text-[10px] font-semibold text-[#8E939D] uppercase tracking-wider font-[var(--font-mono)] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                          {copy.virtsUnit}
                        </div>
                      </div>

                      <div className="relative z-10 pt-2 flex items-baseline justify-between mt-3">
                        <span
                          className={`font-[var(--font-mono)] text-xs sm:text-sm font-bold tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] ${
                            active ? 'text-white' : 'text-[#B4B9C2] group-hover:text-[#F4F5F7]'
                          }`}
                        >
                          {formatRubPriceForLang(pkgPrice, language)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-[#B4B9C2]">
                    {copy.customAmount}
                  </label>
                  <span className="text-[11px] text-[#8E939D]">{copy.minAmountHint}</span>
                </div>
                <input
                  type="number"
                  min={MIN_AMOUNT_K}
                  max={MAX_AMOUNT_K}
                  step={50}
                  value={amountKInput}
                  onChange={(e) => {
                    setAmountKInput(e.target.value);
                    if (amountError) setAmountError('');
                  }}
                  onBlur={handleAmountBlur}
                  className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm font-[var(--font-mono)] text-[#F4F5F7] tabular-nums focus:outline-none focus:border-[#B4FF00]"
                />
                {amountError && <p className="text-xs text-red-400">{amountError}</p>}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-[#B4B9C2]">
                    {copy.serverLabel}
                  </label>
                  <span className="text-[11px] text-[#8E939D]">{copy.serverHint}</span>
                </div>
                <div className="flex items-center bg-[#141519] border border-[#262930] rounded-sm focus-within:border-[#B4FF00] transition-colors">
                  <span className="pl-3.5 pr-1.5 py-2.5 text-sm font-[var(--font-mono)] font-semibold text-[#B4FF00] select-none shrink-0">
                    #eu -
                  </span>
                  <input
                    ref={serverInputRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    value={serverDigits}
                    onChange={(e) => handleServerChange(e.target.value)}
                    placeholder={copy.serverPlaceholder}
                    className="w-full bg-transparent pr-3.5 py-2.5 text-sm font-[var(--font-mono)] text-[#F4F5F7] placeholder-[#5C616B] tabular-nums focus:outline-none"
                  />
                </div>
                {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
              </div>
            </div>

            {/* Summary & Submit */}
            <div className="pt-4 border-t border-[#23262E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <RobRunCashPile
                  amountK={effectiveK}
                  variant="inline"
                  className="hidden sm:inline-flex"
                />
                <span className="text-xs uppercase tracking-wider text-[#8E939D]">
                  {copy.totalLabel}:
                </span>
                <span className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#B4FF00] tabular-nums">
                  {formatRubPriceForLang(priceRub, language)}
                </span>
                <span className="text-xs font-[var(--font-mono)] text-[#8E939D] tabular-nums">
                  ({(effectiveK * 1000).toLocaleString(locale)} {copy.virtsUnit})
                </span>
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-sm tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={2.4} />
                <span>{copy.buyButton}</span>
              </button>
            </div>
          </form>
        </>
      )}

      {/* Starter Packs Section directly below Virts purchase — vertical column (Tier 1, Tier 2, Tier 3) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-sm bg-[#B4FF00]/12 border border-[#B4FF00]/35 flex items-center justify-center text-[#B4FF00] shrink-0">
            <Package className="w-4 h-4" />
          </div>
          <h2 className="font-[var(--font-display)] text-xl font-bold uppercase tracking-wide text-[#F4F5F7]">
            {copy.catalogTabs.starterPacks}
          </h2>
        </div>

        <div className="flex flex-col gap-4">
          {([0, 1, 2] as const).map((tierIdx) => {
            const tierLabel = copy.starterPacks.tierTabs[tierIdx];
            const bundle = STARTER_TIER_BUNDLES[tierIdx];
            const priceLabel = formatRubPriceForLang(bundle.priceRub, language);
            const tierDesc =
              tierIdx === 0
                ? copy.starterPacks.tier1Desc
                : tierIdx === 1
                ? copy.starterPacks.tier2Desc
                : copy.starterPacks.tier3Desc;

            return (
              <article
                key={tierLabel}
                className="bg-[#191B1F] border border-[#252830] hover:border-[#3A3F4B] rounded-sm overflow-hidden flex flex-col md:flex-row transition-colors"
              >
                <div className="aspect-[4/3] w-full md:w-[280px] lg:w-[320px] shrink-0 bg-[#111215] border-b md:border-b-0 md:border-r border-[#252830] overflow-hidden">
                  <img
                    src={STARTER_TIER_BANNERS[tierIdx]}
                    alt={`${copy.starterPacks.tierTitlePrefix} ${tierLabel}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center block"
                  />
                </div>

                <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-[#B4FF00]/12 border border-[#B4FF00]/35 font-[var(--font-display)] text-xs font-bold uppercase tracking-wider text-[#B4FF00]">
                          <Layers className="w-3.5 h-3.5 shrink-0" />
                          <span>{tierLabel}</span>
                        </span>
                        <h3 className="font-[var(--font-display)] text-xl font-bold uppercase tracking-wide text-[#F4F5F7]">
                          {copy.starterPacks.tierTitlePrefix} · {tierLabel}
                        </h3>
                      </div>

                      <span className="font-[var(--font-mono)] text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-xs bg-[#141519] border border-[#262930] text-[#B4FF00]">
                        {copy.starterPacks.bundleBadge}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#8E939D] leading-relaxed">
                      {tierDesc}
                    </p>

                    {/* Included Items Grid */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#737887] font-[var(--font-mono)]">
                        {copy.starterPacks.includesLabel}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {bundle.items.map((item, itemIdx) => {
                          const itemTitle = item.cashAmountK
                            ? `${(item.cashAmountK * 1000).toLocaleString(locale)} ${copy.virtsUnit}`
                            : itemIdx === 2
                              ? copy.starterPacks.pairOfKeys
                              : itemIdx === 3
                                ? copy.starterPacks.plotDocs[tierIdx]
                                : item.title;
                          return (
                            <div
                              key={item.title + itemIdx}
                              className="flex items-center gap-3.5 p-3 rounded-sm bg-[#141519] border border-[#262930] hover:border-[#353945] transition-colors group"
                            >
                              <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 relative flex items-center justify-center">
                                {item.cashAmountK ? (
                                  <RobRunCashPile
                                    amountK={item.cashAmountK}
                                    variant="thumbnail"
                                  />
                                ) : item.images.length === 1 ? (
                                  <img
                                    src={item.images[0]}
                                    alt={itemTitle}
                                    referrerPolicy="no-referrer"
                                    className="w-14 h-14 sm:w-16 sm:h-16 object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)] group-hover:scale-105 transition-transform duration-200"
                                  />
                                ) : (
                                  <div className="relative w-full h-full flex items-center justify-center select-none">
                                    {/* Key 1 (underneath, angled left) */}
                                    <img
                                      src={item.images[0]}
                                      alt={itemTitle}
                                      referrerPolicy="no-referrer"
                                      className="absolute w-12 h-12 sm:w-14 sm:h-14 object-contain -rotate-[22deg] -translate-x-1.5 -translate-y-1 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.7)] group-hover:-rotate-[28deg] transition-transform duration-200"
                                    />
                                    {/* Key 2 (overlapping on top, angled right with shadow casting down) */}
                                    <img
                                      src={item.images[1]}
                                      alt={itemTitle}
                                      referrerPolicy="no-referrer"
                                      className="absolute w-12 h-12 sm:w-14 sm:h-14 object-contain rotate-[18deg] translate-x-2 translate-y-1 z-10 filter drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)] group-hover:rotate-[24deg] transition-transform duration-200"
                                    />
                                  </div>
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="text-xs sm:text-sm font-semibold text-[#F4F5F7] truncate group-hover:text-white">
                                  {itemTitle}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Price & Buy Button Row */}
                  <div className="pt-4 border-t border-[#23262E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-xs uppercase tracking-wider text-[#8E939D]">
                        {copy.totalLabel}:
                      </span>
                      <span className="font-[var(--font-display)] text-2xl font-bold text-[#B4FF00] tabular-nums">
                        {priceLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBuyStarterPack(tierIdx)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs sm:text-sm tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_2px_14px_rgba(180,255,0,0.25)]"
                    >
                      <ShoppingBag className="w-4 h-4" strokeWidth={2.4} />
                      <span>{copy.starterPacks.buyBtn}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {currentCustomer && (
        <>

          {/* Active Post-Purchase Support Chat */}
          {activeChatTicket && (
            <section
              ref={chatBoxRef}
              className="bg-[#191B1F] border-2 border-[#B4FF00]/70 rounded-sm overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
            >
              <div className="p-4 sm:p-5 border-b border-[#23262E] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#16181C]">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#8E939D]">
                    <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#B4FF00]">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{copy.orderChatTitle}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-[var(--font-mono)] font-semibold text-[#F4F5F7] tabular-nums">
                      {activeChatTicket.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#E4E6EB]">
                      {supportCopy.statusLabels[activeChatTicket.status]}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-semibold text-[#F4F5F7] break-words">
                    {activeChatTicket.subject}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenTicketInSupport(activeChatTicket.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#141519] border border-[#2A2D35] hover:border-[#B4FF00] text-xs font-medium text-[#E4E6EB] hover:text-[#B4FF00] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{copy.openInSupportBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectChatTicket(null)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-[#141519] border border-[#2A2D35] hover:border-[#3A3F4B] text-xs text-[#8E939D] hover:text-[#F4F5F7] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>{copy.closeChatBtn}</span>
                  </button>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="p-4 sm:p-5 space-y-3 max-h-[320px] overflow-y-auto scrollbar-thin bg-[#141519]/60">
                {activeChatTicket.messages.map((msg) => {
                  const isUserMsg = msg.sender === 'user';
                  const roleLabel =
                    !isUserMsg && msg.authorRole ? supportCopy.staff.roles[msg.authorRole] : null;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUserMsg ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-sm p-3.5 border text-sm space-y-1 ${
                          !isUserMsg
                            ? 'bg-[#B4FF00]/10 border-[#B4FF00]/35 text-[#F4F5F7]'
                            : 'bg-[#191B1F] border-[#262930] text-[#E4E6EB]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#8E939D]">
                          <span
                            className={`font-semibold ${
                              !isUserMsg ? 'text-[#B4FF00]' : 'text-[#F4F5F7]'
                            }`}
                          >
                            {isUserMsg ? supportCopy.youLabel : msg.authorName}
                          </span>
                          {roleLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#B4B9C2]">{roleLabel}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{msg.createdAt}</span>
                        </div>
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Chat Reply Input */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const clean = chatReplyText.trim();
                  if (!clean || sendingChat) return;
                  setChatError('');
                  setSendingChat(true);
                  try {
                    const res = await onSendChatReply(activeChatTicket.id, clean);
                    if (res && !res.ok) {
                      setChatError(res.error ?? 'Failed to send reply');
                    } else {
                      setChatReplyText('');
                    }
                  } finally {
                    setSendingChat(false);
                  }
                }}
                className="p-3.5 border-t border-[#23262E] flex items-center gap-2.5 bg-[#16181C]"
              >
                <input
                  type="text"
                  value={chatReplyText}
                  onChange={(e) => {
                    setChatReplyText(e.target.value);
                    if (chatError) setChatError('');
                  }}
                  disabled={activeChatTicket.status === 'closed'}
                  placeholder={
                    activeChatTicket.status === 'closed'
                      ? supportCopy.statusLabels.closed
                      : copy.chatPlaceholder
                  }
                  className="flex-1 bg-[#111215] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00] disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={
                    activeChatTicket.status === 'closed' || !chatReplyText.trim() || sendingChat
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-40 text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{copy.sendChatBtn}</span>
                </button>
              </form>
              {chatError && (
                <div className="px-3.5 pb-3 bg-[#16181C] text-xs text-red-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{chatError}</span>
                </div>
              )}
            </section>
          )}

          {/* Order History */}
      <div ref={historyRef} className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-[var(--font-display)] text-xl font-bold uppercase tracking-wide text-[#F4F5F7]">
            {copy.historyTitle}
          </h2>
          <span className="font-[var(--font-mono)] text-xs text-[#8E939D] tabular-nums">
            {orders.length}
          </span>
        </div>

        {orderActionError && (
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-sm bg-red-500/10 border border-red-500/35 text-xs text-red-300">
            <span className="inline-flex items-center gap-2 min-w-0">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-400" />
              <span className="truncate">
                <span className="font-[var(--font-mono)] font-semibold">{orderActionError.orderId}</span>:{' '}
                {orderActionError.text}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setOrderActionError(null)}
              className="text-red-300 hover:text-white cursor-pointer shrink-0"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-[#191B1F] border border-[#252830] rounded-sm p-8 text-center text-sm text-[#8E939D]">
            {copy.emptyHistory}
          </div>
        ) : (
          <div className="bg-[#191B1F] border border-[#252830] rounded-sm divide-y divide-[#23262E]">
            {orders.map((order) => {
              const isPaid = order.status === 'completed';
              const expiresMs = order.expiresAt ? new Date(order.expiresAt).getTime() : null;
              const remainingMs =
                order.status === 'processing' && expiresMs !== null ? expiresMs - nowMs : null;
              const isExpired =
                order.status === 'expired' ||
                (order.status === 'processing' && remainingMs !== null && remainingMs <= 0);
              const countdownText =
                !isPaid && !isExpired && remainingMs !== null
                  ? (() => {
                      const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
                      const m = Math.floor(totalSec / 60);
                      const s = totalSec % 60;
                      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
                    })()
                  : null;
              const isReviewed = reviewedOrderIds.has(order.id);
              const orderTicket = ticketByOrderId.get(order.id);
              return (
                <div
                  key={order.id}
                  className={`p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors ${
                    isExpired ? 'bg-[#141519]/65 hover:bg-[#17181D]/80' : 'hover:bg-[#1E2026]/70'
                  }`}
                >
                  <div className={`space-y-1 min-w-0 transition-opacity ${isExpired ? 'opacity-40' : ''}`}>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span
                        className={`font-[var(--font-mono)] font-semibold tabular-nums ${
                          isExpired ? 'text-[#7A808C] line-through' : 'text-[#B4FF00]'
                        }`}
                      >
                        {order.id}
                      </span>
                      <span aria-hidden="true" className="text-[#5C616B]">
                        ·
                      </span>
                      <span className="font-[var(--font-mono)] font-semibold text-[#F4F5F7] tabular-nums">
                        {order.server}
                      </span>
                      <span aria-hidden="true" className="text-[#5C616B]">
                        ·
                      </span>
                      <span className="font-[var(--font-mono)] text-[#E4E6EB] tabular-nums">
                        {formatOrderItemLabel(order)}
                        {typeof order.bonusVirts === 'number' && order.bonusVirts > 0 && (
                          <span className="text-[#B4FF00] font-semibold">
                            {' '}
                            (+{order.bonusVirts.toLocaleString(locale)} {copy.virtsUnit})
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#8E939D]">
                      <span className="tabular-nums">{order.createdAt}</span>
                      <span aria-hidden="true">·</span>
                      <span>{order.paymentMethod}</span>
                      {order.promoCode && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-[var(--font-mono)] text-[11px] font-semibold text-[#B4FF00]">
                            <TicketIcon className="w-3 h-3 shrink-0" />
                            <span>{order.promoCode}</span>
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#E4E6EB]">
                        {isPaid ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#B4FF00]" />
                        ) : isExpired ? (
                          <X className="w-3.5 h-3.5 text-[#8E939D]" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                        )}
                        <span className={isExpired ? 'text-[#9CA3AF]' : ''}>
                          {isPaid
                            ? copy.statusCompleted
                            : isExpired
                              ? copy.statusExpired
                              : copy.statusProcessing}
                        </span>
                        {countdownText && (
                          <span className="font-[var(--font-mono)] text-[11px] font-semibold text-amber-300 tabular-nums">
                            · {copy.expiresInPrefix} {countdownText}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <span
                      className={`font-[var(--font-mono)] text-sm font-semibold tabular-nums mr-1 transition-opacity ${
                        isExpired ? 'opacity-40 text-[#8E939D]' : 'text-[#F4F5F7]'
                      }`}
                    >
                      {formatOrderDisplayPrice(order, language)}
                    </span>

                    {!isPaid && !isExpired ? (
                      <div className="flex items-center gap-1.5">
                        {/apple|google/i.test(order.paymentMethod) ? (
                          <button
                            type="button"
                            disabled={payingOrderId === order.id}
                            onClick={() => {
                              const method = /apple/i.test(order.paymentMethod)
                                ? 'applepay'
                                : 'googlepay';
                              if (onOpenWalletCheckout) {
                                onOpenWalletCheckout(order.id, method);
                              } else {
                                window.location.assign(
                                  `/?walletPay=1&orderId=${encodeURIComponent(order.id)}&method=${method}`
                                );
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-50 text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>{copy.payOrderBtn}</span>
                          </button>
                        ) : order.paymentUrl && /^https:\/\//i.test(order.paymentUrl) ? (
                          <a
                            href={order.paymentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors whitespace-nowrap"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>{copy.payOrderBtn}</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled={payingOrderId === order.id}
                            onClick={async () => {
                              setPayingOrderId(order.id);
                              setOrderActionError(null);
                              try {
                                const res = await onPayOrder(order.id);
                                if (res && !res.ok) {
                                  setOrderActionError({
                                    orderId: order.id,
                                    text: res.error ?? copy.errorMinAmount,
                                  });
                                }
                              } finally {
                                setPayingOrderId(null);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-50 text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>{copy.payOrderBtn}</span>
                          </button>
                        )}
                        {(order.paymentInvoiceId || order.paymentUrl) && (
                          <button
                            type="button"
                            disabled={checkingOrderId === order.id}
                            onClick={async () => {
                              setCheckingOrderId(order.id);
                              try {
                                await onCheckPayment?.(order.id);
                              } finally {
                                setCheckingOrderId(null);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-[#141519] border border-[#262930] hover:border-[#B4FF00] text-xs text-[#B4B9C2] hover:text-[#B4FF00] transition-colors cursor-pointer"
                            title={copy.checkPaymentTitle}
                          >
                            <RotateCcw
                              className={`w-3.5 h-3.5 ${
                                checkingOrderId === order.id ? 'animate-spin text-[#B4FF00]' : ''
                              }`}
                            />
                            <span className="hidden sm:inline">{copy.checkPaymentBtn}</span>
                          </button>
                        )}
                      </div>
                    ) : isPaid && !isReviewed ? (
                      <button
                        type="button"
                        onClick={() => onGoToReviewOrder(order.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#B4FF00]/12 border border-[#B4FF00]/50 hover:bg-[#B4FF00] text-[#B4FF00] hover:text-[#0D0E11] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5" />
                        <span>{copy.leaveReviewBtn}</span>
                      </button>
                    ) : isPaid && isReviewed ? (
                      <span className="text-xs text-[#8E939D] px-2">
                        {copy.reviewedTag}
                      </span>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => handleCopy(order.id)}
                      title={copy.copyId}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-[#141519] border border-[#262930] hover:border-[#B4FF00] text-xs text-[#B4B9C2] hover:text-[#B4FF00] transition-all cursor-pointer ${
                        isExpired ? 'opacity-45 hover:opacity-100' : ''
                      }`}
                    >
                      {copiedId === order.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#B4FF00]" />
                          <span>{copy.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{copy.copyId}</span>
                        </>
                      )}
                    </button>

                    {orderTicket ? (
                      <button
                        type="button"
                        onClick={() => onSelectChatTicket(orderTicket.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          orderTicket.status === 'closed'
                            ? activeChatTicketId === orderTicket.id
                              ? 'bg-[#323640] border-[#4A4F5C] text-[#F4F5F7]'
                              : 'bg-[#191B1F] border-[#323640] hover:border-[#4A4F5C] text-[#8E939D] hover:text-[#F4F5F7]'
                            : activeChatTicketId === orderTicket.id
                            ? 'bg-[#B4FF00] border-[#B4FF00] text-[#0D0E11]'
                            : 'bg-[#B4FF00]/12 border-[#B4FF00]/50 hover:bg-[#B4FF00] text-[#B4FF00] hover:text-[#0D0E11]'
                        }`}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{orderTicket.status === 'closed' ? copy.chatHistoryBtn : copy.openChatBtn}</span>
                      </button>
                    ) : !isExpired ? (
                      <button
                        type="button"
                        onClick={() => onAskSupportForOrder(order.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#141519] border border-[#262930] hover:border-[#B4FF00] text-xs text-[#F4F5F7] hover:text-[#B4FF00] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <LifeBuoy className="w-3.5 h-3.5" />
                        <span>{copy.askSupport}</span>
                      </button>
                    ) : null}

                    {/* Delete button positioned to the far right for expired/inactive orders */}
                    {isExpired && (
                      <button
                        type="button"
                        disabled={deletingOrderId === order.id}
                        onClick={async () => {
                          setDeletingOrderId(order.id);
                          try {
                            await onDeleteOrder(order.id);
                          } finally {
                            setDeletingOrderId(null);
                          }
                        }}
                        title={copy.deleteOrderBtn}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-red-500/10 border border-red-500/35 hover:bg-red-500/20 hover:border-red-400 disabled:opacity-50 text-xs font-semibold text-red-300 hover:text-red-200 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{copy.deleteOrderBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <CheckoutModal
        isOpen={checkoutModalOpen}
        language={language}
        copy={copy.checkoutModal}
        wheelCopy={wheelCopy}
        virtsUnit={copy.virtsUnit}
        server={`#eu - ${serverDigits}`}
        initialAmountK={effectiveK}
        starterPack={activeStarterPack}
        availableWheelRewards={availableWheelRewards}
        preselectedWheelReward={preselectedWheelReward}
        initialCurrency={activeCurrency}
        initialPaymentMethod={activeCurrency === 'RUB' ? 'СБП А' : 'PAYPAL'}
        onClose={() => {
          setCheckoutModalOpen(false);
          setActiveStarterPack(null);
          onClearPreselectedWheelReward?.();
        }}
        onValidatePromo={onValidatePromo}
        onCheckPayment={onCheckPayment}
        onOrderCreatedFallback={() => {
          historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onConfirmAndPay={async ({
          amountK: finalAmountK,
          currency: chosenCurrency,
          paymentMethod: chosenMethod,
          finalPriceRub,
          convertedPrice: chosenConvertedPrice,
          promoCode,
          starterPackTier,
          wheelRewardId,
        }) => {
          const created = await onCreateOrder({
            server: `#eu - ${serverDigits}`,
            amount: finalAmountK * 1000,
            priceRub: finalPriceRub,
            orderType: starterPackTier ? 'starter_pack' : 'virts',
            ...(starterPackTier && activeStarterPack
              ? {
                  starterPackTier,
                  starterPackName: activeStarterPack.name,
                }
              : {}),
            paymentMethod: chosenMethod,
            currency: chosenCurrency,
            convertedPrice: chosenConvertedPrice,
            ...(promoCode ? { promoCode } : {}),
            ...(wheelRewardId ? { wheelRewardId } : {}),
          });
          if (!created.ok || !created.order) {
            return { ok: false, error: created.error ?? copy.errorMinAmount };
          }
          const payRes = await onPayOrder(created.order.id);
          if (!payRes.ok) {
            return {
              ok: false,
              orderId: created.order.id,
              error: payRes.error,
            };
          }
          return {
            ok: true,
            payUrl: payRes.payUrl,
            paypalOrderId: payRes.paypalOrderId,
            paypalCurrency: payRes.paypalCurrency,
            paypalAmount: payRes.paypalAmount,
            walletMode: payRes.walletMode,
            completed: payRes.completed,
            orderId: created.order.id,
          };
        }}
      />
        </>
      )}
    </div>
  );
}
