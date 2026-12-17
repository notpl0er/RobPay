/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Coins,
  Gift,
  Home,
  Info,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  User,
  X,
  Zap,
} from 'lucide-react';
import AboutView from './components/AboutView';
import AccountView from './components/AccountView';
import FortuneWheelView from './components/FortuneWheelView';
import PurchasesView from './components/PurchasesView';
import ReviewsView from './components/ReviewsView';
import RpEmblemLogo from './components/RpEmblemLogo';
import Snowfall from './components/Snowfall';
import SupportTicketsView from './components/SupportTicketsView';
import WalletPayPanel from './components/WalletPayPanel';
import { COPY } from './i18n';
import { formatOrderDisplayPrice } from './utils/currency';
import {
  bindSoundUnlock,
  isTicketSoundEnabled,
  playMessageAppearSound,
  playTicketAppearSound,
  setTicketSoundEnabled,
} from './utils/sound';
import {
  AssignableRole,
  CustomerUser,
  LangCode,
  NavSection,
  Order,
  PromoCodeItem,
  Review,
  RoleManagedUser,
  StaffUser,
  Ticket,
  TicketPriority,
  TicketStatus,
  WheelPrizeConfig,
  WheelReward,
  WheelStateResponse,
} from './types';

const LANGUAGES: LangCode[] = ['RU', 'UA', 'EN', 'FR', 'DE'];
const CLIENT_ID_STORAGE_KEY = 'robpay_client_id_v1';
const CUSTOMER_TOKEN_STORAGE_KEY = 'robpay_customer_token_v1';
const STAFF_TOKEN_STORAGE_KEY = 'robpay_staff_token_v1';
const CUSTOMER_PROFILE_STORAGE_KEY = 'robpay_customer_profile_v1';
const CUSTOMER_BACKUPS_STORAGE_KEY = 'robpay_account_backups_v1';
const STAFF_PROFILE_STORAGE_KEY = 'robpay_staff_profile_v1';
const LAST_CUSTOMER_LOGIN_STORAGE_KEY = 'robpay_last_customer_login_v1';
const LANGUAGE_STORAGE_KEY = 'robpay_lang_v1';
const REVIEWS_CACHE_STORAGE_KEY = 'robpay_reviews_cache_v1';
const REVIEWS_BACKUP_STORAGE_KEY = 'robpay_reviews_backup_v1';
const REVIEWS_CLEARED_STORAGE_KEY = 'robpay_reviews_cleared_v1';

function readStorageItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorageItem(key: string, value: string | null): void {
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // ignore storage quota errors
  }
}

function readStoredJson<T>(key: string): T | null {
  const raw = readStorageItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function saveAccountBackup(backupToken?: string, login?: string, email?: string): void {
  if (!backupToken) return;
  const current = readStoredJson<Record<string, string>>(CUSTOMER_BACKUPS_STORAGE_KEY) ?? {};
  if (login) current[login.trim().toLowerCase()] = backupToken;
  if (email) current[email.trim().toLowerCase()] = backupToken;
  writeStorageItem(CUSTOMER_BACKUPS_STORAGE_KEY, JSON.stringify(current));
}

function getAccountBackup(identifier?: string): string | undefined {
  if (!identifier) return undefined;
  const current = readStoredJson<Record<string, string>>(CUSTOMER_BACKUPS_STORAGE_KEY);
  if (!current) return undefined;
  return current[identifier.trim().toLowerCase()];
}

function persistReviewsLocally(
  nextReviews: Review[],
  backupToken?: string,
  markClearedIfEmpty = false
): void {
  writeStorageItem(REVIEWS_CACHE_STORAGE_KEY, JSON.stringify(nextReviews));
  if (nextReviews.length > 0) {
    writeStorageItem(REVIEWS_CLEARED_STORAGE_KEY, null);
    if (backupToken) {
      writeStorageItem(REVIEWS_BACKUP_STORAGE_KEY, backupToken);
    }
  } else if (markClearedIfEmpty) {
    writeStorageItem(REVIEWS_CLEARED_STORAGE_KEY, '1');
    writeStorageItem(REVIEWS_BACKUP_STORAGE_KEY, backupToken ?? null);
  }
}

function getOrCreateClientId(): string {
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : `cid_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(CLIENT_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `cid_${Date.now()}`;
  }
}



export default function App() {
  const [language, setLanguage] = useState<LangCode>(() => {
    const stored = readStorageItem(LANGUAGE_STORAGE_KEY);
    return stored && LANGUAGES.includes(stored as LangCode) ? (stored as LangCode) : 'RU';
  });
  const [langMenuOpen, setLangMenuOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [prefilledOrderId, setPrefilledOrderId] = useState<string | undefined>(undefined);
  const [activeOrderChatTicketId, setActiveOrderChatTicketId] = useState<string | null>(null);
  const [preselectedTicketId, setPreselectedTicketId] = useState<string | null>(null);
  const [preselectedReviewOrderId, setPreselectedReviewOrderId] = useState<string | undefined>(
    undefined
  );
  const [walletCheckoutTarget, setWalletCheckoutTarget] = useState<{
    orderId: string;
    method: 'applepay' | 'googlepay';
  } | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('walletPay') === '1') {
        const orderId = (params.get('orderId') || '').trim();
        const method = params.get('method') === 'applepay' ? 'applepay' : 'googlepay';
        if (orderId) {
          return { orderId, method };
        }
      }
    } catch {
      // ignore invalid URL
    }
    return null;
  });
  const [walletCheckoutSession, setWalletCheckoutSession] = useState<{
    orderId: string;
    walletMode: 'applepay' | 'googlepay';
    paypalOrderId: string;
    paypalCurrency: 'USD' | 'EUR';
    paypalAmount: number;
    payUrl?: string;
    expiresAtMs?: number | null;
    error?: string;
    loading?: boolean;
  } | null>(null);

  const [clientId] = useState<string>(() => getOrCreateClientId());
  const [currentStaff, setCurrentStaff] = useState<StaffUser | null>(() => {
    const storedCustomer = readStoredJson<CustomerUser>(CUSTOMER_PROFILE_STORAGE_KEY);
    if (storedCustomer?.role) {
      return {
        id: storedCustomer.id,
        login: storedCustomer.login,
        nickname: storedCustomer.nickname,
        role: storedCustomer.role,
      };
    }
    return readStoredJson<StaffUser>(STAFF_PROFILE_STORAGE_KEY);
  });
  const [currentCustomer, setCurrentCustomer] = useState<CustomerUser | null>(() =>
    readStoredJson<CustomerUser>(CUSTOMER_PROFILE_STORAGE_KEY)
  );
  const [roleUsers, setRoleUsers] = useState<RoleManagedUser[]>([]);
  const [promoCodes, setPromoCodes] = useState<PromoCodeItem[]>([]);
  const [wheelState, setWheelState] = useState<WheelStateResponse | null>(null);
  const [preselectedWheelReward, setPreselectedWheelReward] = useState<WheelReward | null>(null);

  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [reviews, setReviews] = useState<Review[]>(
    () => readStoredJson<Review[]>(REVIEWS_CACHE_STORAGE_KEY) ?? []
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => isTicketSoundEnabled());
  const [authNotice, setAuthNotice] = useState<{
    id: number;
    type: 'in' | 'out';
    login: string;
    leaving?: boolean;
  } | null>(null);
  const [liveToasts, setLiveToasts] = useState<
    {
      id: string;
      kind: 'ticket' | 'order' | 'message';
      refId: string;
      urgent?: boolean;
      subtitle?: string;
      ticketId?: string;
      leaving?: boolean;
    }[]
  >([]);

  const langDropdownRef = useRef<HTMLDivElement>(null);
  const authNoticeTimerRef = useRef<number | null>(null);
  const authNoticeExitTimerRef = useRef<number | null>(null);
  const latestTicketsRef = useRef<Ticket[]>([]);
  const knownTicketsScopeRef = useRef<string | null>(null);
  const knownTicketIdsRef = useRef<Set<string>>(new Set());
  const knownMessageIdsRef = useRef<Set<string>>(new Set());
  const knownOrdersScopeRef = useRef<string | null>(null);
  const knownOrderAlertIdsRef = useRef<Set<string>>(new Set());
  const toastTimersRef = useRef<Map<string, number>>(new Map());
  const toastExitTimersRef = useRef<Map<string, number>>(new Map());
  const t = COPY[language];

  const dismissLiveToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    if (toastExitTimersRef.current.has(id)) {
      return;
    }
    setLiveToasts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, leaving: true } : item))
    );
    const exitTimer = window.setTimeout(() => {
      toastExitTimersRef.current.delete(id);
      setLiveToasts((prev) => prev.filter((item) => item.id !== id));
    }, 280);
    toastExitTimersRef.current.set(id, exitTimer);
  }, []);

  const pushLiveToast = useCallback(
    (toast: {
      kind: 'ticket' | 'order' | 'message';
      refId: string;
      urgent?: boolean;
      subtitle?: string;
      ticketId?: string;
    }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setLiveToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
      const timer = window.setTimeout(() => {
        toastTimersRef.current.delete(id);
        dismissLiveToast(id);
      }, 6200);
      toastTimersRef.current.set(id, timer);
    },
    [dismissLiveToast]
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    const exitTimers = toastExitTimersRef.current;
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
      for (const timer of exitTimers.values()) {
        window.clearTimeout(timer);
      }
      exitTimers.clear();
      if (authNoticeTimerRef.current !== null) {
        window.clearTimeout(authNoticeTimerRef.current);
      }
      if (authNoticeExitTimerRef.current !== null) {
        window.clearTimeout(authNoticeExitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    bindSoundUnlock();
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      setTicketSoundEnabled(next);
      return next;
    });
  }, []);

  const applyTicketsUpdate = useCallback(
    (
      updater: Ticket[] | ((prev: Ticket[]) => Ticket[]),
      options?: {
        scopeKey?: string | null;
        notify?: boolean;
        forceIsStaff?: boolean;
        showMessageToast?: boolean;
      }
    ) => {
      const nextList =
        typeof updater === 'function' ? updater(latestTicketsRef.current) : updater;
      latestTicketsRef.current = nextList;
      setTickets(nextList);

      const effectiveScope =
        options?.scopeKey !== undefined ? options.scopeKey : knownTicketsScopeRef.current;

      if (!effectiveScope) {
        knownTicketsScopeRef.current = null;
        knownTicketIdsRef.current.clear();
        knownMessageIdsRef.current.clear();
        return;
      }

      if (knownTicketsScopeRef.current !== effectiveScope) {
        knownTicketsScopeRef.current = effectiveScope;
        knownTicketIdsRef.current = new Set(nextList.map((ticket) => ticket.id));
        knownMessageIdsRef.current = new Set(
          nextList.flatMap((ticket) => ticket.messages.map((msg) => msg.id))
        );
        return;
      }

      const allowForStaff = Boolean(options?.forceIsStaff || effectiveScope.startsWith('staff:'));
      if (options?.notify) {
        const newlyOpenedTickets: Ticket[] = [];
        const ticketsWithNewMessages: Ticket[] = [];

        for (const ticket of nextList) {
          const isRelevant = allowForStaff || ticket.isOwnTicket !== false;
          if (!isRelevant) continue;

          if (!knownTicketIdsRef.current.has(ticket.id)) {
            newlyOpenedTickets.push(ticket);
          } else {
            for (const msg of ticket.messages) {
              if (!knownMessageIdsRef.current.has(msg.id)) {
                ticketsWithNewMessages.push(ticket);
                break;
              }
            }
          }
        }

        if (newlyOpenedTickets.length > 0) {
          playTicketAppearSound();
          for (const tk of newlyOpenedTickets.slice(0, 3)) {
            pushLiveToast({
              kind: 'ticket',
              refId: tk.id,
              urgent: tk.priority === 'urgent',
              subtitle: tk.subject,
              ticketId: tk.id,
            });
          }
        } else if (ticketsWithNewMessages.length > 0) {
          playMessageAppearSound();
          if (options.showMessageToast) {
            for (const tk of ticketsWithNewMessages.slice(0, 2)) {
              pushLiveToast({
                kind: 'message',
                refId: tk.id,
                urgent: tk.priority === 'urgent',
                subtitle: tk.subject,
                ticketId: tk.id,
              });
            }
          }
        }
      }

      knownTicketIdsRef.current = new Set(nextList.map((ticket) => ticket.id));
      knownMessageIdsRef.current = new Set(
        nextList.flatMap((ticket) => ticket.messages.map((msg) => msg.id))
      );
    },
    [pushLiveToast]
  );

  const applyOrderAlertsSnapshot = useCallback(
    (
      alertOrders: {
        id: string;
        server: string;
        amount: number;
        priceRub: number;
        status: string;
      }[],
      scopeKey: string | null,
      notify: boolean
    ) => {
      if (!scopeKey) {
        knownOrdersScopeRef.current = null;
        knownOrderAlertIdsRef.current.clear();
        return;
      }

      if (knownOrdersScopeRef.current !== scopeKey) {
        knownOrdersScopeRef.current = scopeKey;
        knownOrderAlertIdsRef.current = new Set(alertOrders.map((o) => o.id));
        return;
      }

      if (notify) {
        const newlyCreated = alertOrders.filter((o) => !knownOrderAlertIdsRef.current.has(o.id));
        if (newlyCreated.length > 0) {
          playTicketAppearSound();
          for (const ord of newlyCreated.slice(0, 3)) {
            pushLiveToast({
              kind: 'order',
              refId: ord.id,
              subtitle: `${ord.server} · ${formatOrderDisplayPrice(ord, language)}`,
            });
          }
        }
      }

      knownOrderAlertIdsRef.current = new Set(alertOrders.map((o) => o.id));
    },
    [pushLiveToast, language]
  );

  const dismissAuthNotice = useCallback(() => {
    if (authNoticeTimerRef.current !== null) {
      window.clearTimeout(authNoticeTimerRef.current);
      authNoticeTimerRef.current = null;
    }
    if (authNoticeExitTimerRef.current !== null) {
      return;
    }
    setAuthNotice((prev) => (prev ? { ...prev, leaving: true } : null));
    authNoticeExitTimerRef.current = window.setTimeout(() => {
      authNoticeExitTimerRef.current = null;
      setAuthNotice(null);
    }, 280);
  }, []);

  const showAuthNotice = useCallback(
    (type: 'in' | 'out', login: string) => {
      if (authNoticeTimerRef.current !== null) {
        window.clearTimeout(authNoticeTimerRef.current);
        authNoticeTimerRef.current = null;
      }
      if (authNoticeExitTimerRef.current !== null) {
        window.clearTimeout(authNoticeExitTimerRef.current);
        authNoticeExitTimerRef.current = null;
      }
      setAuthNotice({ id: Date.now(), type, login, leaving: false });
      authNoticeTimerRef.current = window.setTimeout(() => {
        authNoticeTimerRef.current = null;
        dismissAuthNotice();
      }, 4200);
    },
    [dismissAuthNotice]
  );

  const apiHeaders = useCallback(
    (includeJson = false): Record<string, string> => {
      const headers: Record<string, string> = {
        'X-Client-Id': clientId,
        'X-Requested-With': 'RobPayApp',
      };
      const customerToken = readStorageItem(CUSTOMER_TOKEN_STORAGE_KEY);
      const staffToken = readStorageItem(STAFF_TOKEN_STORAGE_KEY);
      if (customerToken) {
        headers['X-Customer-Token'] = customerToken;
      }
      if (staffToken) {
        headers['X-Staff-Token'] = staffToken;
      }
      if (includeJson) {
        headers['Content-Type'] = 'application/json';
      }
      return headers;
    },
    [clientId]
  );

  const syncStaffFromCustomer = useCallback(
    (customer: CustomerUser | null, explicitStaff?: StaffUser | null) => {
      const derivedStaff: StaffUser | null =
        explicitStaff ??
        (customer?.role
          ? {
              id: customer.id,
              login: customer.login,
              nickname: customer.nickname,
              role: customer.role,
            }
          : null);
      if (derivedStaff) {
        setCurrentStaff(derivedStaff);
        writeStorageItem(STAFF_PROFILE_STORAGE_KEY, JSON.stringify(derivedStaff));
      } else {
        setCurrentStaff(null);
        writeStorageItem(STAFF_TOKEN_STORAGE_KEY, null);
        writeStorageItem(STAFF_PROFILE_STORAGE_KEY, null);
      }
    },
    []
  );

  const refreshData = useCallback(async () => {
    try {
      const [sessionRes, ordersRes, ticketsRes, reviewsRes] = await Promise.all([
        fetch('/api/auth/session', { credentials: 'same-origin', headers: apiHeaders() }),
        fetch('/api/orders', { credentials: 'same-origin', headers: apiHeaders() }),
        fetch('/api/tickets', { credentials: 'same-origin', headers: apiHeaders() }),
        fetch('/api/reviews', { credentials: 'same-origin' }),
      ]);

      let resolvedCustomer: CustomerUser | null = null;
      let resolvedStaff: StaffUser | null = null;
      let restoredViaBackup = false;
      if (sessionRes.ok) {
        const sessionData = (await sessionRes.json()) as {
          staff?: StaffUser | null;
          customer?: CustomerUser | null;
          backupToken?: string;
        };

        if (sessionData.customer) {
          resolvedCustomer = sessionData.customer;
          resolvedStaff =
            sessionData.staff ??
            (sessionData.customer.role
              ? {
                  id: sessionData.customer.id,
                  login: sessionData.customer.login,
                  nickname: sessionData.customer.nickname,
                  role: sessionData.customer.role,
                }
              : null);
          setCurrentCustomer(sessionData.customer);
          writeStorageItem(CUSTOMER_PROFILE_STORAGE_KEY, JSON.stringify(sessionData.customer));
          writeStorageItem(LAST_CUSTOMER_LOGIN_STORAGE_KEY, sessionData.customer.login);
          saveAccountBackup(
            sessionData.backupToken,
            sessionData.customer.login,
            sessionData.customer.email
          );
          syncStaffFromCustomer(sessionData.customer, sessionData.staff);
        } else {
          const savedCustomer = readStoredJson<CustomerUser>(CUSTOMER_PROFILE_STORAGE_KEY);
          const savedBackup =
            getAccountBackup(savedCustomer?.login) ?? getAccountBackup(savedCustomer?.email);
          if (savedCustomer && savedBackup) {
            try {
              const restoreRes = await fetch('/api/customer/restore', {
                method: 'POST',
                credentials: 'same-origin',
                headers: apiHeaders(true),
                body: JSON.stringify({ backupToken: savedBackup }),
              });
              if (restoreRes.ok) {
                const restored = (await restoreRes.json()) as {
                  token?: string;
                  backupToken?: string;
                  customer?: CustomerUser;
                  staff?: StaffUser | null;
                };
                if (restored.customer) {
                  restoredViaBackup = true;
                  resolvedCustomer = restored.customer;
                  resolvedStaff =
                    restored.staff ??
                    (restored.customer.role
                      ? {
                          id: restored.customer.id,
                          login: restored.customer.login,
                          nickname: restored.customer.nickname,
                          role: restored.customer.role,
                        }
                      : null);
                  if (restored.token) {
                    writeStorageItem(CUSTOMER_TOKEN_STORAGE_KEY, restored.token);
                  }
                  writeStorageItem(CUSTOMER_PROFILE_STORAGE_KEY, JSON.stringify(restored.customer));
                  writeStorageItem(LAST_CUSTOMER_LOGIN_STORAGE_KEY, restored.customer.login);
                  saveAccountBackup(
                    restored.backupToken,
                    restored.customer.login,
                    restored.customer.email
                  );
                  setCurrentCustomer(restored.customer);
                  syncStaffFromCustomer(restored.customer, restored.staff);
                }
              } else if (restoreRes.status === 409) {
                writeStorageItem(CUSTOMER_TOKEN_STORAGE_KEY, null);
                writeStorageItem(CUSTOMER_PROFILE_STORAGE_KEY, null);
                setCurrentCustomer(null);
                syncStaffFromCustomer(null, null);
              }
            } catch {
              // Keep cached state on transient failure
            }
          } else {
            if (savedCustomer) {
              writeStorageItem(CUSTOMER_TOKEN_STORAGE_KEY, null);
              writeStorageItem(CUSTOMER_PROFILE_STORAGE_KEY, null);
            }
            resolvedStaff = sessionData.staff ?? null;
            setCurrentCustomer(null);
            syncStaffFromCustomer(null, sessionData.staff);
          }
        }
      }
      const nextScopeKey = resolvedStaff
        ? `staff:${resolvedStaff.id}`
        : resolvedCustomer
          ? `customer:${resolvedCustomer.id}`
          : null;

      if (ordersRes.ok) {
        const ordersData = (await ordersRes.json()) as { orders: Order[] };
        setOrders(ordersData.orders ?? []);
      }
      if (ticketsRes.ok) {
        const ticketsData = (await ticketsRes.json()) as { tickets: Ticket[] };
        applyTicketsUpdate(ticketsData.tickets ?? [], {
          scopeKey: nextScopeKey,
          notify: true,
          forceIsStaff: Boolean(resolvedStaff),
        });
      }
      if (reviewsRes.ok) {
        const reviewsData = (await reviewsRes.json()) as {
          reviews?: Review[];
          reviewsBackupToken?: string;
        };
        const serverReviews = Array.isArray(reviewsData.reviews) ? reviewsData.reviews : [];
        if (serverReviews.length > 0) {
          setReviews(serverReviews);
          persistReviewsLocally(serverReviews, reviewsData.reviewsBackupToken);
        } else {
          const cachedReviews = readStoredJson<Review[]>(REVIEWS_CACHE_STORAGE_KEY) ?? [];
          const savedBackupToken = readStorageItem(REVIEWS_BACKUP_STORAGE_KEY);
          const intentionallyCleared = readStorageItem(REVIEWS_CLEARED_STORAGE_KEY) === '1';

          if (!intentionallyCleared && (savedBackupToken || cachedReviews.length > 0)) {
            try {
              const restoreRes = await fetch('/api/reviews/restore', {
                method: 'POST',
                credentials: 'same-origin',
                headers: apiHeaders(true),
                body: JSON.stringify({
                  backupToken: savedBackupToken ?? undefined,
                  reviews: cachedReviews,
                }),
              });
              if (restoreRes.ok) {
                const restored = (await restoreRes.json()) as {
                  reviews?: Review[];
                  reviewsBackupToken?: string;
                };
                const restoredList = Array.isArray(restored.reviews) ? restored.reviews : [];
                if (restoredList.length > 0) {
                  setReviews(restoredList);
                  persistReviewsLocally(restoredList, restored.reviewsBackupToken);
                } else if (cachedReviews.length > 0) {
                  setReviews(cachedReviews);
                } else {
                  setReviews([]);
                }
              } else if (cachedReviews.length > 0) {
                setReviews(cachedReviews);
              }
            } catch {
              if (cachedReviews.length > 0) {
                setReviews(cachedReviews);
              }
            }
          } else {
            setReviews([]);
            persistReviewsLocally([], reviewsData.reviewsBackupToken, intentionallyCleared);
          }
        }
      }
      if (restoredViaBackup) {
        const [freshOrdersRes, freshTicketsRes] = await Promise.all([
          fetch('/api/orders', { credentials: 'same-origin', headers: apiHeaders() }),
          fetch('/api/tickets', { credentials: 'same-origin', headers: apiHeaders() }),
        ]);
        if (freshOrdersRes.ok) {
          const freshOrders = (await freshOrdersRes.json()) as { orders: Order[] };
          setOrders(freshOrders.orders ?? []);
        }
        if (freshTicketsRes.ok) {
          const freshTickets = (await freshTicketsRes.json()) as { tickets: Ticket[] };
          applyTicketsUpdate(freshTickets.tickets ?? [], {
            scopeKey: nextScopeKey,
            notify: false,
            forceIsStaff: Boolean(resolvedStaff),
          });
        }
      }
    } catch {
      // ignore transient network failures
    }
  }, [apiHeaders, applyTicketsUpdate, syncStaffFromCustomer]);

  const refreshRoleUsers = useCallback(async () => {
    const effectiveRole = currentCustomer?.role ?? currentStaff?.role;
    if (effectiveRole !== 'owner' && effectiveRole !== 'admin') {
      setRoleUsers([]);
      return;
    }
    try {
      const res = await fetch('/api/roles/users', {
        credentials: 'same-origin',
        headers: apiHeaders(),
      });
      if (res.ok) {
        const data = (await res.json()) as { users: RoleManagedUser[] };
        setRoleUsers(data.users ?? []);
      }
    } catch {
      // ignore
    }
  }, [currentCustomer?.role, currentStaff?.role, apiHeaders]);

  const refreshPromoCodes = useCallback(async () => {
    const effectiveRole = currentCustomer?.role ?? currentStaff?.role;
    if (effectiveRole !== 'owner') {
      setPromoCodes([]);
      return;
    }
    try {
      const res = await fetch('/api/promocodes', {
        credentials: 'same-origin',
        headers: apiHeaders(),
      });
      if (res.ok) {
        const data = (await res.json()) as { promoCodes: PromoCodeItem[] };
        setPromoCodes(data.promoCodes ?? []);
      }
    } catch {
      // ignore
    }
  }, [currentCustomer?.role, currentStaff?.role, apiHeaders]);

  const refreshWheel = useCallback(async () => {
    try {
      const res = await fetch('/api/wheel', {
        credentials: 'same-origin',
        headers: apiHeaders(),
      });
      if (res.ok) {
        const data = (await res.json()) as WheelStateResponse;
        setWheelState(data);
      }
    } catch {
      // ignore transient failures
    }
  }, [apiHeaders]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  useEffect(() => {
    void refreshRoleUsers();
  }, [refreshRoleUsers]);

  useEffect(() => {
    void refreshPromoCodes();
  }, [refreshPromoCodes]);

  useEffect(() => {
    void refreshWheel();
  }, [refreshWheel, currentCustomer?.id]);

  // Live poll tickets (and orders / staff order alerts) every 3s for real-time toasts & sound alerts
  useEffect(() => {
    if (!currentCustomer && !currentStaff) return;
    const scopeKey = currentStaff
      ? `staff:${currentStaff.id}`
      : `customer:${currentCustomer!.id}`;

    if (currentStaff) {
      void fetch('/api/orders/alerts', {
        credentials: 'same-origin',
        headers: apiHeaders(),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && Array.isArray(data.orders)) {
            applyOrderAlertsSnapshot(data.orders, `staff-orders:${currentStaff.id}`, false);
          }
        })
        .catch(() => {});
    }

    const intervalId = window.setInterval(async () => {
      try {
        const [ticketsRes, ordersRes, staffOrderAlertsRes] = await Promise.all([
          fetch('/api/tickets', {
            credentials: 'same-origin',
            headers: apiHeaders(),
          }),
          currentCustomer
            ? fetch('/api/orders', {
                credentials: 'same-origin',
                headers: apiHeaders(),
              })
            : Promise.resolve(null),
          currentStaff
            ? fetch('/api/orders/alerts', {
                credentials: 'same-origin',
                headers: apiHeaders(),
              })
            : Promise.resolve(null),
        ]);
        if (ticketsRes.ok) {
          const data = (await ticketsRes.json()) as { tickets: Ticket[] };
          applyTicketsUpdate(data.tickets ?? [], {
            scopeKey,
            notify: true,
            forceIsStaff: Boolean(currentStaff),
            showMessageToast: true,
          });
        }
        if (ordersRes && ordersRes.ok) {
          const ordersData = (await ordersRes.json()) as { orders: Order[] };
          setOrders(ordersData.orders ?? []);
        }
        if (staffOrderAlertsRes && staffOrderAlertsRes.ok) {
          const alertData = (await staffOrderAlertsRes.json()) as {
            orders?: {
              id: string;
              server: string;
              amount: number;
              priceRub: number;
              status: string;
            }[];
          };
          if (Array.isArray(alertData.orders)) {
            applyOrderAlertsSnapshot(
              alertData.orders,
              `staff-orders:${currentStaff!.id}`,
              true
            );
          }
        }
      } catch {
        // ignore transient network errors
      }
    }, 3000);
    return () => window.clearInterval(intervalId);
  }, [currentCustomer, currentStaff, apiHeaders, applyTicketsUpdate, applyOrderAlertsSnapshot]);

  // Periodically sync reviews and auto-restore if server lost ephemeral storage
  useEffect(() => {
    const intervalId = window.setInterval(async () => {
      try {
        const res = await fetch('/api/reviews', { credentials: 'same-origin' });
        if (!res.ok) return;
        const data = (await res.json()) as {
          reviews?: Review[];
          reviewsBackupToken?: string;
        };
        const serverReviews = Array.isArray(data.reviews) ? data.reviews : [];
        if (serverReviews.length > 0) {
          setReviews(serverReviews);
          persistReviewsLocally(serverReviews, data.reviewsBackupToken);
        } else {
          const cachedReviews = readStoredJson<Review[]>(REVIEWS_CACHE_STORAGE_KEY) ?? [];
          const savedBackupToken = readStorageItem(REVIEWS_BACKUP_STORAGE_KEY);
          const intentionallyCleared = readStorageItem(REVIEWS_CLEARED_STORAGE_KEY) === '1';
          if (!intentionallyCleared && (savedBackupToken || cachedReviews.length > 0)) {
            const restoreRes = await fetch('/api/reviews/restore', {
              method: 'POST',
              credentials: 'same-origin',
              headers: apiHeaders(true),
              body: JSON.stringify({
                backupToken: savedBackupToken ?? undefined,
                reviews: cachedReviews,
              }),
            });
            if (restoreRes.ok) {
              const restored = (await restoreRes.json()) as {
                reviews?: Review[];
                reviewsBackupToken?: string;
              };
              if (Array.isArray(restored.reviews) && restored.reviews.length > 0) {
                setReviews(restored.reviews);
                persistReviewsLocally(restored.reviews, restored.reviewsBackupToken);
              }
            }
          }
        }
      } catch {
        // ignore transient errors
      }
    }, 15000);
    return () => window.clearInterval(intervalId);
  }, [apiHeaders]);

  useEffect(() => {
    document.documentElement.lang = language.toLowerCase();
    writeStorageItem(LANGUAGE_STORAGE_KEY, language);
  }, [language]);

  useEffect(() => {
    if (!langMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        langDropdownRef.current &&
        !langDropdownRef.current.contains(event.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLangMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [langMenuOpen]);

  const activeTicketsCount = useMemo(
    () => tickets.filter((ticket) => ticket.status !== 'closed').length,
    [tickets]
  );

  const ownCustomerTickets = useMemo(
    () => (currentCustomer ? tickets.filter((ticket) => ticket.isOwnTicket !== false) : []),
    [currentCustomer, tickets]
  );

  const reviewedOrderIds = useMemo(
    () => new Set(reviews.map((r) => r.orderId)),
    [reviews]
  );

  const handleSelectSection = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateOrder = async (
    payload: Omit<Order, 'id' | 'status' | 'createdAt'>
  ): Promise<{ ok: boolean; order?: Order; error?: string }> => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      credentials: 'same-origin',
      headers: apiHeaders(true),
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { order?: Order; ticket?: Ticket; error?: string };
    if (!res.ok || !data.order) {
      return { ok: false, error: data.error ?? 'Order failed' };
    }
    setOrders((prev) => [data.order!, ...prev]);
    knownOrderAlertIdsRef.current.add(data.order.id);
    if (data.ticket) {
      const createdTicket = data.ticket;
      const scopeKey = currentStaff
        ? `staff:${currentStaff.id}`
        : currentCustomer
          ? `customer:${currentCustomer.id}`
          : null;
      applyTicketsUpdate(
        (prev) => [createdTicket, ...prev.filter((t) => t.id !== createdTicket.id)],
        { scopeKey, notify: false, forceIsStaff: Boolean(currentStaff) }
      );
      setActiveOrderChatTicketId(createdTicket.id);
      setPreselectedTicketId(createdTicket.id);
    }
    void refreshWheel();
    playTicketAppearSound();
    pushLiveToast({
      kind: 'order',
      refId: data.order.id,
      subtitle: `${data.order.server} · ${formatOrderDisplayPrice(data.order, language)}`,
    });
    return { ok: true, order: data.order };
  };

  const handlePayOrder = useCallback(
    async (
      orderId: string,
      openInSupport = false
    ): Promise<{
      ok: boolean;
      payUrl?: string;
      paypalOrderId?: string;
      paypalCurrency?: 'USD' | 'EUR';
      paypalAmount?: number;
      walletMode?: 'applepay' | 'googlepay' | null;
      expiresAt?: string;
      completed?: boolean;
      error?: string;
    }> => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/pay`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: apiHeaders(),
        });
        const data = (await res.json().catch(() => ({}))) as {
          order?: Order;
          ticket?: Ticket;
          payUrl?: string;
          paypalOrderId?: string;
          paypalCurrency?: 'USD' | 'EUR';
          paypalAmount?: number;
          walletMode?: 'applepay' | 'googlepay' | null;
          completed?: boolean;
          error?: string;
        };

        if (data.order) {
          setOrders((prev) =>
            prev.map((order) => (order.id === orderId ? data.order! : order))
          );
        }

        if (!res.ok) {
          return { ok: false, error: data.error ?? 'Payment initiation failed' };
        }

        if (data.payUrl) {
          let isHttpsUrl = false;
          try {
            isHttpsUrl = new URL(data.payUrl).protocol === 'https:';
          } catch {
            isHttpsUrl = false;
          }
          if (!isHttpsUrl) {
            return { ok: false, error: 'Invalid payment URL returned by gateway' };
          }
          const inIframe = (() => {
            try {
              return window.self !== window.top;
            } catch {
              return true;
            }
          })();
          if (!inIframe && !data.walletMode) {
            window.location.href = data.payUrl;
          }
          return {
            ok: true,
            payUrl: data.payUrl,
            paypalOrderId: data.paypalOrderId,
            paypalCurrency: data.paypalCurrency,
            paypalAmount: data.paypalAmount,
            walletMode: data.walletMode ?? null,
            expiresAt: data.order?.expiresAt,
            completed: false,
          };
        }

        if (data.ticket) {
          const newTicket = data.ticket;
          const scopeKey = currentStaff
            ? `staff:${currentStaff.id}`
            : currentCustomer
              ? `customer:${currentCustomer.id}`
              : null;
          applyTicketsUpdate(
            (prev) => [newTicket, ...prev.filter((t) => t.id !== newTicket.id)],
            { scopeKey, notify: true, forceIsStaff: Boolean(currentStaff) }
          );
          setActiveOrderChatTicketId(newTicket.id);
          setPreselectedTicketId(newTicket.id);
          if (openInSupport) {
            setActiveSection('support');
            setMobileMenuOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
        return { ok: true, completed: Boolean(data.completed) };
      } catch {
        return { ok: false, error: 'Network error while connecting to payment gateway' };
      }
    },
    [apiHeaders, applyTicketsUpdate, currentCustomer, currentStaff]
  );

  useEffect(() => {
    if (!walletCheckoutTarget) {
      setWalletCheckoutSession(null);
      return;
    }
    let cancelled = false;
    setWalletCheckoutSession({
      orderId: walletCheckoutTarget.orderId,
      walletMode: walletCheckoutTarget.method,
      paypalOrderId: '',
      paypalCurrency: 'USD',
      paypalAmount: 1,
      loading: true,
    });
    void handlePayOrder(walletCheckoutTarget.orderId, false).then((res) => {
      if (cancelled) return;
      if (res.completed) {
        setWalletCheckoutTarget(null);
        setActiveSection('purchases');
        window.history.replaceState({}, '', window.location.pathname);
        return;
      }
      if (!res.ok || !res.paypalOrderId || !res.paypalCurrency || typeof res.paypalAmount !== 'number') {
        setWalletCheckoutSession({
          orderId: walletCheckoutTarget.orderId,
          walletMode: walletCheckoutTarget.method,
          paypalOrderId: '',
          paypalCurrency: 'USD',
          paypalAmount: 1,
          loading: false,
          error: res.error ?? t.wallet.prepareError,
        });
        return;
      }
      const rawExpiresAt = res.expiresAt ?? orders.find((o) => o.id === walletCheckoutTarget.orderId)?.expiresAt;
      setWalletCheckoutSession({
        orderId: walletCheckoutTarget.orderId,
        walletMode: res.walletMode ?? walletCheckoutTarget.method,
        paypalOrderId: res.paypalOrderId,
        paypalCurrency: res.paypalCurrency,
        paypalAmount: res.paypalAmount,
        payUrl: res.payUrl,
        expiresAtMs: rawExpiresAt ? new Date(rawExpiresAt).getTime() : Date.now() + 10 * 60 * 1000,
        loading: false,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [walletCheckoutTarget, handlePayOrder, t.wallet.prepareError]);

  const handleCheckPayment = useCallback(
    async (orderId: string): Promise<{ paid: boolean; state?: string }> => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/check-payment`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: apiHeaders(),
        });
        if (!res.ok) {
          return { paid: false, state: 'error' };
        }
        const data = (await res.json()) as {
          paid?: boolean;
          state?: string;
          order?: Order;
          ticket?: Ticket;
        };
        if (data.order) {
          setOrders((prev) =>
            prev.map((order) => (order.id === orderId ? data.order! : order))
          );
        }
        if (data.paid && data.ticket) {
          const newTicket = data.ticket;
          const scopeKey = currentStaff
            ? `staff:${currentStaff.id}`
            : currentCustomer
              ? `customer:${currentCustomer.id}`
              : null;
          applyTicketsUpdate(
            (prev) => [newTicket, ...prev.filter((t) => t.id !== newTicket.id)],
            { scopeKey, notify: true, forceIsStaff: Boolean(currentStaff) }
          );
          setActiveOrderChatTicketId(newTicket.id);
        }
        return { paid: Boolean(data.paid), state: data.state };
      } catch {
        return { paid: false, state: 'network_error' };
      }
    },
    [apiHeaders, applyTicketsUpdate, currentCustomer, currentStaff]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentState = params.get('payment');
    const orderId = params.get('orderId');
    if (!paymentState) return;

    window.history.replaceState({}, '', window.location.pathname);
    setActiveSection('purchases');
    setMobileMenuOpen(false);

    if (orderId && paymentState !== 'cancelled' && paymentState !== 'not_found') {
      void handleCheckPayment(orderId).then(() => {
        void refreshData();
      });
    }
  }, [handleCheckPayment, refreshData]);

  const handleOpenTicketInSupport = (ticketId: string) => {
    setPreselectedTicketId(ticketId);
    setActiveSection('support');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToReviewOrder = (orderId: string) => {
    setPreselectedReviewOrderId(orderId);
    setActiveSection('reviews');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskSupportForOrder = (orderId: string) => {
    const existingTicket = ownCustomerTickets.find((t) => t.orderId === orderId);
    if (existingTicket) {
      setPreselectedTicketId(existingTicket.id);
      setPrefilledOrderId(undefined);
    } else {
      setPrefilledOrderId(orderId);
    }
    setActiveSection('support');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateTicket = async (payload: {
    subject: string;
    category: string;
    orderId?: string;
    priority: TicketPriority;
    message: string;
    actAs?: 'customer' | 'staff';
  }): Promise<string | null> => {
    const res = await fetch('/api/tickets', {
      method: 'POST',
      credentials: 'same-origin',
      headers: apiHeaders(true),
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { ticket: Ticket };
    const scopeKey = currentStaff
      ? `staff:${currentStaff.id}`
      : currentCustomer
        ? `customer:${currentCustomer.id}`
        : null;
    applyTicketsUpdate((prev) => [data.ticket, ...prev], {
      scopeKey,
      notify: true,
      forceIsStaff: Boolean(currentStaff),
    });
    return data.ticket.id;
  };

  const handleSendReply = async (
    ticketId: string,
    text: string,
    actAs?: 'customer' | 'staff'
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}/messages`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: apiHeaders(true),
        body: JSON.stringify(actAs ? { text, actAs } : { text }),
      });
      const data = (await res.json().catch(() => ({}))) as { ticket?: Ticket; error?: string };
      if (!res.ok || !data.ticket) {
        return { ok: false, error: data.error ?? 'Failed to send reply' };
      }
      const updatedTicket = data.ticket;
      const scopeKey = currentStaff
        ? `staff:${currentStaff.id}`
        : currentCustomer
          ? `customer:${currentCustomer.id}`
          : null;
      applyTicketsUpdate(
        (prev) => prev.map((ticket) => (ticket.id === ticketId ? updatedTicket : ticket)),
        { scopeKey, notify: true, forceIsStaff: Boolean(currentStaff) }
      );
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error' };
    }
  };

  const handleMarkTicketPaid = async (
    ticketId: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}/mark-paid`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: apiHeaders(),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      ticket?: Ticket;
      order?: Order;
      error?: string;
    };
    if (!res.ok || !data.ticket) {
      return { ok: false, error: data.error ?? 'Failed to mark order paid' };
    }
    const scopeKey = currentStaff
      ? `staff:${currentStaff.id}`
      : currentCustomer
        ? `customer:${currentCustomer.id}`
        : null;
    applyTicketsUpdate(
      (prev) => prev.map((ticket) => (ticket.id === ticketId ? data.ticket! : ticket)),
      { scopeKey, notify: false, forceIsStaff: Boolean(currentStaff) }
    );
    if (data.order) {
      setOrders((prev) => prev.map((o) => (o.id === data.order!.id ? data.order! : o)));
    }
    return { ok: true };
  };

  const handleToggleTicketStatus = async (ticketId: string, status: TicketStatus) => {
    const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}/status`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: apiHeaders(true),
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = (await res.json()) as { ticket: Ticket };
      applyTicketsUpdate(
        (prev) => prev.map((ticket) => (ticket.id === ticketId ? data.ticket : ticket)),
        { notify: false }
      );
    }
  };

  const handleDeleteTicket = async (
    ticketId: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: apiHeaders(),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, error: data.error ?? 'Failed to delete ticket' };
    }
    applyTicketsUpdate(
      (prev) => prev.filter((ticket) => ticket.id !== ticketId),
      { notify: false }
    );
    if (activeOrderChatTicketId === ticketId) {
      setActiveOrderChatTicketId(null);
    }
    if (preselectedTicketId === ticketId) {
      setPreselectedTicketId(null);
    }
    return { ok: true };
  };

  const handleCustomerLogin = async (
    login: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const backupToken = getAccountBackup(login);
    const res = await fetch('/api/customer/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: apiHeaders(true),
      body: JSON.stringify({ login, password, backupToken }),
    });
    const data = (await res.json()) as {
      token?: string;
      backupToken?: string;
      customer?: CustomerUser;
      staff?: StaffUser | null;
      error?: string;
    };
    if (!res.ok || !data.customer) {
      return { ok: false, error: t.account.auth.errorInvalid };
    }
    if (data.token) {
      writeStorageItem(CUSTOMER_TOKEN_STORAGE_KEY, data.token);
    }
    writeStorageItem(CUSTOMER_PROFILE_STORAGE_KEY, JSON.stringify(data.customer));
    writeStorageItem(LAST_CUSTOMER_LOGIN_STORAGE_KEY, data.customer.login);
    saveAccountBackup(data.backupToken, data.customer.login, data.customer.email);
    setCurrentCustomer(data.customer);
    syncStaffFromCustomer(data.customer, data.staff);
    showAuthNotice('in', data.customer.login);
    void refreshData();
    return { ok: true };
  };

  const handleSendRegisterCode = async (payload: {
    email: string;
    login?: string;
  }): Promise<{ ok: boolean; cooldownSec?: number; error?: string }> => {
    try {
      const res = await fetch('/api/customer/register/send-code', {
        method: 'POST',
        credentials: 'same-origin',
        headers: apiHeaders(true),
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        cooldownSec?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        return {
          ok: false,
          error: data.error ?? `${t.account.auth.errorSendCode} (${res.status})`,
        };
      }
      return { ok: true, cooldownSec: data.cooldownSec ?? 60 };
    } catch {
      return { ok: false, error: t.account.auth.errorSendCodeNetwork };
    }
  };

  const handleCustomerRegister = async (payload: {
    nickname: string;
    login: string;
    email: string;
    password: string;
    defaultServer?: string;
    code: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch('/api/customer/register', {
      method: 'POST',
      credentials: 'same-origin',
      headers: apiHeaders(true),
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      token?: string;
      backupToken?: string;
      customer?: CustomerUser;
      staff?: StaffUser | null;
      error?: string;
    };
    if (!res.ok || !data.customer) {
      return { ok: false, error: data.error ?? t.account.auth.errorRegisterFailed };
    }
    if (data.token) {
      writeStorageItem(CUSTOMER_TOKEN_STORAGE_KEY, data.token);
    }
    writeStorageItem(CUSTOMER_PROFILE_STORAGE_KEY, JSON.stringify(data.customer));
    writeStorageItem(LAST_CUSTOMER_LOGIN_STORAGE_KEY, data.customer.login);
    saveAccountBackup(data.backupToken, data.customer.login, data.customer.email);
    setCurrentCustomer(data.customer);
    syncStaffFromCustomer(data.customer, data.staff);
    showAuthNotice('in', data.customer.login);
    void refreshData();
    return { ok: true };
  };

  const handleSendPasswordResetCode = async (
    identifier: string
  ): Promise<{ ok: boolean; cooldownSec?: number; message?: string; error?: string }> => {
    try {
      const backupToken = getAccountBackup(identifier);
      const res = await fetch('/api/customer/password-reset/send-code', {
        method: 'POST',
        credentials: 'same-origin',
        headers: apiHeaders(true),
        body: JSON.stringify({ identifier, backupToken }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        cooldownSec?: number;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        return {
          ok: false,
          error: data.error ?? `${t.account.auth.errorSendCode} (${res.status})`,
        };
      }
      return {
        ok: true,
        cooldownSec: data.cooldownSec ?? 60,
        message: data.message,
      };
    } catch {
      return { ok: false, error: t.account.auth.errorSendCodeNetwork };
    }
  };

  const handleConfirmPasswordReset = async (payload: {
    identifier: string;
    code: string;
    newPassword: string;
  }): Promise<{ ok: boolean; login?: string; error?: string }> => {
    try {
      const res = await fetch('/api/customer/password-reset/confirm', {
        method: 'POST',
        credentials: 'same-origin',
        headers: apiHeaders(true),
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        login?: string;
        email?: string;
        backupToken?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        return {
          ok: false,
          error: data.error ?? `${t.account.auth.errorResetPassword} (${res.status})`,
        };
      }
      saveAccountBackup(data.backupToken, data.login, data.email);
      return { ok: true, login: data.login };
    } catch {
      return { ok: false, error: t.account.auth.errorResetPasswordNetwork };
    }
  };

  const handleCustomerUpdateProfile = async (payload: {
    nickname?: string;
    defaultServer?: string;
    currentPassword?: string;
    newPassword?: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    if (!currentCustomer) {
      return { ok: false, error: 'Unauthorized' };
    }
    const res = await fetch('/api/customer/profile', {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: apiHeaders(true),
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      token?: string;
      backupToken?: string;
      customer?: CustomerUser;
      staff?: StaffUser | null;
      error?: string;
    };
    if (!res.ok || !data.customer) {
      return { ok: false, error: data.error ?? 'Update failed' };
    }
    if (data.token) {
      writeStorageItem(CUSTOMER_TOKEN_STORAGE_KEY, data.token);
    }
    writeStorageItem(CUSTOMER_PROFILE_STORAGE_KEY, JSON.stringify(data.customer));
    saveAccountBackup(data.backupToken, data.customer.login, data.customer.email);
    setCurrentCustomer(data.customer);
    syncStaffFromCustomer(data.customer, data.staff);
    return { ok: true };
  };

  const handleCustomerLogout = async () => {
    const prevLogin = currentCustomer?.login ?? currentStaff?.login;
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: apiHeaders(true),
        body: JSON.stringify({ scope: 'all' }),
      });
    } catch {
      // ignore
    }
    writeStorageItem(CUSTOMER_TOKEN_STORAGE_KEY, null);
    writeStorageItem(CUSTOMER_PROFILE_STORAGE_KEY, null);
    writeStorageItem(STAFF_TOKEN_STORAGE_KEY, null);
    writeStorageItem(STAFF_PROFILE_STORAGE_KEY, null);
    setCurrentCustomer(null);
    setCurrentStaff(null);
    setRoleUsers([]);
    setPromoCodes([]);
    setOrders([]);
    applyTicketsUpdate([], { scopeKey: null });
    knownOrdersScopeRef.current = null;
    knownOrderAlertIdsRef.current.clear();
    setLiveToasts([]);
    setActiveOrderChatTicketId(null);
    setPreselectedTicketId(null);
    if (prevLogin) {
      showAuthNotice('out', prevLogin);
    }
    void refreshData();
  };

  const handleAssignRole = async (payload: {
    login?: string;
    userId?: string;
    role: AssignableRole;
  }): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch('/api/roles/assign', {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: apiHeaders(true),
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      users?: RoleManagedUser[];
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, error: data.error ?? 'Failed to assign role' };
    }
    if (Array.isArray(data.users)) {
      setRoleUsers(data.users);
    } else {
      void refreshRoleUsers();
    }
    return { ok: true };
  };

  const handleCreatePromoCode = async (payload: {
    code: string;
    discountPercent: number;
    maxUses?: number | null;
    active?: boolean;
  }): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch('/api/promocodes', {
      method: 'POST',
      credentials: 'same-origin',
      headers: apiHeaders(true),
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      promoCodes?: PromoCodeItem[];
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, error: data.error ?? 'Failed to create promo code' };
    }
    if (Array.isArray(data.promoCodes)) {
      setPromoCodes(data.promoCodes);
    } else {
      void refreshPromoCodes();
    }
    return { ok: true };
  };

  const handleUpdatePromoCode = async (
    id: string,
    payload: {
      code?: string;
      discountPercent?: number;
      maxUses?: number | null;
      active?: boolean;
    }
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch(`/api/promocodes/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: apiHeaders(true),
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      promoCodes?: PromoCodeItem[];
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, error: data.error ?? 'Failed to update promo code' };
    }
    if (Array.isArray(data.promoCodes)) {
      setPromoCodes(data.promoCodes);
    } else {
      void refreshPromoCodes();
    }
    return { ok: true };
  };

  const handleDeletePromoCode = async (id: string): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch(`/api/promocodes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: apiHeaders(),
    });
    const data = (await res.json().catch(() => ({}))) as {
      promoCodes?: PromoCodeItem[];
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, error: data.error ?? 'Failed to delete promo code' };
    }
    if (Array.isArray(data.promoCodes)) {
      setPromoCodes(data.promoCodes);
    } else {
      void refreshPromoCodes();
    }
    return { ok: true };
  };

  const handleValidatePromo = async (
    code: string
  ): Promise<{ valid: boolean; code?: string; discountPercent?: number; error?: string }> => {
    try {
      const res = await fetch('/api/promocodes/validate', {
        method: 'POST',
        credentials: 'same-origin',
        headers: apiHeaders(true),
        body: JSON.stringify({ code }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        valid?: boolean;
        code?: string;
        discountPercent?: number;
        error?: string;
      };
      if (!res.ok || !data.valid) {
        return { valid: false, error: data.error };
      }
      return {
        valid: true,
        code: data.code,
        discountPercent: data.discountPercent,
      };
    } catch {
      return { valid: false };
    }
  };

  const handleAddReview = async (
    payload: Omit<Review, 'id' | 'createdAt'>
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        credentials: 'same-origin',
        headers: apiHeaders(true),
        body: JSON.stringify({
          orderId: payload.orderId,
          rating: payload.rating,
          text: payload.text,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        review?: Review;
        reviews?: Review[];
        reviewsBackupToken?: string;
        error?: string;
      };
      if (!res.ok || !data.review) {
        return { ok: false, error: data.error ?? 'Failed to submit review' };
      }
      const createdReview = data.review;
      setReviews((prev) => {
        const next = Array.isArray(data.reviews) ? data.reviews : [createdReview, ...prev];
        persistReviewsLocally(next, data.reviewsBackupToken);
        return next;
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error' };
    }
  };

  const handleAddCustomReview = async (payload: {
    author: string;
    server?: string;
    orderId?: string;
    rating: number;
    amountLabel: string;
    text: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch('/api/reviews/custom', {
      method: 'POST',
      credentials: 'same-origin',
      headers: apiHeaders(true),
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      review?: Review;
      reviews?: Review[];
      reviewsBackupToken?: string;
      error?: string;
    };
    if (!res.ok || !data.review) {
      return { ok: false, error: data.error ?? 'Failed to publish review' };
    }
    setReviews((prev) => {
      const next = Array.isArray(data.reviews) ? data.reviews : [data.review!, ...prev];
      persistReviewsLocally(next, data.reviewsBackupToken);
      return next;
    });
    return { ok: true };
  };

  const handleReplyToReview = async (
    reviewId: string,
    text: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch(`/api/reviews/${encodeURIComponent(reviewId)}/reply`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: apiHeaders(true),
      body: JSON.stringify({ text }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      review?: Review;
      reviews?: Review[];
      reviewsBackupToken?: string;
      error?: string;
    };
    if (!res.ok || !data.review) {
      return { ok: false, error: data.error ?? 'Failed to send reply' };
    }
    setReviews((prev) => {
      const next = Array.isArray(data.reviews)
        ? data.reviews
        : prev.map((r) => (r.id === reviewId ? data.review! : r));
      persistReviewsLocally(next, data.reviewsBackupToken);
      return next;
    });
    return { ok: true };
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: apiHeaders(),
    });
    if (res.ok) {
      const data = (await res.json().catch(() => ({}))) as {
        reviews?: Review[];
        reviewsBackupToken?: string;
      };
      setReviews((prev) => {
        const next = Array.isArray(data.reviews)
          ? data.reviews
          : prev.filter((r) => r.id !== id);
        persistReviewsLocally(next, data.reviewsBackupToken, true);
        return next;
      });
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: apiHeaders(),
      });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
      }
    } catch {
      // ignore
    }
  };

  const handleSpinWheel = async (): Promise<{
    ok: boolean;
    prizeIndex?: number;
    prize?: WheelPrizeConfig;
    reward?: WheelReward | null;
    state?: WheelStateResponse;
    error?: string;
  }> => {
    try {
      const res = await fetch('/api/wheel/spin', {
        method: 'POST',
        credentials: 'same-origin',
        headers: apiHeaders(),
      });
      const data = (await res.json().catch(() => ({}))) as {
        prizeIndex?: number;
        prize?: WheelPrizeConfig;
        reward?: WheelReward | null;
        state?: WheelStateResponse;
        error?: string;
      };
      if (!res.ok || typeof data.prizeIndex !== 'number' || !data.prize) {
        return { ok: false, error: data.error };
      }
      return {
        ok: true,
        prizeIndex: data.prizeIndex,
        prize: data.prize,
        reward: data.reward ?? null,
        state: data.state,
      };
    } catch {
      return { ok: false };
    }
  };

  const handleResetWheelCooldown = async () => {
    try {
      const res = await fetch('/api/wheel/reset-cooldown', {
        method: 'POST',
        credentials: 'same-origin',
        headers: apiHeaders(),
      });
      if (res.ok) {
        const data = (await res.json()) as WheelStateResponse;
        setWheelState(data);
      }
    } catch {
      // ignore
    }
  };

  const handleClearWheelWinners = async () => {
    try {
      const res = await fetch('/api/wheel/clear-winners', {
        method: 'POST',
        credentials: 'same-origin',
        headers: apiHeaders(),
      });
      if (res.ok) {
        const data = (await res.json()) as WheelStateResponse;
        setWheelState(data);
      }
    } catch {
      // ignore
    }
  };

  const navItems: {
    id: NavSection;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', icon: Home },
    { id: 'purchases', icon: ShoppingBag },
    { id: 'wheel', icon: Gift },
    { id: 'support', icon: LifeBuoy },
    { id: 'reviews', icon: Star },
    { id: 'account', icon: User },
    { id: 'about', icon: Info },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4 border-b border-[#22252C]">
        <button
          type="button"
          onClick={() => handleSelectSection('home')}
          className="flex items-center gap-3 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B4FF00] group"
        >
          <RpEmblemLogo className="w-11 h-12 object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(180,255,0,0.25)] group-hover:scale-105 transition-transform" />
          <div className="font-[var(--font-display)] text-[26px] font-bold italic uppercase tracking-wide text-[#F4F5F7] leading-none select-none">
            ROB<span className="text-[#B4FF00]">PAY</span>
            <span className="text-[#B4FF00]">.</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-[#8E939D] hover:text-[#F4F5F7]"
          aria-label={t.closeMenu}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Sidebar Navigation Buttons */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-4 py-5 space-y-2">
        <div className="px-2 pb-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#5C616B]">
          {t.navGroupLabel}
        </div>
        <ul className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-sm border transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#B4FF00]/12 border-[#B4FF00]/50 text-[#B4FF00]'
                      : 'bg-[#17191D] border-[#23262E] text-[#E4E6EB] hover:bg-[#1E2026] hover:border-[#323640]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#B4FF00]' : 'text-[#8E939D]'
                      }`}
                    />
                    <span className="font-[var(--font-display)] text-[14px] font-semibold uppercase tracking-wide whitespace-nowrap truncate">
                      {t.nav[item.id]}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Kefir Disclaimer Footer */}
      <div className="p-4 border-t border-[#22252C] text-[11px] text-[#8E939D] leading-relaxed space-y-1.5">
        <div className="font-[var(--font-display)] font-bold text-[#F4F5F7] tracking-wider">
          © 2026 RobPay
        </div>
        <div>
          {t.sidebarDisclaimer}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-tactical-dots text-[#F4F5F7]">
      <Snowfall />

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 bg-[#141519] border-r border-[#22252C] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] bg-[#141519] border-r border-[#22252C] h-full">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Strip */}
        <header className="flex items-center justify-between gap-8 px-4 sm:px-8 py-3.5 border-b border-[#22252C]/80 bg-[#111215]/90 backdrop-blur-xs sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-sm bg-[#191B1F] border border-[#262930] text-[#F4F5F7] hover:border-[#B4FF00]"
              aria-label={t.openMenu}
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#8E939D] whitespace-nowrap truncate">
              <button
                type="button"
                onClick={() => handleSelectSection('home')}
                className="hover:text-[#F4F5F7] transition-colors cursor-pointer"
              >
                RobPay
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#B4FF00] font-semibold uppercase">
                {t.nav[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectSection('account')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'account' || currentCustomer
                  ? 'bg-[#B4FF00]/12 border-[#B4FF00]/50 text-[#B4FF00]'
                  : 'bg-[#191B1F] border-[#262930] text-[#E4E6EB] hover:border-[#B4FF00] hover:text-[#B4FF00]'
              }`}
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span className="max-w-[140px] truncate">
                {currentCustomer ? currentCustomer.nickname : t.headerAccountBtn}
              </span>
            </button>

            <div ref={langDropdownRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-expanded={langMenuOpen}
                aria-haspopup="listbox"
                className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 -skew-x-12 bg-[#B4FF00] hover:bg-[#C6FF33] text-[#0D0E11] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F5F7]"
              >
                <span className="skew-x-12 inline-flex items-center gap-2 font-[var(--font-display)] font-bold italic text-[13px] tracking-wider leading-none">
                  <span>{language}</span>
                  <span
                    aria-hidden="true"
                    className={`inline-block w-0 h-0 border-x-[3.5px] border-x-transparent ${
                      langMenuOpen
                        ? 'border-b-[4.5px] border-b-[#0D0E11]'
                        : 'border-t-[4.5px] border-t-[#0D0E11]'
                    }`}
                  />
                </span>
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Language"
                  className="absolute right-0 top-[calc(100%+6px)] w-[68px] bg-[#141519] border border-[#252830] border-t-2 border-t-[#B4FF00] shadow-[0_12px_28px_rgba(0,0,0,0.65)] z-50 divide-y divide-[#22252C]"
                >
                  {LANGUAGES.map((code) => {
                    const isActive = language === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => {
                          setLanguage(code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full py-2.5 text-center font-[var(--font-display)] font-bold italic text-[14px] tracking-wider transition-colors cursor-pointer ${
                          isActive
                            ? 'text-[#B4FF00] bg-[#191B1F]'
                            : 'text-[#F4F5F7] hover:bg-[#1E2026] hover:text-[#B4FF00]'
                        }`}
                      >
                        {code}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Canvas */}
        <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1280px] w-full mx-auto">
          {walletCheckoutTarget && (
            <section className="max-w-lg mx-auto my-6 bg-[#191B1F] border border-[#252830] rounded-md p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h1 className="font-[var(--font-display)] text-xl font-bold uppercase tracking-wide text-[#F4F5F7]">
                  {walletCheckoutTarget.method === 'applepay'
                    ? t.wallet.applePayTitle
                    : t.wallet.googlePayTitle}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setWalletCheckoutTarget(null);
                    setActiveSection('purchases');
                    window.history.replaceState({}, '', window.location.pathname);
                  }}
                  className="text-xs text-[#8E939D] hover:text-[#F4F5F7] cursor-pointer"
                >
                  {t.wallet.backToOrders}
                </button>
              </div>

              {!walletCheckoutSession || walletCheckoutSession.loading ? (
                <div className="text-sm text-[#B4B9C2] py-4">{t.wallet.loadingSession}</div>
              ) : walletCheckoutSession.error ? (
                <div className="bg-red-500/10 border border-red-500/35 rounded-sm p-3 text-xs text-red-300">
                  {walletCheckoutSession.error}
                </div>
              ) : (
                <WalletPayPanel
                  walletMode={walletCheckoutSession.walletMode}
                  orderId={walletCheckoutSession.orderId}
                  paypalOrderId={walletCheckoutSession.paypalOrderId}
                  paypalCurrency={walletCheckoutSession.paypalCurrency}
                  paypalAmount={walletCheckoutSession.paypalAmount}
                  fallbackPayUrl={walletCheckoutSession.payUrl}
                  expiresAtMs={walletCheckoutSession.expiresAtMs}
                  onCheckPayment={handleCheckPayment}
                  onPaid={() => {
                    setWalletCheckoutTarget(null);
                    setActiveSection('purchases');
                    window.history.replaceState({}, '', window.location.pathname);
                  }}
                />
              )}
            </section>
          )}
          <div key={activeSection} className={walletCheckoutTarget ? 'hidden' : 'animate-fade-in'}>
            {activeSection === 'home' && (
              <div className="space-y-8">
                <section className="relative overflow-hidden rounded-sm border-2 border-[#B4FF00] bg-[#16181D]">
                  <div
                    className="absolute inset-y-0 left-0 w-1/2 pointer-events-none opacity-90"
                    style={{
                      background:
                        'linear-gradient(125deg, rgba(180, 255, 0, 0.20) 0%, rgba(180, 255, 0, 0.06) 45%, transparent 72%)',
                    }}
                  />
                  <div
                    className="hidden md:block absolute -left-16 top-0 bottom-0 w-64 bg-[#B4FF00]/15 -skew-x-18 border-r border-[#B4FF00]/40 pointer-events-none"
                  />

                  <div className="relative z-10 px-6 sm:px-10 py-10 sm:py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="max-w-2xl space-y-2.5">
                      <div className="text-xs font-semibold tracking-[0.04em] text-[#B4FF00]">
                        {t.home.kicker}
                      </div>
                      <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight uppercase text-[#F4F5F7] leading-[1.08] text-balance">
                        {t.home.headline}
                      </h1>
                      <p className="text-sm sm:text-[15px] text-[#B4B9C2] leading-relaxed max-w-xl">
                        {t.home.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSelectSection('purchases')}
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-sm tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{t.home.buyCta}</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectSection('wheel')}
                        className="inline-flex items-center gap-2 px-5 py-3.5 rounded-sm bg-[#191B1F] border border-[#B4FF00]/45 hover:border-[#B4FF00] text-[#B4FF00] hover:bg-[#B4FF00]/10 font-[var(--font-display)] font-bold text-sm tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Gift className="w-4 h-4" />
                        <span>{t.home.wheelCta}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectSection('support')}
                        className="inline-flex items-center gap-2 px-5 py-3.5 rounded-sm bg-[#191B1F] border border-[#2E323B] hover:border-[#B4FF00] text-[#F4F5F7] hover:text-[#B4FF00] font-[var(--font-display)] font-bold text-sm tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <LifeBuoy className="w-4 h-4" />
                        <span>{t.home.supportCta}</span>
                      </button>
                    </div>
                  </div>
                </section>

                {/* Why Buy Virts From Us Section */}
                <section className="space-y-5 pt-2">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#22252C] pb-4">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold tracking-widest text-[#B4FF00] uppercase font-[var(--font-mono)]">
                        RobPay Advantage
                      </div>
                      <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F4F5F7]">
                        {t.home.whyBuyTitle}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#8E939D] max-w-2xl leading-relaxed">
                        {t.home.whyBuySubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectSection('purchases')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors shrink-0 cursor-pointer self-start sm:self-auto"
                    >
                      <span>{t.home.whyBuyCta}</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {t.home.whyBuyReasons.map((item, idx) => {
                      const icons = [ShieldCheck, Zap, Coins, Clock, LifeBuoy, Sparkles];
                      const IconComp = icons[idx % icons.length];
                      return (
                        <div
                          key={item.id}
                          className="group relative bg-[#191B1F] hover:bg-[#1E2026] border border-[#252830] hover:border-[#B4FF00]/40 rounded-sm p-5 transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.25)]"
                        >
                          <div className="absolute top-0 left-0 right-0 h-[2px] bg-transparent group-hover:bg-[#B4FF00] transition-colors" />
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <div className="w-9 h-9 rounded-sm bg-[#B4FF00]/10 border border-[#B4FF00]/25 flex items-center justify-center text-[#B4FF00] group-hover:scale-105 transition-transform">
                                <IconComp className="w-4 h-4" />
                              </div>
                              {item.tag && (
                                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-xs bg-[#141519] text-[#B4FF00] border border-[#B4FF00]/20 font-[var(--font-mono)]">
                                  {item.tag}
                                </span>
                              )}
                            </div>
                            <h3 className="font-[var(--font-display)] text-base sm:text-lg font-bold uppercase tracking-wide text-[#F4F5F7] group-hover:text-[#B4FF00] transition-colors">
                              {item.title}
                            </h3>
                            <p className="text-xs sm:text-[13px] text-[#B4B9C2] leading-relaxed">
                              {item.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="space-y-3">
                  <h2 className="font-[var(--font-display)] text-xl font-bold uppercase tracking-wide text-[#F4F5F7]">
                    {t.home.stepsTitle}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {t.home.steps.map((step) => (
                      <div
                        key={step.title}
                        className="bg-[#191B1F] border border-[#252830] rounded-sm p-5 space-y-2"
                      >
                        <h3 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#B4FF00]">
                          {step.title}
                        </h3>
                        <p className="text-sm text-[#B4B9C2] leading-relaxed">{step.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeSection === 'purchases' && (
              <PurchasesView
                language={language}
                copy={t.purchases}
                wheelCopy={t.wheel}
                supportCopy={t.support}
                currentCustomer={currentCustomer}
                orders={orders}
                tickets={ownCustomerTickets}
                activeChatTicketId={activeOrderChatTicketId}
                reviewedOrderIds={reviewedOrderIds}
                defaultServer={currentCustomer?.defaultServer}
                availableWheelRewards={wheelState?.rewards ?? []}
                preselectedWheelReward={preselectedWheelReward}
                onClearPreselectedWheelReward={() => setPreselectedWheelReward(null)}
                onGoToAccount={() => handleSelectSection('account')}
                onSelectChatTicket={setActiveOrderChatTicketId}
                onSendChatReply={(id, text) => handleSendReply(id, text, 'customer')}
                onOpenTicketInSupport={handleOpenTicketInSupport}
                onCreateOrder={handleCreateOrder}
                onPayOrder={(id) => handlePayOrder(id, false)}
                onOpenWalletCheckout={(id, method) => setWalletCheckoutTarget({ orderId: id, method })}
                onCheckPayment={handleCheckPayment}
                onValidatePromo={handleValidatePromo}
                onGoToReviewOrder={handleGoToReviewOrder}
                onAskSupportForOrder={handleAskSupportForOrder}
                onDeleteOrder={handleDeleteOrder}
              />
            )}

            {activeSection === 'wheel' && (
              <FortuneWheelView
                copy={t.wheel}
                wheelState={wheelState}
                currentCustomer={currentCustomer}
                currentStaff={currentStaff}
                soundEnabled={soundEnabled}
                onToggleSound={handleToggleSound}
                onSpin={handleSpinWheel}
                onCommitWheelState={setWheelState}
                onResetCooldown={handleResetWheelCooldown}
                onClearRecentWinners={handleClearWheelWinners}
                onGoToAccount={() => handleSelectSection('account')}
                onUseRewardInShop={(reward) => {
                  setPreselectedWheelReward(reward ?? null);
                  handleSelectSection('purchases');
                }}
              />
            )}

            {activeSection === 'support' && (
              <SupportTicketsView
                copy={t.support}
                tickets={tickets}
                currentStaff={currentStaff}
                currentCustomer={currentCustomer}
                roleUsers={roleUsers}
                prefilledOrderId={prefilledOrderId}
                preselectedTicketId={preselectedTicketId}
                soundEnabled={soundEnabled}
                onToggleSound={handleToggleSound}
                onClearPrefillOrder={() => setPrefilledOrderId(undefined)}
                onClearPreselectTicket={() => setPreselectedTicketId(null)}
                onGoToAccount={() => handleSelectSection('account')}
                onCreateTicket={(payload) =>
                  handleCreateTicket({
                    ...payload,
                    actAs: currentStaff ? 'staff' : 'customer',
                  })
                }
                onSendReply={(id, text) =>
                  handleSendReply(id, text, currentStaff ? 'staff' : 'customer')
                }
                onMarkOrderPaid={handleMarkTicketPaid}
                onDeleteTicket={handleDeleteTicket}
                onToggleStatus={handleToggleTicketStatus}
                onAssignRole={handleAssignRole}
                promoCodes={promoCodes}
                onCreatePromoCode={handleCreatePromoCode}
                onUpdatePromoCode={handleUpdatePromoCode}
                onDeletePromoCode={handleDeletePromoCode}
              />
            )}

            {activeSection === 'reviews' && (
              <ReviewsView
                language={language}
                copy={t.reviews}
                starterPacksCopy={t.purchases.starterPacks}
                reviews={reviews}
                orders={orders}
                currentStaff={currentStaff}
                preselectedOrderId={preselectedReviewOrderId}
                onAddReview={handleAddReview}
                onAddCustomReview={handleAddCustomReview}
                onReplyToReview={handleReplyToReview}
                onDeleteReview={handleDeleteReview}
                onGoToPurchases={() => handleSelectSection('purchases')}
              />
            )}

            {activeSection === 'account' && (
              <AccountView
                language={language}
                copy={t.account}
                purchasesCopy={t.purchases}
                supportCopy={t.support}
                customer={currentCustomer}
                orders={orders}
                tickets={ownCustomerTickets}
                reviewedOrderIds={reviewedOrderIds}
                roleUsers={roleUsers}
                onAssignRole={handleAssignRole}
                promoCodes={promoCodes}
                onCreatePromoCode={handleCreatePromoCode}
                onUpdatePromoCode={handleUpdatePromoCode}
                onDeletePromoCode={handleDeletePromoCode}
                onLogin={handleCustomerLogin}
                onSendRegisterCode={handleSendRegisterCode}
                onRegister={handleCustomerRegister}
                onSendPasswordResetCode={handleSendPasswordResetCode}
                onConfirmPasswordReset={handleConfirmPasswordReset}
                onUpdateProfile={handleCustomerUpdateProfile}
                onLogout={handleCustomerLogout}
                onPayOrder={(id) => handlePayOrder(id, true)}
                onOpenWalletCheckout={(id, method) => setWalletCheckoutTarget({ orderId: id, method })}
                onCheckPayment={handleCheckPayment}
                onGoToPurchases={() => handleSelectSection('purchases')}
                onGoToSupport={() => handleSelectSection('support')}
                onGoToReviewOrder={handleGoToReviewOrder}
                onAskSupportForOrder={handleAskSupportForOrder}
                onDeleteOrder={handleDeleteOrder}
              />
            )}

            {activeSection === 'about' && (
              <AboutView
                copy={t.about}
                onGoToPurchases={() => handleSelectSection('purchases')}
                onGoToSupport={() => handleSelectSection('support')}
              />
            )}
          </div>
        </main>

        {/* Bottom Footer on Every Page */}
        <footer className="border-t border-[#22252C]/80 bg-[#111215]/70">
          <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-8 py-4 text-xs sm:text-sm text-[#8E939D]">
            <span>{t.footer.prefix}</span>
            <a
              href="https://discord.gg/4ZXVuXSeHe"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#B4FF00] hover:underline font-medium break-all"
            >
              https://discord.gg/4ZXVuXSeHe
            </a>
            <span>{t.footer.middle}</span>
            <button
              type="button"
              onClick={() => handleSelectSection('support')}
              className="text-[#B4FF00] hover:underline font-medium cursor-pointer"
            >
              {t.footer.supportLink}
            </button>
            <span>{t.footer.suffix}</span>
          </div>
        </footer>
      </div>

      {/* Bottom-Right Live Notifications & Auth Notice */}
      {(liveToasts.length > 0 || authNotice) && (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] sm:w-auto pointer-events-none">
          {liveToasts.map((toast) => {
            const isTicketUrgent = toast.kind !== 'order' && Boolean(toast.urgent);
            const borderClass = isTicketUrgent
              ? 'border-red-500/85 bg-[#191216]'
              : 'border-[#B4FF00]/75 bg-[#141519]';
            const accentTextClass = isTicketUrgent ? 'text-red-400' : 'text-[#B4FF00]';

            return (
              <div
                key={toast.id}
                role="status"
                aria-live="polite"
                className={`${
                  toast.leaving ? 'animate-toast-out' : 'pointer-events-auto animate-toast-in'
                } w-full sm:w-80 rounded-sm px-4 py-3 border shadow-[0_14px_34px_rgba(0,0,0,0.72)] flex items-start gap-3 ${borderClass}`}
              >
                {toast.kind === 'order' ? (
                  <ShoppingBag className="w-4 h-4 text-[#B4FF00] shrink-0 mt-0.5" />
                ) : toast.kind === 'message' ? (
                  <MessageSquare className={`w-4 h-4 shrink-0 mt-0.5 ${accentTextClass}`} />
                ) : isTicketUrgent ? (
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                ) : (
                  <LifeBuoy className="w-4 h-4 text-[#B4FF00] shrink-0 mt-0.5" />
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (toast.ticketId) {
                      handleOpenTicketInSupport(toast.ticketId);
                    } else if (toast.kind === 'order') {
                      handleSelectSection('purchases');
                    }
                    dismissLiveToast(toast.id);
                  }}
                  className="flex-1 min-w-0 text-left space-y-0.5 cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-medium text-[#F4F5F7] leading-snug">
                    {toast.kind === 'ticket' ? (
                      <>
                        <span>{t.notifications.ticketOpenedPrefix}</span>
                        <strong className={`font-[var(--font-mono)] ${accentTextClass}`}>
                          {toast.refId}
                        </strong>
                        <span>{t.notifications.ticketOpenedSuffix}</span>
                      </>
                    ) : toast.kind === 'order' ? (
                      <>
                        <span>{t.notifications.newOrderPrefix}</span>
                        <strong className="font-[var(--font-mono)] text-[#B4FF00]">
                          {toast.refId}
                        </strong>
                      </>
                    ) : (
                      <>
                        <span>{t.notifications.newMessagePrefix}</span>
                        <strong className={`font-[var(--font-mono)] ${accentTextClass}`}>
                          {toast.refId}
                        </strong>
                      </>
                    )}
                    {isTicketUrgent && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-red-400">
                        · {t.notifications.urgentTag}
                      </span>
                    )}
                  </div>
                  {toast.subtitle && (
                    <div className="text-[11px] text-[#8E939D] truncate">{toast.subtitle}</div>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => dismissLiveToast(toast.id)}
                  className="text-[#8E939D] hover:text-[#F4F5F7] p-0.5 shrink-0 cursor-pointer"
                  aria-label={t.closeMenu}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}

          {authNotice && (
            <div
              key={authNotice.id}
              role="status"
              aria-live="polite"
              className={`${
                authNotice.leaving ? 'animate-toast-out' : 'pointer-events-auto animate-toast-in'
              } w-full sm:w-auto bg-[#141519] rounded-sm px-4 py-3 border shadow-[0_12px_32px_rgba(0,0,0,0.65)] flex items-center gap-3 ${
                authNotice.type === 'in' ? 'border-[#B4FF00]/65' : 'border-[#323640]'
              }`}
            >
              {authNotice.type === 'in' ? (
                <CheckCircle2 className="w-4 h-4 text-[#B4FF00] shrink-0" />
              ) : (
                <LogOut className="w-4 h-4 text-[#8E939D] shrink-0" />
              )}
              <div className="text-xs sm:text-sm text-[#F4F5F7] leading-snug">
                <span>
                  {authNotice.type === 'in'
                    ? t.authNotice.signedInPrefix
                    : t.authNotice.signedOutPrefix}
                  :{' '}
                </span>
                <strong
                  className={`font-[var(--font-mono)] ${
                    authNotice.type === 'in' ? 'text-[#B4FF00]' : 'text-[#F4F5F7]'
                  }`}
                >
                  {authNotice.login}
                </strong>
              </div>
              <button
                type="button"
                onClick={dismissAuthNotice}
                className="text-[#8E939D] hover:text-[#F4F5F7] p-0.5 shrink-0 cursor-pointer"
                aria-label={t.closeMenu}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
