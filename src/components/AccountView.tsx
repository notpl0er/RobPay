import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  KeyRound,
  LifeBuoy,
  LogOut,
  Mail,
  MessageSquare,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  ShoppingBag,
  Star,
  Ticket as TicketIcon,
  Trash2,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { AppCopy } from '../i18n';
import {
  AssignableRole,
  CustomerUser,
  LangCode,
  Order,
  PromoCodeItem,
  RoleManagedUser,
  Ticket,
} from '../types';
import {
  formatOrderDisplayPrice,
  formatRubPriceForLang,
  getLocaleForLang,
} from '../utils/currency';
import RoleManagementPanel from './RoleManagementPanel';

interface AccountViewProps {
  language: LangCode;
  copy: AppCopy['account'];
  purchasesCopy: AppCopy['purchases'];
  supportCopy: AppCopy['support'];
  customer: CustomerUser | null;
  orders: Order[];
  tickets: Ticket[];
  reviewedOrderIds: Set<string>;
  roleUsers: RoleManagedUser[];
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
  onLogin: (login: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  onSendRegisterCode: (payload: {
    email: string;
    login?: string;
  }) => Promise<{ ok: boolean; cooldownSec?: number; error?: string }>;
  onRegister: (payload: {
    nickname: string;
    login: string;
    email: string;
    password: string;
    defaultServer?: string;
    code: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onSendPasswordResetCode: (
    identifier: string
  ) => Promise<{ ok: boolean; cooldownSec?: number; message?: string; error?: string }>;
  onConfirmPasswordReset: (payload: {
    identifier: string;
    code: string;
    newPassword: string;
  }) => Promise<{ ok: boolean; login?: string; error?: string }>;
  onUpdateProfile: (payload: {
    nickname?: string;
    defaultServer?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onLogout: () => void;
  onPayOrder: (orderId: string) => Promise<{ ok: boolean; error?: string } | void>;
  onOpenWalletCheckout?: (orderId: string, method: 'applepay' | 'googlepay') => void;
  onCheckPayment?: (orderId: string) => Promise<{ paid: boolean; state?: string } | void>;
  onGoToPurchases: () => void;
  onGoToSupport: () => void;
  onGoToReviewOrder: (orderId: string) => void;
  onAskSupportForOrder: (orderId: string) => void;
  onDeleteOrder?: (orderId: string) => Promise<void>;
}

type AuthMode = 'login' | 'register' | 'forgot';
type ProfileTab = 'orders' | 'tickets' | 'settings' | 'roles';

export default function AccountView({
  language,
  copy,
  purchasesCopy,
  supportCopy,
  customer,
  orders,
  tickets,
  reviewedOrderIds,
  roleUsers,
  onAssignRole,
  promoCodes,
  onCreatePromoCode,
  onUpdatePromoCode,
  onDeletePromoCode,
  onLogin,
  onSendRegisterCode,
  onRegister,
  onSendPasswordResetCode,
  onConfirmPasswordReset,
  onUpdateProfile,
  onLogout,
  onPayOrder,
  onOpenWalletCheckout,
  onCheckPayment,
  onGoToPurchases,
  onGoToSupport,
  onGoToReviewOrder,
  onAskSupportForOrder,
  onDeleteOrder,
}: AccountViewProps) {
  const locale = getLocaleForLang(language);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [checkingOrderId, setCheckingOrderId] = useState<string | null>(null);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);
  const [orderActionError, setOrderActionError] = useState<{
    orderId: string;
    text: string;
  } | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  // Auth state
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [nickname, setNickname] = useState<string>('');
  const [loginInput, setLoginInput] = useState<string>(() => {
    try {
      return window.localStorage.getItem('robpay_last_customer_login_v1') ?? '';
    } catch {
      return '';
    }
  });
  const [emailInput, setEmailInput] = useState<string>('');
  const [verificationCode, setVerificationCode] = useState<string>('');
  const [registerCodeSent, setRegisterCodeSent] = useState<boolean>(false);
  const [registerCooldown, setRegisterCooldown] = useState<number>(0);
  const [codeSending, setCodeSending] = useState<boolean>(false);
  const [serverDigits, setServerDigits] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');
  const [authSuccess, setAuthSuccess] = useState<string>('');
  const [authBusy, setAuthBusy] = useState<boolean>(false);

  // Forgot password state
  const [forgotIdentifier, setForgotIdentifier] = useState<string>('');
  const [forgotCode, setForgotCode] = useState<string>('');
  const [forgotNewPassword, setForgotNewPassword] = useState<string>('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState<string>('');
  const [forgotCodeSent, setForgotCodeSent] = useState<boolean>(false);
  const [forgotCooldown, setForgotCooldown] = useState<number>(0);
  const [forgotSending, setForgotSending] = useState<boolean>(false);
  const [forgotMessage, setForgotMessage] = useState<string>('');

  // Cabinet tabs & settings state
  const [activeTab, setActiveTab] = useState<ProfileTab>('orders');
  const [editNickname, setEditNickname] = useState<string>(customer?.nickname ?? '');
  const [editServerDigits, setEditServerDigits] = useState<string>(
    customer?.defaultServer ? customer.defaultServer.replace('#eu - ', '') : ''
  );
  const [profileError, setProfileError] = useState<string>('');
  const [profileSuccess, setProfileSuccess] = useState<string>('');
  const [profileBusy, setProfileBusy] = useState<boolean>(false);

  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');
  const [passwordSuccess, setPasswordSuccess] = useState<string>('');
  const [passwordBusy, setPasswordBusy] = useState<boolean>(false);

  const canManageRoles = customer?.role === 'owner' || customer?.role === 'admin';

  useEffect(() => {
    if (customer) {
      setEditNickname(customer.nickname);
      setEditServerDigits(
        customer.defaultServer ? customer.defaultServer.replace('#eu - ', '') : ''
      );
      if (!canManageRoles && activeTab === 'roles') {
        setActiveTab('orders');
      }
    }
  }, [customer, canManageRoles, activeTab]);

  const stats = useMemo(() => {
    const paidOrders = orders.filter((o) => o.status === 'completed');
    const totalVirts = paidOrders.reduce((acc, o) => acc + o.amount, 0);
    const totalSpent = paidOrders.reduce((acc, o) => acc + o.priceRub, 0);
    const activeTickets = tickets.filter((t) => t.status !== 'closed').length;
    return {
      totalOrders: orders.length,
      totalVirts,
      totalSpent,
      activeTickets,
    };
  }, [orders, tickets]);

  const ticketByOrderId = useMemo(
    () => new Map(tickets.map((t) => [t.orderId, t])),
    [tickets]
  );

  useEffect(() => {
    if (registerCooldown <= 0) return;
    const id = window.setInterval(() => {
      setRegisterCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [registerCooldown]);

  useEffect(() => {
    if (forgotCooldown <= 0) return;
    const id = window.setInterval(() => {
      setForgotCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [forgotCooldown]);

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

  const handleServerDigitsChange = (
    raw: string,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 5);
    setter(digitsOnly);
  };

  const handleSendRegisterCodeClick = async () => {
    setAuthError('');
    setAuthSuccess('');
    const cleanEmail = emailInput.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError(copy.auth.errorEmailRequired);
      return;
    }

    setCodeSending(true);
    try {
      const res = await onSendRegisterCode({
        email: cleanEmail,
        login: loginInput.trim() || undefined,
      });
      if (!res.ok) {
        setAuthError(res.error ?? copy.auth.errorEmailRequired);
        return;
      }
      setRegisterCodeSent(true);
      setRegisterCooldown(res.cooldownSec ?? 60);
    } finally {
      setCodeSending(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (authMode === 'register') {
      const cleanEmail = emailInput.trim();
      const cleanCode = verificationCode.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || !/^\d{6}$/.test(cleanCode)) {
        setAuthError(copy.auth.errorEmailRequired);
        return;
      }
      if (serverDigits.length > 0 && !/^0\d{4}$/.test(serverDigits)) {
        setAuthError(purchasesCopy.errorServer);
        return;
      }
    }

    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        const res = await onLogin(loginInput.trim(), passwordInput);
        if (!res.ok) {
          setAuthError(res.error ?? copy.auth.errorInvalid);
          return;
        }
      } else {
        const res = await onRegister({
          nickname: nickname.trim(),
          login: loginInput.trim(),
          email: emailInput.trim(),
          password: passwordInput,
          defaultServer: serverDigits ? `#eu - ${serverDigits}` : undefined,
          code: verificationCode.trim(),
        });
        if (!res.ok) {
          setAuthError(res.error ?? copy.auth.errorInvalid);
          return;
        }
      }

      setNickname('');
      setLoginInput('');
      setEmailInput('');
      setVerificationCode('');
      setRegisterCodeSent(false);
      setRegisterCooldown(0);
      setServerDigits('');
      setPasswordInput('');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleForgotSendCode = async () => {
    setAuthError('');
    setAuthSuccess('');
    setForgotMessage('');
    const cleanId = forgotIdentifier.trim();
    if (cleanId.length < 2) {
      setAuthError(copy.auth.forgotIdentifierPlaceholder);
      return;
    }

    setForgotSending(true);
    try {
      const res = await onSendPasswordResetCode(cleanId);
      if (!res.ok) {
        setAuthError(res.error ?? copy.auth.errorInvalid);
        return;
      }
      setForgotCodeSent(true);
      setForgotCooldown(res.cooldownSec ?? 60);
      setForgotMessage(res.message ?? copy.auth.codeSentHint);
    } finally {
      setForgotSending(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (forgotNewPassword !== forgotConfirmPassword) {
      setAuthError(copy.auth.forgotPasswordMismatch);
      return;
    }

    setAuthBusy(true);
    try {
      const res = await onConfirmPasswordReset({
        identifier: forgotIdentifier.trim(),
        code: forgotCode.trim(),
        newPassword: forgotNewPassword,
      });
      if (!res.ok) {
        setAuthError(res.error ?? copy.auth.errorInvalid);
        return;
      }
      if (res.login) {
        setLoginInput(res.login);
      }
      setForgotCode('');
      setForgotNewPassword('');
      setForgotConfirmPassword('');
      setForgotCodeSent(false);
      setForgotCooldown(0);
      setForgotMessage('');
      setAuthMode('login');
      setAuthSuccess(copy.auth.forgotSuccess);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (editServerDigits.length > 0 && !/^0\d{4}$/.test(editServerDigits)) {
      setProfileError(purchasesCopy.errorServer);
      return;
    }

    setProfileBusy(true);
    try {
      const res = await onUpdateProfile({
        nickname: editNickname.trim(),
        defaultServer: editServerDigits ? `#eu - ${editServerDigits}` : '',
      });
      if (!res.ok) {
        setProfileError(res.error ?? 'Error');
        return;
      }
      setProfileSuccess(copy.profile.savedSuccess);
    } finally {
      setProfileBusy(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    setPasswordBusy(true);
    try {
      const res = await onUpdateProfile({
        currentPassword,
        newPassword,
      });
      if (!res.ok) {
        setPasswordError(res.error ?? 'Error');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setPasswordSuccess(copy.profile.passwordChangedSuccess);
    } finally {
      setPasswordBusy(false);
    }
  };

  if (!customer) {
    return (
      <div className="space-y-8">
        <div className="space-y-1">
          <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F4F5F7]">
            {copy.title}
          </h1>
          <p className="text-sm text-[#8E939D]">{copy.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Auth / Recovery Form */}
          {authMode === 'forgot' ? (
            <form
              onSubmit={handleForgotSubmit}
              className="lg:col-span-7 bg-[#191B1F] border border-[#252830] rounded-sm p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-[var(--font-display)] text-xl font-bold uppercase tracking-wide text-[#F4F5F7]">
                  {copy.auth.forgotTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setForgotMessage('');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E939D] hover:text-[#B4FF00] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{copy.auth.backToLoginBtn}</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#B4B9C2]">
                  {copy.auth.forgotIdentifierLabel}
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={forgotIdentifier}
                    onChange={(e) => {
                      setForgotIdentifier(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder={copy.auth.forgotIdentifierPlaceholder}
                    className="flex-1 bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
                  />
                  <button
                    type="button"
                    disabled={forgotSending || forgotCooldown > 0}
                    onClick={handleForgotSendCode}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#141519] border border-[#B4FF00]/50 hover:bg-[#B4FF00] disabled:opacity-45 text-[#B4FF00] hover:text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {forgotCooldown > 0
                        ? `${copy.auth.resendCodeBtn} (${forgotCooldown}s)`
                        : copy.auth.forgotSendBtn}
                    </span>
                  </button>
                </div>
                {!forgotCodeSent && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotCodeSent(true);
                      setAuthError('');
                    }}
                    className="text-xs text-[#8E939D] hover:text-[#B4FF00] transition-colors cursor-pointer"
                  >
                    {copy.auth.forgotAlreadyHaveCode}
                  </button>
                )}
              </div>

              {forgotMessage && (
                <div className="space-y-1.5">
                  <p className="text-xs text-[#B4FF00]">{forgotMessage}</p>
                  <p className="text-[11px] text-[#E5A83B] flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{copy.auth.spamFolderHint}</span>
                  </p>
                </div>
              )}

              {forgotCodeSent && (
                <div className="space-y-4 pt-1 border-t border-[#23262E]">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#B4B9C2]">
                      {copy.auth.verifyCodeLabel}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={forgotCode}
                      onChange={(e) => {
                        setForgotCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                        if (authError) setAuthError('');
                      }}
                      placeholder={copy.auth.verifyCodePlaceholder}
                      className="w-full sm:w-56 bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm font-[var(--font-mono)] tracking-[0.28em] text-[#B4FF00] placeholder-[#5C616B] tabular-nums focus:outline-none focus:border-[#B4FF00]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#B4B9C2]">
                        {copy.auth.forgotNewPasswordLabel}
                      </label>
                      <input
                        type="password"
                        autoComplete="new-password"
                        value={forgotNewPassword}
                        onChange={(e) => {
                          setForgotNewPassword(e.target.value);
                          if (authError) setAuthError('');
                        }}
                        className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#B4B9C2]">
                        {copy.auth.forgotConfirmPasswordLabel}
                      </label>
                      <input
                        type="password"
                        autoComplete="new-password"
                        value={forgotConfirmPassword}
                        onChange={(e) => {
                          setForgotConfirmPassword(e.target.value);
                          if (authError) setAuthError('');
                        }}
                        className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {authError && <p className="text-xs text-red-400">{authError}</p>}

              {forgotCodeSent && (
                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={authBusy || forgotCode.length !== 6 || !forgotNewPassword}
                    className="px-6 py-3 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-45 text-[#0D0E11] font-[var(--font-display)] font-bold text-sm tracking-wider uppercase transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    {copy.auth.forgotSubmitBtn}
                  </button>
                </div>
              )}
            </form>
          ) : (
            <form
              onSubmit={handleAuthSubmit}
              className="lg:col-span-7 bg-[#191B1F] border border-[#252830] rounded-sm p-5 sm:p-6 space-y-5"
            >
              {/* Segmented Mode Toggle */}
              <div className="flex items-center gap-1 p-1 bg-[#141519] border border-[#252830] rounded-sm w-fit">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setAuthSuccess('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-[#B4FF00] text-[#0D0E11]'
                      : 'text-[#B4B9C2] hover:text-[#F4F5F7]'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{copy.auth.loginTab}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                    setAuthSuccess('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-[#B4FF00] text-[#0D0E11]'
                      : 'text-[#B4B9C2] hover:text-[#F4F5F7]'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{copy.auth.registerTab}</span>
                </button>
              </div>

              <h2 className="font-[var(--font-display)] text-xl font-bold uppercase tracking-wide text-[#F4F5F7]">
                {authMode === 'login' ? copy.auth.loginTitle : copy.auth.registerTitle}
              </h2>

              {authSuccess && (
                <p className="text-xs text-[#B4FF00] bg-[#B4FF00]/10 border border-[#B4FF00]/30 rounded-sm px-3.5 py-2.5">
                  {authSuccess}
                </p>
              )}

              {authMode === 'register' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#B4B9C2]">
                        {copy.auth.nicknameLabel}
                      </label>
                      <input
                        type="text"
                        value={nickname}
                        onChange={(e) => {
                          setNickname(e.target.value);
                          if (authError) setAuthError('');
                        }}
                        placeholder={copy.auth.nicknamePlaceholder}
                        className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-semibold text-[#B4B9C2]">
                          {copy.auth.serverLabel}
                        </label>
                        <span className="text-[11px] text-[#8E939D] shrink-0">
                          {copy.auth.serverHint}
                        </span>
                      </div>
                      <div className="flex items-center bg-[#141519] border border-[#262930] rounded-sm focus-within:border-[#B4FF00] transition-colors">
                        <span className="pl-3.5 pr-1.5 py-2.5 text-sm font-[var(--font-mono)] font-semibold text-[#B4FF00] select-none shrink-0">
                          #eu -
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={5}
                          value={serverDigits}
                          onChange={(e) => {
                            handleServerDigitsChange(e.target.value, setServerDigits);
                            if (authError) setAuthError('');
                          }}
                          placeholder={purchasesCopy.serverPlaceholder}
                          className="w-full bg-transparent pr-3.5 py-2.5 text-sm font-[var(--font-mono)] text-[#F4F5F7] placeholder-[#5C616B] tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Email + 6-digit OTP verification */}
                  <div className="space-y-3 bg-[#141519]/60 border border-[#252830] rounded-sm p-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#B4B9C2]">
                        {copy.auth.emailLabel}
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="email"
                          autoComplete="email"
                          value={emailInput}
                          onChange={(e) => {
                            setEmailInput(e.target.value);
                            if (registerCodeSent) setRegisterCodeSent(false);
                            if (authError) setAuthError('');
                          }}
                          placeholder={copy.auth.emailPlaceholder}
                          className="flex-1 bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
                        />
                        <button
                          type="button"
                          disabled={codeSending || registerCooldown > 0}
                          onClick={handleSendRegisterCodeClick}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#191B1F] border border-[#B4FF00]/50 hover:bg-[#B4FF00] disabled:opacity-45 text-[#B4FF00] hover:text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>
                            {registerCooldown > 0
                              ? `${copy.auth.resendCodeBtn} (${registerCooldown}s)`
                              : registerCodeSent
                              ? copy.auth.resendCodeBtn
                              : copy.auth.sendCodeBtn}
                          </span>
                        </button>
                      </div>
                      {registerCodeSent && (
                        <div className="space-y-1.5 pt-1">
                          <p className="text-[11px] text-[#B4FF00] flex items-center gap-1.5 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{copy.auth.codeSentHint}</span>
                          </p>
                          <div className="flex items-center gap-2 bg-[#E5A83B]/10 border border-[#E5A83B]/30 rounded-sm px-3 py-2 text-xs text-[#E5A83B]">
                            <AlertCircle className="w-4 h-4 shrink-0 text-[#E5A83B]" />
                            <span className="font-medium">{copy.auth.spamFolderHint}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#B4B9C2]">
                        {copy.auth.verifyCodeLabel}
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={verificationCode}
                        onChange={(e) => {
                          setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                          if (authError) setAuthError('');
                        }}
                        placeholder={copy.auth.verifyCodePlaceholder}
                        className="w-full sm:w-52 bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm font-[var(--font-mono)] tracking-[0.28em] text-[#B4FF00] placeholder-[#5C616B] tabular-nums focus:outline-none focus:border-[#B4FF00]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#B4B9C2]">
                    {copy.auth.loginLabel}
                  </label>
                  <input
                    type="text"
                    name="username"
                    autoComplete="username"
                    value={loginInput}
                    onChange={(e) => {
                      setLoginInput(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder={copy.auth.loginPlaceholder}
                    className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm font-[var(--font-mono)] text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-[#B4B9C2]">
                      {copy.auth.passwordLabel}
                    </label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('forgot');
                          setAuthError('');
                          setAuthSuccess('');
                          setForgotMessage('');
                          if (!forgotIdentifier && loginInput.trim()) {
                            setForgotIdentifier(loginInput.trim());
                          }
                        }}
                        className="text-xs font-medium text-[#B4FF00] hover:underline cursor-pointer shrink-0"
                      >
                        {copy.auth.forgotLink}
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00]"
                  />
                </div>
              </div>

              {authError && <p className="text-xs text-red-400">{authError}</p>}

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={authBusy}
                  className="px-6 py-3 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-50 text-[#0D0E11] font-[var(--font-display)] font-bold text-sm tracking-wider uppercase transition-colors cursor-pointer"
                >
                  {authMode === 'login'
                    ? copy.auth.loginSubmitBtn
                    : copy.auth.registerSubmitBtn}
                </button>
              </div>
            </form>
          )}

          {/* Benefits Panel */}
          <aside className="lg:col-span-5 bg-[#191B1F] border border-[#252830] rounded-sm p-5 sm:p-6 space-y-4">
            <h2 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#B4FF00]">
              {copy.auth.benefitsTitle}
            </h2>
            <div className="divide-y divide-[#23262E]">
              {copy.auth.benefits.map((item) => (
                <div key={item.title} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <div className="text-sm font-semibold text-[#F4F5F7]">{item.title}</div>
                  <p className="text-xs text-[#8E939D] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Account Identity */}
      <div className="bg-[#191B1F] border border-[#252830] rounded-sm p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-sm bg-[#B4FF00]/12 border border-[#B4FF00]/45 flex items-center justify-center text-[#B4FF00] shrink-0">
            <User className="w-6 h-6" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-[var(--font-display)] text-2xl font-bold uppercase tracking-wide text-[#F4F5F7] truncate">
                {customer.nickname}
              </h1>
              <span aria-hidden="true" className="text-[#5C616B]">
                ·
              </span>
              <span className="font-[var(--font-mono)] text-xs text-[#B4FF00]">
                @{customer.login}
              </span>
              {customer.role && (
                <>
                  <span aria-hidden="true" className="text-[#5C616B]">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B4FF00]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{supportCopy.staff.roles[customer.role]}</span>
                  </span>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8E939D]">
              <span>
                {copy.profile.savedServer}:{' '}
                <strong className="font-[var(--font-mono)] text-[#E4E6EB]">
                  {customer.defaultServer || copy.profile.noServer}
                </strong>
              </span>
              {customer.email && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className="inline-flex items-center gap-1 text-[#E4E6EB] cursor-pointer group/mail relative"
                    title={customer.email}
                  >
                    <Mail className="w-3.5 h-3.5 text-[#8E939D]" />
                    <span className="font-[var(--font-mono)] tracking-wider">
                      {customer.email.replace(/^(.{2})(.*)(@.*)$/, (_, a, b, c) => `${a}${'•'.repeat(Math.max(3, b.length))}${c}`)}
                    </span>
                    {customer.emailVerified && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B4FF00]" />
                    )}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {copy.profile.memberSince} {customer.createdAt}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onGoToPurchases}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{copy.profile.buyMoreBtn}</span>
          </button>
          <button
            type="button"
            onClick={onGoToSupport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#141519] border border-[#262930] hover:border-[#B4FF00] text-[#F4F5F7] hover:text-[#B4FF00] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>{copy.profile.openSupportBtn}</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#141519] border border-[#262930] hover:border-red-400 text-xs font-medium text-[#8E939D] hover:text-red-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{copy.profile.logoutBtn}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-[#191B1F] border border-[#252830] rounded-sm divide-y lg:divide-y-0 lg:divide-x divide-[#23262E]">
        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-[#8E939D]">{copy.profile.stats.orders}</div>
          <div className="font-[var(--font-display)] text-2xl font-bold text-[#F4F5F7] tabular-nums">
            {stats.totalOrders}
          </div>
        </div>
        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-[#8E939D]">{copy.profile.stats.virtsBought}</div>
          <div className="font-[var(--font-display)] text-2xl font-bold text-[#B4FF00] tabular-nums">
            {stats.totalVirts.toLocaleString(locale)}
          </div>
        </div>
        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-[#8E939D]">{copy.profile.stats.totalSpent}</div>
          <div className="font-[var(--font-display)] text-2xl font-bold text-[#F4F5F7] tabular-nums">
            {formatRubPriceForLang(stats.totalSpent, language)}
          </div>
        </div>
        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-[#8E939D]">{copy.profile.stats.activeTickets}</div>
          <div className="font-[var(--font-display)] text-2xl font-bold text-[#F4F5F7] tabular-nums">
            {stats.activeTickets}
          </div>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#141519] border border-[#252830] rounded-sm w-fit">
        {(
          (canManageRoles
            ? ['orders', 'tickets', 'settings', 'roles']
            : ['orders', 'tickets', 'settings']) as ProfileTab[]
        ).map((tab) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#B4FF00] text-[#0D0E11]'
                  : 'text-[#B4B9C2] hover:text-[#F4F5F7]'
              }`}
            >
              {copy.profile.tabs[tab]}
            </button>
          );
        })}
      </div>

      {/* Tab Content: Orders */}
      {activeTab === 'orders' && (
        <section className="bg-[#191B1F] border border-[#252830] rounded-sm divide-y divide-[#23262E]">
          {orderActionError && (
            <div className="p-3.5 flex items-center justify-between gap-3 bg-red-500/10 text-xs text-red-300">
              <span className="inline-flex items-center gap-2 min-w-0">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-400" />
                <span className="truncate">
                  <span className="font-[var(--font-mono)] font-semibold">
                    {orderActionError.orderId}
                  </span>
                  : {orderActionError.text}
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
            <div className="p-8 text-center space-y-4">
              <p className="text-sm text-[#8E939D]">{copy.profile.ordersEmpty}</p>
              <button
                type="button"
                onClick={onGoToPurchases}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{copy.profile.buyMoreBtn}</span>
              </button>
            </div>
          ) : (
            orders.map((order) => {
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
                        {order.orderType === 'starter_pack' ||
                        order.starterPackTier ||
                        order.starterPackName
                          ? order.starterPackTier &&
                            purchasesCopy.starterPacks.tierTabs[order.starterPackTier - 1]
                            ? `${purchasesCopy.starterPacks.tierTitlePrefix} · ${purchasesCopy.starterPacks.tierTabs[order.starterPackTier - 1]}`
                            : order.starterPackName || purchasesCopy.starterPacks.tierTitlePrefix
                          : `${order.amount.toLocaleString(locale)} ${purchasesCopy.virtsUnit}`}
                        {typeof order.bonusVirts === 'number' && order.bonusVirts > 0 && (
                          <span className="text-[#B4FF00] font-semibold">
                            {' '}
                            (+{order.bonusVirts.toLocaleString(locale)} {purchasesCopy.virtsUnit})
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
                            ? purchasesCopy.statusCompleted
                            : isExpired
                              ? purchasesCopy.statusExpired
                              : purchasesCopy.statusProcessing}
                        </span>
                        {countdownText && (
                          <span className="font-[var(--font-mono)] text-[11px] font-semibold text-amber-300 tabular-nums">
                            · {purchasesCopy.expiresInPrefix} {countdownText}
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
                            <span>{purchasesCopy.payOrderBtn}</span>
                          </button>
                        ) : order.paymentUrl && /^https:\/\//i.test(order.paymentUrl) ? (
                          <a
                            href={order.paymentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors whitespace-nowrap"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>{purchasesCopy.payOrderBtn}</span>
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
                                    text: res.error ?? purchasesCopy.errorMinAmount,
                                  });
                                }
                              } finally {
                                setPayingOrderId(null);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-50 text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>{purchasesCopy.payOrderBtn}</span>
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
                            title={purchasesCopy.checkPaymentTitle}
                          >
                            <RotateCcw
                              className={`w-3.5 h-3.5 ${
                                checkingOrderId === order.id ? 'animate-spin text-[#B4FF00]' : ''
                              }`}
                            />
                            <span className="hidden sm:inline">{purchasesCopy.checkPaymentBtn}</span>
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
                        <span>{purchasesCopy.leaveReviewBtn}</span>
                      </button>
                    ) : isPaid && isReviewed ? (
                      <span className="text-xs text-[#8E939D] px-2">
                        {purchasesCopy.reviewedTag}
                      </span>
                    ) : null}

                    {(() => {
                      const orderTicket = ticketByOrderId.get(order.id);
                      if (orderTicket) {
                        const isClosed = orderTicket.status === 'closed';
                        return (
                          <button
                            type="button"
                            onClick={() => onAskSupportForOrder(order.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              isClosed
                                ? 'bg-[#191B1F] border-[#323640] hover:border-[#4A4F5C] text-[#8E939D] hover:text-[#F4F5F7]'
                                : 'bg-[#B4FF00]/12 border-[#B4FF00]/50 hover:bg-[#B4FF00] text-[#B4FF00] hover:text-[#0D0E11]'
                            }`}
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{isClosed ? purchasesCopy.chatHistoryBtn : purchasesCopy.openChatBtn}</span>
                          </button>
                        );
                      }
                      if (isExpired) return null;
                      return (
                        <button
                          type="button"
                          onClick={() => onAskSupportForOrder(order.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#141519] border border-[#262930] hover:border-[#B4FF00] text-xs text-[#F4F5F7] hover:text-[#B4FF00] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <LifeBuoy className="w-3.5 h-3.5" />
                          <span>{purchasesCopy.askSupport}</span>
                        </button>
                      );
                    })()}

                    {isExpired && onDeleteOrder && (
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
                        title={purchasesCopy.deleteOrderBtn}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-red-500/10 border border-red-500/35 hover:bg-red-500/20 hover:border-red-400 disabled:opacity-50 text-xs font-semibold text-red-300 hover:text-red-200 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{purchasesCopy.deleteOrderBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}

      {/* Tab Content: Tickets */}
      {activeTab === 'tickets' && (
        <section className="bg-[#191B1F] border border-[#252830] rounded-sm divide-y divide-[#23262E]">
          {tickets.length === 0 ? (
            <div className="p-8 text-center space-y-4">
              <p className="text-sm text-[#8E939D]">{copy.profile.ticketsEmpty}</p>
              <button
                type="button"
                onClick={onGoToSupport}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase cursor-pointer"
              >
                <LifeBuoy className="w-3.5 h-3.5" />
                <span>{copy.profile.openSupportBtn}</span>
              </button>
            </div>
          ) : (
            tickets.map((ticket) => {
              const isUrgent = ticket.priority === 'urgent';
              return (
                <div
                  key={ticket.id}
                  className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    isUrgent ? 'bg-red-500/8 hover:bg-red-500/12' : 'hover:bg-[#1E2026]/70'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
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
                            {supportCopy.priorityLabels.urgent}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true" className="text-[#5C616B]">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#E4E6EB]">
                        {ticket.status === 'open' ? (
                          <AlertCircle
                            className={`w-3.5 h-3.5 ${
                              isUrgent ? 'text-red-400' : 'text-[#B4FF00]'
                            }`}
                          />
                        ) : ticket.status === 'in_progress' ? (
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#8E939D]" />
                        )}
                        <span>{supportCopy.statusLabels[ticket.status]}</span>
                      </span>
                      {ticket.orderId && (
                        <>
                          <span aria-hidden="true" className="text-[#5C616B]">
                            ·
                          </span>
                          <span className="font-[var(--font-mono)] text-[#B4B9C2] tabular-nums">
                            {ticket.orderId}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="text-sm font-semibold text-[#F4F5F7] truncate">
                      {ticket.subject}
                    </div>
                    <div className="text-xs text-[#8E939D] tabular-nums">
                      {ticket.category} · {ticket.updatedAt}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onGoToSupport}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#141519] border border-[#262930] hover:border-[#B4FF00] text-xs font-medium text-[#F4F5F7] hover:text-[#B4FF00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LifeBuoy className="w-3.5 h-3.5" />
                    <span>{copy.profile.openSupportBtn}</span>
                  </button>
                </div>
              );
            })
          )}
        </section>
      )}

      {/* Tab Content: Profile Settings */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleProfileSave}
            className="bg-[#191B1F] border border-[#252830] rounded-sm p-5 sm:p-6 space-y-4"
          >
            <h2 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#F4F5F7]">
              {copy.profile.settingsTitle}
            </h2>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.auth.nicknameLabel}
              </label>
              <input
                type="text"
                value={editNickname}
                onChange={(e) => {
                  setEditNickname(e.target.value);
                  setProfileError('');
                  setProfileSuccess('');
                }}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-[#B4B9C2]">
                  {copy.auth.serverLabel}
                </label>
                <span className="text-[11px] text-[#8E939D]">{copy.auth.serverHint}</span>
              </div>
              <div className="flex items-center bg-[#141519] border border-[#262930] rounded-sm focus-within:border-[#B4FF00] transition-colors">
                <span className="pl-3.5 pr-1.5 py-2.5 text-sm font-[var(--font-mono)] font-semibold text-[#B4FF00] select-none shrink-0">
                  #eu -
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={editServerDigits}
                  onChange={(e) => {
                    handleServerDigitsChange(e.target.value, setEditServerDigits);
                    setProfileError('');
                    setProfileSuccess('');
                  }}
                  placeholder={purchasesCopy.serverPlaceholder}
                  className="w-full bg-transparent pr-3.5 py-2.5 text-sm font-[var(--font-mono)] text-[#F4F5F7] placeholder-[#5C616B] tabular-nums focus:outline-none"
                />
              </div>
            </div>

            {profileError && <p className="text-xs text-red-400">{profileError}</p>}
            {profileSuccess && <p className="text-xs text-[#B4FF00]">{profileSuccess}</p>}

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={profileBusy}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-50 text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{copy.profile.saveProfileBtn}</span>
              </button>
            </div>
          </form>

          <form
            onSubmit={handlePasswordSave}
            className="bg-[#191B1F] border border-[#252830] rounded-sm p-5 sm:p-6 space-y-4"
          >
            <h2 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#F4F5F7]">
              {copy.profile.passwordSectionTitle}
            </h2>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.profile.currentPasswordLabel}
              </label>
              <input
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  setPasswordError('');
                  setPasswordSuccess('');
                }}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#B4B9C2]">
                {copy.profile.newPasswordLabel}
              </label>
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setPasswordError('');
                  setPasswordSuccess('');
                }}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm px-3.5 py-2.5 text-sm text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00]"
              />
            </div>

            {passwordError && <p className="text-xs text-red-400">{passwordError}</p>}
            {passwordSuccess && <p className="text-xs text-[#B4FF00]">{passwordSuccess}</p>}

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={passwordBusy || !currentPassword || !newPassword}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-sm bg-[#141519] border border-[#B4FF00]/50 hover:bg-[#B4FF00] disabled:opacity-40 text-[#B4FF00] hover:text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{copy.profile.changePasswordBtn}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab Content: Role Management (Owner / Admin only) */}
      {activeTab === 'roles' && canManageRoles && (customer.role === 'owner' || customer.role === 'admin') && (
        <RoleManagementPanel
          copy={supportCopy.staff}
          currentRole={customer.role}
          currentUserId={customer.id}
          users={roleUsers}
          onAssignRole={onAssignRole}
          promoCodes={promoCodes}
          onCreatePromoCode={onCreatePromoCode}
          onUpdatePromoCode={onUpdatePromoCode}
          onDeletePromoCode={onDeletePromoCode}
        />
      )}
    </div>
  );
}
