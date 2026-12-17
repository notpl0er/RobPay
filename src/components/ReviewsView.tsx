import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, MessageSquare, PlusCircle, Send, ShoppingBag, Star, Trash2 } from 'lucide-react';
import { AppCopy } from '../i18n';
import { LangCode, Order, Review, StaffUser } from '../types';
import { getLocaleForLang } from '../utils/currency';

interface ReviewsViewProps {
  language: LangCode;
  copy: AppCopy['reviews'];
  starterPacksCopy: AppCopy['purchases']['starterPacks'];
  reviews: Review[];
  orders: Order[];
  currentStaff?: StaffUser | null;
  preselectedOrderId?: string;
  onAddReview: (
    review: Omit<Review, 'id' | 'createdAt'>
  ) => Promise<{ ok: boolean; error?: string } | void> | void;
  onAddCustomReview?: (payload: {
    author: string;
    server?: string;
    orderId?: string;
    rating: number;
    amountLabel: string;
    text: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onReplyToReview?: (reviewId: string, text: string) => Promise<{ ok: boolean; error?: string }>;
  onDeleteReview?: (id: string) => Promise<void>;
  onGoToPurchases: () => void;
}

export default function ReviewsView({
  language,
  copy,
  starterPacksCopy,
  reviews,
  orders,
  currentStaff,
  preselectedOrderId,
  onAddReview,
  onAddCustomReview,
  onReplyToReview,
  onDeleteReview,
  onGoToPurchases,
}: ReviewsViewProps) {
  const locale = getLocaleForLang(language);
  const reviewedOrderIds = useMemo(() => {
    const set = new Set(reviews.map((r) => r.orderId));
    for (const o of orders) {
      if (o.hasReviewed) set.add(o.id);
    }
    return set;
  }, [reviews, orders]);

  const paidOrders = useMemo(
    () => orders.filter((o) => o.status === 'completed'),
    [orders]
  );

  const eligibleOrders = useMemo(
    () => paidOrders.filter((o) => !reviewedOrderIds.has(o.id)),
    [paidOrders, reviewedOrderIds]
  );

  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    preselectedOrderId && eligibleOrders.some((o) => o.id === preselectedOrderId)
      ? preselectedOrderId
      : eligibleOrders[0]?.id ?? ''
  );
  const [rating, setRating] = useState<number>(5);
  const [text, setText] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Owner custom review state
  const isOwner = currentStaff?.role === 'owner';
  const canReplyOrModerate =
    currentStaff?.role === 'owner' || currentStaff?.role === 'admin';

  const prevDefaultCustomAmountRef = useRef<string>(copy.defaultCustomAmount);
  const [customAuthor, setCustomAuthor] = useState<string>('');
  const [customServer, setCustomServer] = useState<string>('');
  const [customAmount, setCustomAmount] = useState<string>(copy.defaultCustomAmount);
  const [customOrderId, setCustomOrderId] = useState<string>('');
  const [customRating, setCustomRating] = useState<number>(5);
  const [customText, setCustomText] = useState<string>('');
  const [customError, setCustomError] = useState<string>('');
  const [customBusy, setCustomBusy] = useState<boolean>(false);

  // Admin/Owner reply state
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');
  const [replyError, setReplyError] = useState<string>('');
  const [replyBusy, setReplyBusy] = useState<boolean>(false);

  useEffect(() => {
    if (prevDefaultCustomAmountRef.current !== copy.defaultCustomAmount) {
      setCustomAmount((prev) =>
        prev === prevDefaultCustomAmountRef.current ? copy.defaultCustomAmount : prev
      );
      prevDefaultCustomAmountRef.current = copy.defaultCustomAmount;
    }
  }, [copy.defaultCustomAmount]);

  useEffect(() => {
    if (
      preselectedOrderId &&
      eligibleOrders.some((o) => o.id === preselectedOrderId)
    ) {
      setSelectedOrderId(preselectedOrderId);
    } else if (!eligibleOrders.some((o) => o.id === selectedOrderId)) {
      setSelectedOrderId(eligibleOrders[0]?.id ?? '');
    }
  }, [preselectedOrderId, eligibleOrders, selectedOrderId]);

  const formatStarterPackLabel = (order: Order): string => {
    if (order.starterPackTier && starterPacksCopy.tierTabs[order.starterPackTier - 1]) {
      return `${starterPacksCopy.tierTitlePrefix} · ${starterPacksCopy.tierTabs[order.starterPackTier - 1]}`;
    }
    return order.starterPackName || starterPacksCopy.tierTitlePrefix;
  };

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return '—';
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return `${(sum / reviews.length).toFixed(1)} / 5.0`;
  }, [reviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const order = eligibleOrders.find((o) => o.id === selectedOrderId);
    if (!order) return;

    if (!text.trim()) {
      setError(copy.errorEmptyText);
      return;
    }
    setError('');
    const amountK = Math.round(order.amount / 1000);
    const formattedAmount =
      order.orderType === 'starter_pack' || order.starterPackTier || order.starterPackName
        ? formatStarterPackLabel(order)
        : amountK >= 1000
          ? `${(amountK / 1000).toString().replace('.', ',')}M ${copy.virtsSuffix}`
          : `${amountK}K ${copy.virtsSuffix}`;

    setSubmitting(true);
    try {
      const res = await onAddReview({
        orderId: order.id,
        author: order.server,
        rating,
        amountLabel: formattedAmount,
        text: text.trim(),
      });
      if (res && !res.ok) {
        setError(res.error ?? copy.errorEmptyText);
        return;
      }
      setRating(5);
      setText('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddCustomReview) return;
    if (customAuthor.trim().length < 2 || customText.trim().length < 2) {
      setCustomError(copy.errorCustomValidation);
      return;
    }
    setCustomError('');
    setCustomBusy(true);
    try {
      const res = await onAddCustomReview({
        author: customAuthor.trim(),
        server: customServer.trim() || undefined,
        orderId: customOrderId.trim() || undefined,
        rating: customRating,
        amountLabel: customAmount.trim() || copy.defaultCustomAmount,
        text: customText.trim(),
      });
      if (!res.ok) {
        setCustomError(res.error ?? copy.errorCustomCreateFailed);
        return;
      }
      setCustomAuthor('');
      setCustomServer('');
      setCustomAmount(copy.defaultCustomAmount);
      setCustomOrderId('');
      setCustomRating(5);
      setCustomText('');
    } finally {
      setCustomBusy(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    if (!onReplyToReview) return;
    if (!replyText.trim()) {
      setReplyError(copy.errorReplyEmpty);
      return;
    }
    setReplyError('');
    setReplyBusy(true);
    try {
      const res = await onReplyToReview(reviewId, replyText.trim());
      if (!res.ok) {
        setReplyError(res.error ?? copy.errorReplyFailed);
        return;
      }
      setReplyingReviewId(null);
      setReplyText('');
    } finally {
      setReplyBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + Stats */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F4F5F7]">
            {copy.title}
          </h1>
          <p className="text-sm text-[#8E939D]">{copy.subtitle}</p>
        </div>

        <div className="flex items-center gap-6 bg-[#191B1F] border border-[#252830] rounded-sm px-5 py-3 shrink-0">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#8E939D]">
              {copy.avgRating}
            </div>
            <div className="font-[var(--font-display)] text-2xl font-bold text-[#B4FF00] tabular-nums">
              {avgRating}
            </div>
          </div>
          <div className="h-8 w-px bg-[#262930]" />
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#8E939D]">
              {copy.totalReviews}
            </div>
            <div className="font-[var(--font-display)] text-2xl font-bold text-[#F4F5F7] tabular-nums">
              {reviews.length}
            </div>
          </div>
        </div>
      </div>

      {/* Owner-only Custom Review Creator */}
      {isOwner && onAddCustomReview && (
        <form
          onSubmit={handleCustomSubmit}
          className="bg-[#191B1F] border border-[#B4FF00]/45 rounded-sm p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-[#B4FF00] shrink-0" />
            <h2 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#B4FF00]">
              {copy.ownerFormTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.ownerAuthorLabel}
              </label>
              <input
                type="text"
                maxLength={48}
                value={customAuthor}
                onChange={(e) => {
                  setCustomAuthor(e.target.value);
                  if (customError) setCustomError('');
                }}
                placeholder={copy.ownerAuthorPlaceholder}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.ownerServerLabel}
              </label>
              <input
                type="text"
                maxLength={32}
                value={customServer}
                onChange={(e) => setCustomServer(e.target.value)}
                placeholder={copy.ownerServerPlaceholder}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm font-[var(--font-mono)] text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.ownerAmountLabel}
              </label>
              <input
                type="text"
                maxLength={40}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder={copy.ownerAmountPlaceholder}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.ownerOrderIdLabel}
              </label>
              <input
                type="text"
                maxLength={24}
                value={customOrderId}
                onChange={(e) => setCustomOrderId(e.target.value)}
                placeholder={copy.ownerOrderIdPlaceholder}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm font-[var(--font-mono)] text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-3 space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.ratingLabel}
              </label>
              <div className="flex items-center gap-1.5 py-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setCustomRating(star)}
                    className="p-1 cursor-pointer"
                    aria-label={`${star}`}
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        star <= customRating
                          ? 'fill-[#B4FF00] text-[#B4FF00]'
                          : 'text-[#3A3F4B] hover:text-[#B4FF00]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-9 space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.textLabel}
              </label>
              <textarea
                rows={2}
                value={customText}
                onChange={(e) => {
                  setCustomText(e.target.value);
                  if (customError) setCustomError('');
                }}
                placeholder={copy.textPlaceholder}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
              />
            </div>
          </div>

          {customError && <p className="text-xs text-red-400">{customError}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={customBusy}
              className="px-6 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-50 text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {copy.ownerSubmitBtn}
            </button>
          </div>
        </form>
      )}

      {/* Reviews Grid or Empty State */}
      {reviews.length === 0 ? (
        <div className="bg-[#191B1F] border border-[#252830] rounded-sm p-8 text-center text-sm text-[#8E939D]">
          {copy.emptyList}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {reviews.map((review) => {
            const isReplyingHere = replyingReviewId === review.id;
            return (
              <article
                key={review.id}
                className="bg-[#191B1F] border border-[#252830] rounded-sm p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-[var(--font-mono)] text-sm font-semibold text-[#F4F5F7]">
                        {review.author}
                      </span>
                      <span aria-hidden="true" className="text-[#5C616B]">
                        ·
                      </span>
                      <span className="font-[var(--font-mono)] text-xs text-[#B4FF00] tabular-nums">
                        {review.orderId}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#8E939D] mt-0.5">
                      <span>{review.amountLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{review.createdAt}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {canReplyOrModerate && (
                      <button
                        type="button"
                        onClick={() => onDeleteReview?.(review.id)}
                        className="p-1 rounded-sm text-[#8E939D] hover:text-red-400 transition-colors cursor-pointer"
                        title={copy.deleteReviewTitle}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <div
                      className="flex items-center gap-1 shrink-0"
                      aria-label={`${review.rating} / 5`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= review.rating
                              ? 'fill-[#B4FF00] text-[#B4FF00]'
                              : 'text-[#343842]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-[#D1D5DB] leading-relaxed">{review.text}</p>

                {/* Official Admin / Owner Reply */}
                {review.reply && (
                  <div className="bg-[#141519] border-l-2 border-[#B4FF00] rounded-sm px-3.5 py-2.5 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#8E939D]">
                      <span className="font-semibold text-[#B4FF00]">
                        {review.reply.authorName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#B4B9C2]">
                        {review.reply.authorRole === 'owner'
                          ? copy.replyBadgeOwner
                          : copy.replyBadgeAdmin}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{review.reply.createdAt}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#E4E6EB] leading-relaxed whitespace-pre-wrap">
                      {review.reply.text}
                    </p>
                  </div>
                )}

                {/* Owner / Admin Reply Action Button & Inline Form */}
                {canReplyOrModerate && onReplyToReview && (
                  <div className="pt-1 space-y-2.5">
                    {!isReplyingHere ? (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingReviewId(review.id);
                          setReplyText(review.reply?.text ?? '');
                          setReplyError('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#141519] border border-[#262930] hover:border-[#B4FF00] text-xs font-medium text-[#B4B9C2] hover:text-[#B4FF00] transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{review.reply ? copy.editReplyBtn : copy.replyBtn}</span>
                      </button>
                    ) : (
                      <form
                        onSubmit={(e) => handleReplySubmit(e, review.id)}
                        className="bg-[#141519] border border-[#262930] rounded-sm p-3 space-y-2.5"
                      >
                        <textarea
                          rows={2}
                          value={replyText}
                          onChange={(e) => {
                            setReplyText(e.target.value);
                            if (replyError) setReplyError('');
                          }}
                          placeholder={copy.replyPlaceholder}
                          className="w-full bg-[#111215] border border-[#262930] rounded-sm px-3 py-2 text-xs sm:text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
                        />
                        {replyError && (
                          <p className="text-xs text-red-400">{replyError}</p>
                        )}
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingReviewId(null);
                              setReplyText('');
                              setReplyError('');
                            }}
                            className="px-3 py-1.5 rounded-sm bg-[#191B1F] border border-[#2E323B] text-xs text-[#B4B9C2] hover:text-[#F4F5F7] transition-colors cursor-pointer"
                          >
                            {copy.replyCancelBtn}
                          </button>
                          <button
                            type="submit"
                            disabled={replyBusy || !replyText.trim()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-45 text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Send className="w-3 h-3" />
                            <span>{copy.replySendBtn}</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Review Form — Gated by Paid Orders */}
      {eligibleOrders.length === 0 ? (
        <div className="bg-[#191B1F] border border-[#252830] rounded-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-sm bg-[#141519] border border-[#2A2D35] flex items-center justify-center text-[#B4FF00] shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <div className="text-sm font-semibold text-[#F4F5F7]">
                {copy.lockedTitle}
              </div>
              <p className="text-xs text-[#8E939D]">
                {paidOrders.length > 0 ? copy.lockedAllReviewed : copy.lockedDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToPurchases}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{copy.goToPurchasesBtn}</span>
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-[#191B1F] border border-[#252830] rounded-sm p-5 sm:p-6 space-y-4"
        >
          <h2 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#F4F5F7]">
            {copy.formTitle}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.selectOrderLabel}
              </label>
              <select
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00]"
              >
                {eligibleOrders.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.id} · {order.server} ·{' '}
                    {order.orderType === 'starter_pack' ||
                    order.starterPackTier ||
                    order.starterPackName
                      ? formatStarterPackLabel(order)
                      : order.amount.toLocaleString(locale)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.ratingLabel}
              </label>
              <div className="flex items-center gap-1.5 py-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer"
                    aria-label={`${star}`}
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        star <= rating
                          ? 'fill-[#B4FF00] text-[#B4FF00]'
                          : 'text-[#3A3F4B] hover:text-[#B4FF00]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#B4B9C2]">
              {copy.textLabel}
            </label>
            <textarea
              rows={3}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError('');
              }}
              placeholder={copy.textPlaceholder}
              className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-50 text-[#0D0E11] font-[var(--font-display)] font-bold text-sm tracking-wider uppercase transition-colors cursor-pointer"
            >
              {copy.submitBtn}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
