import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Lock,
  MessageSquarePlus,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  User,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppCopy } from '../i18n';
import {
  AssignableRole,
  CustomerUser,
  PromoCodeItem,
  RoleManagedUser,
  StaffRole,
  StaffUser,
  Ticket,
  TicketPriority,
  TicketStatus,
} from '../types';
import RoleManagementPanel from './RoleManagementPanel';

interface SupportTicketsViewProps {
  copy: AppCopy['support'];
  tickets: Ticket[];
  currentStaff: StaffUser | null;
  currentCustomer: CustomerUser | null;
  roleUsers: RoleManagedUser[];
  prefilledOrderId?: string;
  preselectedTicketId?: string | null;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onClearPrefillOrder?: () => void;
  onClearPreselectTicket?: () => void;
  onGoToAccount: () => void;
  onCreateTicket: (payload: {
    subject: string;
    category: string;
    orderId?: string;
    priority: TicketPriority;
    message: string;
  }) => Promise<string | null>;
  onSendReply: (
    ticketId: string,
    text: string
  ) => Promise<{ ok: boolean; error?: string } | void>;
  onMarkOrderPaid?: (ticketId: string) => Promise<{ ok: boolean; error?: string }>;
  onDeleteTicket?: (ticketId: string) => Promise<{ ok: boolean; error?: string }>;
  onToggleStatus: (ticketId: string, status: TicketStatus) => Promise<void>;
  onAssignRole: (payload: {
    login?: string;
    userId?: string;
    role: AssignableRole;
  }) => Promise<{ ok: boolean; error?: string }>;
  promoCodes: PromoCodeItem[];
  onCreatePromoCode: (payload: {
    code: string;
    discountPercent: number;
    maxUses?: number | null;
    active?: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  onUpdatePromoCode: (
    id: string,
    payload: {
      code?: string;
      discountPercent?: number;
      maxUses?: number | null;
      active?: boolean;
    }
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeletePromoCode: (id: string) => Promise<{ ok: boolean; error?: string }>;
}

type FilterKey = 'all' | TicketStatus;

export default function SupportTicketsView({
  copy,
  tickets,
  currentStaff,
  currentCustomer,
  roleUsers,
  prefilledOrderId,
  preselectedTicketId,
  soundEnabled = true,
  onToggleSound,
  onClearPrefillOrder,
  onClearPreselectTicket,
  onGoToAccount,
  onCreateTicket,
  onSendReply,
  onMarkOrderPaid,
  onDeleteTicket,
  onToggleStatus,
  onAssignRole,
  promoCodes,
  onCreatePromoCode,
  onUpdatePromoCode,
  onDeletePromoCode,
}: SupportTicketsViewProps) {
  const canUseTickets = Boolean(currentCustomer || currentStaff);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(tickets[0]?.id ?? null);
  const [isCreating, setIsCreating] = useState<boolean>(
    Boolean(prefilledOrderId && (currentCustomer || currentStaff))
  );

  // Create ticket state
  const [subject, setSubject] = useState<string>('');
  const [category, setCategory] = useState<string>(copy.form.categories[0]);
  const [orderId, setOrderId] = useState<string>(prefilledOrderId ?? '');
  const [priority, setPriority] = useState<TicketPriority>('normal');
  const [message, setMessage] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  // Reply, mark-paid & delete state
  const [replyText, setReplyText] = useState<string>('');
  const [sendingReply, setSendingReply] = useState<boolean>(false);
  const [replyError, setReplyError] = useState<string>('');
  const [markingPaidId, setMarkingPaidId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Role management toggle state (for owner / admin)
  const [teamOpen, setTeamOpen] = useState<boolean>(false);

  const isStaff = Boolean(currentStaff);
  const canManageTeam =
    currentStaff?.role === 'owner' || currentStaff?.role === 'admin';
  const canMarkOrderPaid =
    currentStaff?.role === 'owner' || currentStaff?.role === 'admin';
  const canDeleteTicket = currentStaff?.role === 'owner';

  useEffect(() => {
    if (prefilledOrderId) {
      setOrderId(prefilledOrderId);
      if (canUseTickets) {
        setIsCreating(true);
      }
    }
  }, [prefilledOrderId, canUseTickets]);

  useEffect(() => {
    if (!canUseTickets && isCreating) {
      setIsCreating(false);
    }
  }, [canUseTickets, isCreating]);

  useEffect(() => {
    setCategory(copy.form.categories[0]);
  }, [copy.form.categories]);

  useEffect(() => {
    if (preselectedTicketId) {
      setFilter('all');
      setSelectedId(preselectedTicketId);
      setIsCreating(false);
      onClearPreselectTicket?.();
    }
  }, [preselectedTicketId, onClearPreselectTicket]);

  useEffect(() => {
    if (!selectedId && tickets.length > 0) {
      setSelectedId(tickets[0].id);
    } else if (selectedId && tickets.length > 0 && !tickets.some((t) => t.id === selectedId)) {
      setSelectedId(tickets[0].id);
    }
  }, [tickets, selectedId]);

  useEffect(() => {
    setReplyError('');
  }, [selectedId]);

  const counts = useMemo(() => {
    return {
      all: tickets.length,
      open: tickets.filter((t) => t.status === 'open').length,
      in_progress: tickets.filter((t) => t.status === 'in_progress').length,
      closed: tickets.filter((t) => t.status === 'closed').length,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    if (filter === 'all') return tickets;
    return tickets.filter((t) => t.status === filter);
  }, [tickets, filter]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) ?? null,
    [tickets, selectedId]
  );

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setFormError(copy.form.validationError);
      return;
    }
    setFormError('');
    const newId = await onCreateTicket({
      subject: subject.trim(),
      category,
      orderId: orderId.trim() || undefined,
      priority,
      message: message.trim(),
    });
    setSubject('');
    setOrderId('');
    setPriority('normal');
    setMessage('');
    setIsCreating(false);
    setFilter('all');
    if (newId) setSelectedId(newId);
    onClearPrefillOrder?.();
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim() || sendingReply) return;
    const text = replyText.trim();
    setReplyError('');
    setSendingReply(true);
    try {
      const res = await onSendReply(selectedTicket.id, text);
      if (res && !res.ok) {
        setReplyError(res.error ?? 'Failed to send reply');
      } else {
        setReplyText('');
      }
    } finally {
      setSendingReply(false);
    }
  };

  const renderStatusIcon = (status: TicketStatus, isUrgent: boolean) => {
    switch (status) {
      case 'open':
        return (
          <AlertCircle
            className={`w-3.5 h-3.5 ${isUrgent ? 'text-red-400' : 'text-[#B4FF00]'}`}
          />
        );
      case 'in_progress':
        return <Clock className="w-3.5 h-3.5 text-amber-400" />;
      case 'closed':
        return <CheckCircle2 className="w-3.5 h-3.5 text-[#8E939D]" />;
    }
  };

  const formatRoleLabel = (role?: StaffRole) => {
    if (!role) return null;
    return copy.staff.roles[role];
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F4F5F7]">
            {copy.title}
          </h1>
          <p className="text-sm text-[#8E939D]">{copy.subtitle}</p>
        </div>

        {canUseTickets && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onToggleSound && (
              <button
                type="button"
                onClick={onToggleSound}
                title={soundEnabled ? copy.soundOn : copy.soundOff}
                aria-label={soundEnabled ? copy.soundOn : copy.soundOff}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-sm border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  soundEnabled
                    ? 'bg-[#191B1F] border-[#B4FF00]/45 text-[#B4FF00] hover:bg-[#B4FF00]/10'
                    : 'bg-[#191B1F] border-[#262930] text-[#8E939D] hover:text-[#F4F5F7]'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 shrink-0" />
                ) : (
                  <VolumeX className="w-4 h-4 shrink-0" />
                )}
                <span className="hidden sm:inline">
                  {soundEnabled ? copy.soundOn : copy.soundOff}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsCreating((prev) => !prev);
                if (isCreating) onClearPrefillOrder?.();
              }}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm font-[var(--font-display)] font-bold text-sm tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCreating
                  ? 'bg-[#191B1F] border border-[#323640] text-[#F4F5F7] hover:border-[#B4FF00]'
                  : 'bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11]'
              }`}
            >
              <MessageSquarePlus className="w-4 h-4" strokeWidth={2.3} />
              <span>{isCreating ? copy.cancelBtn : copy.newTicketBtn}</span>
            </button>
          </div>
        )}
      </div>

      {/* Staff Active Bar */}
      {currentStaff && (
        <div className="bg-[#B4FF00]/10 border border-[#B4FF00]/45 rounded-sm px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-[#B4FF00]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              {copy.staff.activePrefix}: <strong className="text-[#F4F5F7]">{currentStaff.nickname}</strong> ·{' '}
              {copy.staff.roles[currentStaff.role]}
            </span>
          </div>

          {canManageTeam && (
            <button
              type="button"
              onClick={() => setTeamOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#141519] border border-[#B4FF00]/50 hover:bg-[#B4FF00] text-[#B4FF00] hover:text-[#0D0E11] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>{teamOpen ? copy.staff.teamToggleHide : copy.staff.teamToggleShow}</span>
            </button>
          )}
        </div>
      )}

      {/* Role Management Panel (Owner / Admin only) */}
      {canManageTeam && teamOpen && currentStaff && (currentStaff.role === 'owner' || currentStaff.role === 'admin') && (
        <RoleManagementPanel
          copy={copy.staff}
          currentRole={currentStaff.role}
          currentUserId={currentStaff.id}
          users={roleUsers}
          onAssignRole={onAssignRole}
          promoCodes={promoCodes}
          onCreatePromoCode={onCreatePromoCode}
          onUpdatePromoCode={onUpdatePromoCode}
          onDeletePromoCode={onDeletePromoCode}
        />
      )}

      {!canUseTickets ? (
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
          {/* Create Ticket Form */}
          {isCreating && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-[#191B1F] border border-[#B4FF00]/50 rounded-sm p-5 sm:p-6 space-y-4"
        >
          <h2 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#B4FF00]">
            {copy.form.heading}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.form.subjectLabel}
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder={copy.form.subjectPlaceholder}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.form.categoryLabel}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00]"
              >
                {copy.form.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.form.orderIdLabel}
              </label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder={copy.form.orderIdPlaceholder}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm font-[var(--font-mono)] text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.form.priorityLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['normal', 'urgent'] as TicketPriority[]).map((p) => {
                  const active = priority === p;
                  const isUrgentBtn = p === 'urgent';
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-2.5 px-3 rounded-sm border text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? isUrgentBtn
                            ? 'bg-red-500/15 border-red-500 text-red-400'
                            : 'bg-[#B4FF00]/12 border-[#B4FF00] text-[#B4FF00]'
                          : isUrgentBtn
                            ? 'bg-[#141519] border-[#262930] text-[#B4B9C2] hover:border-red-400/60 hover:text-red-300'
                            : 'bg-[#141519] border-[#262930] text-[#B4B9C2] hover:border-[#3A3F4B]'
                      }`}
                    >
                      {copy.priorityLabels[p]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#B4B9C2]">
              {copy.form.messageLabel}
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder={copy.form.messagePlaceholder}
              className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
            />
          </div>

          {formError && <p className="text-xs text-red-400">{formError}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-sm tracking-wider uppercase transition-colors cursor-pointer"
            >
              {copy.form.submitBtn}
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#141519] border border-[#252830] rounded-sm w-fit">
        {(['all', 'open', 'in_progress', 'closed'] as FilterKey[]).map((key) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-sm text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-[#B4FF00] text-[#0D0E11] font-semibold'
                  : 'text-[#B4B9C2] hover:text-[#F4F5F7]'
              }`}
            >
              <span>{copy.filters[key]}</span>
              <span
                className={`font-[var(--font-mono)] text-[11px] tabular-nums ${
                  active ? 'text-[#0D0E11]' : 'text-[#8E939D]'
                }`}
              >
                {counts[key]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tickets Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Ticket List */}
        <div className="lg:col-span-5 bg-[#191B1F] border border-[#252830] rounded-sm divide-y divide-[#23262E]">
          {filteredTickets.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#8E939D]">
              {copy.emptyTickets}
            </div>
          ) : (
            filteredTickets.map((ticket) => {
              const isSelected = selectedTicket?.id === ticket.id;
              const isUrgent = ticket.priority === 'urgent';
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => setSelectedId(ticket.id)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer space-y-1.5 ${
                    isUrgent
                      ? isSelected
                        ? 'bg-red-500/16'
                        : 'bg-red-500/8 hover:bg-red-500/12'
                      : isSelected
                        ? 'bg-[#B4FF00]/8'
                        : 'hover:bg-[#1E2026]/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-[var(--font-mono)] font-semibold tabular-nums ${
                          isUrgent ? 'text-red-400' : ticket.status === 'closed' ? 'text-[#8E939D]' : 'text-[#B4FF00]'
                        }`}
                      >
                        {ticket.id}
                      </span>
                      {isUrgent && (
                        <>
                          <span aria-hidden="true" className="text-red-400/60">
                            ·
                          </span>
                          <span className="font-semibold text-red-400">
                            {copy.priorityLabels.urgent}
                          </span>
                        </>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[#E4E6EB]">
                      {renderStatusIcon(ticket.status, isUrgent)}
                      <span>{copy.statusLabels[ticket.status]}</span>
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[#F4F5F7] line-clamp-1">
                    {ticket.subject}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#8E939D]">
                    <span>{ticket.category}</span>
                    {isStaff && ticket.customerNickname && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#E4E6EB] font-medium">
                          {ticket.customerNickname}
                        </span>
                      </>
                    )}
                    {ticket.orderId && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-[var(--font-mono)] text-[#B4B9C2] tabular-nums">
                          {ticket.orderId}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{ticket.updatedAt}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Active Ticket Thread */}
        <div className="lg:col-span-7 bg-[#191B1F] border border-[#252830] rounded-sm flex flex-col min-h-[420px]">
          {!selectedTicket ? (
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-[#8E939D] text-center">
              {copy.selectPrompt}
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="p-4 sm:p-5 border-b border-[#23262E] flex flex-col gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#8E939D]">
                    <span
                      className={`font-[var(--font-mono)] font-semibold tabular-nums ${
                        selectedTicket.priority === 'urgent'
                          ? 'text-red-400'
                          : selectedTicket.status === 'closed'
                          ? 'text-[#8E939D]'
                          : 'text-[#B4FF00]'
                      }`}
                    >
                      {selectedTicket.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedTicket.category}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        selectedTicket.priority === 'urgent'
                          ? 'text-red-400 font-semibold'
                          : undefined
                      }
                    >
                      {copy.priorityLabels[selectedTicket.priority]}
                    </span>
                    {selectedTicket.orderId && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-[var(--font-mono)] text-[#F4F5F7] tabular-nums">
                          {selectedTicket.orderId}
                        </span>
                      </>
                    )}
                    {isStaff && selectedTicket.customerNickname && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#B4FF00] font-medium">
                          {copy.buyerLabel}: {selectedTicket.customerNickname}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-[#F4F5F7] break-words leading-snug">
                    {selectedTicket.subject}
                  </h3>
                </div>

                {isStaff ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#23262E]/70">
                    <div className="flex flex-wrap items-center gap-2">
                      {canMarkOrderPaid && onMarkOrderPaid && (
                        selectedTicket.orderPaid ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#B4FF00]/12 border border-[#B4FF00]/45 text-[11px] font-semibold text-[#B4FF00] whitespace-nowrap">
                            <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>{copy.markPaidDone}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={markingPaidId === selectedTicket.id}
                            onClick={async () => {
                              setMarkingPaidId(selectedTicket.id);
                              try {
                                await onMarkOrderPaid(selectedTicket.id);
                              } finally {
                                setMarkingPaidId(null);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-50 text-[#0D0E11] font-[var(--font-display)] font-bold text-[11px] tracking-wider uppercase transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                          >
                            <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>{copy.markPaidBtn}</span>
                          </button>
                        )
                      )}
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-[#8E939D]">
                          {copy.staff.replyHint}
                        </span>
                        <select
                          value={selectedTicket.status}
                          onChange={(e) =>
                            onToggleStatus(selectedTicket.id, e.target.value as TicketStatus)
                          }
                          className="bg-[#141519] border border-[#2E323B] rounded-sm px-2.5 py-1.5 text-xs font-medium text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00]"
                        >
                          <option value="open">{copy.statusLabels.open}</option>
                          <option value="in_progress">{copy.statusLabels.in_progress}</option>
                          <option value="closed">{copy.statusLabels.closed}</option>
                        </select>
                      </div>
                      {selectedTicket.status === 'closed' && (
                        <button
                          type="button"
                          onClick={() => onToggleStatus(selectedTicket.id, 'open')}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#141519] border border-[#B4FF00]/50 hover:bg-[#B4FF00] text-xs font-semibold text-[#B4FF00] hover:text-[#0D0E11] transition-colors whitespace-nowrap cursor-pointer"
                          title={copy.reopenTicketBtn}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{copy.reopenTicketBtn}</span>
                        </button>
                      )}
                    </div>

                    {canDeleteTicket && onDeleteTicket && (
                      confirmDeleteId === selectedTicket.id ? (
                        <div className="inline-flex items-center gap-1.5 bg-red-500/10 border border-red-500/45 rounded-sm px-2 py-1 ml-auto">
                          <span className="text-[11px] font-semibold text-red-400">
                            {copy.deleteConfirmLabel}
                          </span>
                          <button
                            type="button"
                            disabled={deletingId === selectedTicket.id}
                            onClick={async () => {
                              setDeletingId(selectedTicket.id);
                              try {
                                const res = await onDeleteTicket(selectedTicket.id);
                                if (res.ok) {
                                  setConfirmDeleteId(null);
                                  setSelectedId(null);
                                }
                              } finally {
                                setDeletingId(null);
                              }
                            }}
                            className="px-2 py-0.5 rounded-sm bg-red-500 hover:bg-red-600 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                          >
                            {copy.deleteConfirmYes}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-0.5 rounded-sm bg-[#141519] border border-[#2E323B] text-[11px] text-[#B4B9C2] hover:text-[#F4F5F7] cursor-pointer"
                          >
                            {copy.deleteConfirmNo}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(selectedTicket.id)}
                          title={copy.deleteTicketBtn}
                          aria-label={copy.deleteTicketBtn}
                          className="p-1.5 rounded-sm bg-[#141519] border border-[#2E323B] hover:border-red-500/70 text-[#8E939D] hover:text-red-400 transition-colors cursor-pointer ml-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )
                    )}
                  </div>
                ) : selectedTicket.status !== 'closed' ? (
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(selectedTicket.id, 'closed')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#141519] border border-[#262930] hover:border-[#B4FF00] text-xs font-medium text-[#E4E6EB] hover:text-[#B4FF00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{copy.closeTicketBtn}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#141519] border border-[#262930] text-xs font-medium text-[#8E939D] select-none">
                      <Lock className="w-3.5 h-3.5 text-[#5C616B]" />
                      <span>{copy.statusLabels.closed}</span>
                    </span>
                  </div>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 p-4 sm:p-5 space-y-3 overflow-y-auto max-h-[360px] scrollbar-thin">
                {selectedTicket.messages.map((msg) => {
                  const isCustomerMsg = msg.sender === 'user';
                  const alignRight = isStaff ? !isCustomerMsg : isCustomerMsg;
                  const roleLabel = !isCustomerMsg ? formatRoleLabel(msg.authorRole) : null;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${alignRight ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-sm p-3.5 border text-sm space-y-1 ${
                          !isCustomerMsg
                            ? 'bg-[#B4FF00]/10 border-[#B4FF00]/35 text-[#F4F5F7]'
                            : 'bg-[#141519] border-[#262930] text-[#E4E6EB]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#8E939D]">
                          <span
                            className={`font-semibold ${
                              !isCustomerMsg ? 'text-[#B4FF00]' : 'text-[#F4F5F7]'
                            }`}
                          >
                            {isCustomerMsg
                              ? isStaff
                                ? msg.authorName
                                : copy.youLabel
                              : msg.authorName}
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

              {/* Reply Input */}
              <form
                onSubmit={handleSendReply}
                className="p-3.5 border-t border-[#23262E] flex items-center gap-2.5 bg-[#16181C]"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => {
                    setReplyText(e.target.value);
                    if (replyError) setReplyError('');
                  }}
                  disabled={selectedTicket.status === 'closed' && !isStaff}
                  placeholder={
                    selectedTicket.status === 'closed' && !isStaff
                      ? copy.statusLabels.closed
                      : isStaff
                        ? copy.staffReplyPlaceholder
                        : copy.replyPlaceholder
                  }
                  className="flex-1 bg-[#111215] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00] disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={
                    (selectedTicket.status === 'closed' && !isStaff) ||
                    !replyText.trim() ||
                    sendingReply
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-40 text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{copy.sendBtn}</span>
                </button>
              </form>
              {replyError && (
                <div className="px-3.5 pb-3 bg-[#16181C] text-xs text-red-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{replyError}</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
