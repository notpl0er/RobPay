import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import nodemailer from 'nodemailer';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type StaffRole = 'owner' | 'admin' | 'staff';
type OrderStatus = 'completed' | 'processing' | 'expired';
type TicketStatus = 'open' | 'in_progress' | 'closed';
type TicketPriority = 'normal' | 'urgent';

interface StaffRecord {
  id: string;
  login: string;
  nickname: string;
  role: StaffRole;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

interface AuthUser {
  id: string;
  login: string;
  nickname: string;
  role: StaffRole;
}

interface CustomerRecord {
  id: string;
  login: string;
  nickname: string;
  email?: string;
  emailVerified?: boolean;
  tokenVersion?: number;
  role?: StaffRole;
  defaultServer?: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

interface CustomerUser {
  id: string;
  login: string;
  nickname: string;
  email?: string;
  emailVerified?: boolean;
  role?: StaffRole;
  defaultServer?: string;
  createdAt: string;
}

interface OrderRecord {
  id: string;
  clientId: string;
  customerId?: string;
  server: string;
  amount: number;
  priceRub: number;
  orderType?: 'virts' | 'starter_pack';
  starterPackTier?: 1 | 2 | 3;
  starterPackName?: string;
  bonusVirts?: number;
  wheelRewardId?: string;
  paymentMethod: string;
  status: OrderStatus;
  hasReviewed?: boolean;
  paymentInvoiceId?: string;
  paymentUrl?: string;
  paymentGateway?: 'cactuspay' | 'paypal';
  currency?: string;
  convertedPrice?: number;
  promoCode?: string;
  expiresAt?: string;
  createdAt: string;
}

const STARTER_PACK_CATALOG: Record<
  1 | 2 | 3,
  { tier: 1 | 2 | 3; name: string; priceRub: number; virtsAmount: number }
> = {
  1: { tier: 1, name: 'Стартер пак · Тир 1', priceRub: 800, virtsAmount: 500000 },
  2: { tier: 2, name: 'Стартер пак · Тир 2', priceRub: 2850, virtsAmount: 1000000 },
  3: { tier: 3, name: 'Стартер пак · Тир 3', priceRub: 11200, virtsAmount: 5000000 },
};

interface TicketMessageRecord {
  id: string;
  sender: 'user' | 'support';
  authorName: string;
  authorRole?: StaffRole;
  text: string;
  createdAt: string;
}

interface TicketRecord {
  id: string;
  clientId: string;
  customerId?: string;
  customerNickname?: string;
  orderPaid?: boolean;
  subject: string;
  category: string;
  orderId?: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessageRecord[];
}

interface ReviewReplyRecord {
  authorName: string;
  authorRole: StaffRole;
  text: string;
  createdAt: string;
}

interface ReviewRecord {
  id: string;
  orderId: string;
  author: string;
  rating: number;
  amountLabel: string;
  text: string;
  createdAt: string;
  reply?: ReviewReplyRecord;
}

interface SessionRecord {
  tokenHash: string;
  kind: 'staff' | 'customer';
  userId: string;
  createdAt: string;
}

interface PromoCodeRecord {
  id: string;
  code: string;
  discountPercent: number;
  active: boolean;
  maxUses?: number | null;
  usedCount: number;
  ownerCustomerId?: string;
  wheelRewardId?: string;
  createdAt: string;
}

type WheelPrizeKind = 'discount' | 'virts_bonus' | 'extra_spin';
type WheelPrizeRarity = 'common' | 'rare' | 'epic' | 'legendary';

interface WheelPrizeDefinition {
  id: string;
  kind: WheelPrizeKind;
  shortLabel: string;
  title: string;
  subtitle: string;
  discountPercent?: number;
  bonusVirts?: number;
  extraSpins?: number;
  rarity: WheelPrizeRarity;
  weight: number;
}

interface WheelRewardRecord {
  id: string;
  customerId: string;
  prizeId: string;
  kind: WheelPrizeKind;
  title: string;
  shortLabel: string;
  promoCode?: string;
  discountPercent?: number;
  bonusVirts?: number;
  status: 'available' | 'used';
  usedOrderId?: string;
  createdAt: string;
}

interface WheelUserStateRecord {
  customerId: string;
  lastFreeSpinAt?: number;
  bonusSpins: number;
  creditedOrderIds: string[];
}

interface WheelRecentWinnerRecord {
  id: string;
  nickname: string;
  prizeTitle: string;
  shortLabel: string;
  rarity: WheelPrizeRarity;
  createdAt: string;
}

interface VerificationCodeRecord {
  id: string;
  purpose: 'register' | 'reset';
  email: string;
  customerId?: string;
  codeSalt: string;
  codeHash: string;
  attempts: number;
  expiresAt: number;
  lastSentAt: number;
}

interface StoreData {
  staff: StaffRecord[];
  customers: CustomerRecord[];
  orders: OrderRecord[];
  tickets: TicketRecord[];
  reviews: ReviewRecord[];
  sessions: SessionRecord[];
  promoCodes: PromoCodeRecord[];
  verificationCodes: VerificationCodeRecord[];
  wheelRewards: WheelRewardRecord[];
  wheelStates: WheelUserStateRecord[];
  wheelRecentWinners: WheelRecentWinnerRecord[];
}

interface AuthenticatedRequest extends Request {
  user?: AuthUser;
  customer?: CustomerUser;
}

const PORT = Number(process.env.PORT) || 3000;
const SUPER_OWNER_LOGIN = 'yes1rrr';
const STAFF_COOKIE_NAME = 'robpay_staff_session';
const CUSTOMER_COOKIE_NAME = 'robpay_customer_session';
const PERSISTENT_MAX_AGE_SEC = 60 * 60 * 24 * 365 * 10; // 10 years — persists until explicit logout
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const SESSION_KEY_PATH = path.resolve(DATA_DIR, 'session.key');

function loadOrCreateSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(SESSION_KEY_PATH)) {
      const existing = fs.readFileSync(SESSION_KEY_PATH, 'utf8').trim();
      if (existing.length >= 32) {
        return existing;
      }
    }
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(SESSION_KEY_PATH, generated, 'utf8');
    return generated;
  } catch {
    return crypto.randomBytes(32).toString('hex');
  }
}

const SESSION_SECRET = loadOrCreateSessionSecret();

function getBackupCipherKey(): Buffer {
  const seed =
    process.env.SESSION_SECRET ||
    process.env.SMTP_PASS ||
    process.env.CACTUSPAY_TOKEN ||
    SESSION_SECRET;
  return crypto.createHash('sha256').update(`robpay-backup:${seed}`).digest();
}

function sealAccountBackup(record: CustomerRecord): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getBackupCipherKey(), iv);
  const payload = JSON.stringify({
    v: 1,
    id: record.id,
    login: record.login,
    nickname: record.nickname,
    email: record.email,
    emailVerified: record.emailVerified,
    tokenVersion: record.tokenVersion ?? 1,
    role: record.role,
    defaultServer: record.defaultServer,
    salt: record.salt,
    passwordHash: record.passwordHash,
    createdAt: record.createdAt,
  });
  const encrypted = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

function unsealAccountBackup(token: string): CustomerRecord | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [ivB64, tagB64, dataB64] = parts;
    if (!ivB64 || !tagB64 || !dataB64) return null;
    const iv = Buffer.from(ivB64, 'base64url');
    const tag = Buffer.from(tagB64, 'base64url');
    const data = Buffer.from(dataB64, 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', getBackupCipherKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
    const parsed = JSON.parse(decrypted) as Partial<CustomerRecord> & { v?: number };
    if (
      parsed.v !== 1 ||
      typeof parsed.id !== 'string' ||
      typeof parsed.login !== 'string' ||
      typeof parsed.nickname !== 'string' ||
      typeof parsed.salt !== 'string' ||
      typeof parsed.passwordHash !== 'string' ||
      typeof parsed.createdAt !== 'string'
    ) {
      return null;
    }
    return {
      id: parsed.id,
      login: parsed.login,
      nickname: parsed.nickname,
      ...(typeof parsed.email === 'string' ? { email: parsed.email } : {}),
      ...(typeof parsed.emailVerified === 'boolean' ? { emailVerified: parsed.emailVerified } : {}),
      tokenVersion: typeof parsed.tokenVersion === 'number' ? parsed.tokenVersion : 1,
      ...(parsed.role ? { role: parsed.role } : {}),
      ...(typeof parsed.defaultServer === 'string' ? { defaultServer: parsed.defaultServer } : {}),
      salt: parsed.salt,
      passwordHash: parsed.passwordHash,
      createdAt: parsed.createdAt,
    };
  } catch {
    return null;
  }
}

function sanitizeReviewRecord(raw: unknown): ReviewRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Partial<ReviewRecord>;
  if (
    typeof item.id !== 'string' ||
    item.id.trim().length === 0 ||
    item.id.length > 64 ||
    typeof item.orderId !== 'string' ||
    item.orderId.trim().length === 0 ||
    item.orderId.length > 48 ||
    typeof item.author !== 'string' ||
    item.author.trim().length === 0 ||
    item.author.length > 96 ||
    typeof item.rating !== 'number' ||
    !Number.isFinite(item.rating) ||
    typeof item.amountLabel !== 'string' ||
    item.amountLabel.trim().length === 0 ||
    item.amountLabel.length > 64 ||
    typeof item.text !== 'string' ||
    item.text.trim().length === 0 ||
    item.text.length > 1000 ||
    typeof item.createdAt !== 'string' ||
    item.createdAt.trim().length === 0 ||
    item.createdAt.length > 48
  ) {
    return null;
  }

  let reply: ReviewRecord['reply'] | undefined;
  if (item.reply && typeof item.reply === 'object') {
    const r = item.reply;
    if (
      typeof r.authorName === 'string' &&
      r.authorName.trim().length > 0 &&
      (r.authorRole === 'owner' || r.authorRole === 'admin') &&
      typeof r.text === 'string' &&
      r.text.trim().length > 0 &&
      typeof r.createdAt === 'string'
    ) {
      reply = {
        authorName: r.authorName.trim().slice(0, 48),
        authorRole: r.authorRole,
        text: r.text.trim().slice(0, 800),
        createdAt: r.createdAt.slice(0, 48),
      };
    }
  }

  return {
    id: item.id.trim(),
    orderId: item.orderId.trim(),
    author: item.author.trim(),
    rating: Math.max(1, Math.min(5, Math.round(item.rating))),
    amountLabel: item.amountLabel.trim(),
    text: item.text.trim(),
    createdAt: item.createdAt.trim(),
    ...(reply ? { reply } : {}),
  };
}

function sealReviewsBackup(reviews: ReviewRecord[]): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getBackupCipherKey(), iv);
  const payload = JSON.stringify({
    v: 1,
    reviews: reviews.slice(0, 200),
  });
  const encrypted = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

function unsealReviewsBackup(token: string): ReviewRecord[] | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [ivB64, tagB64, dataB64] = parts;
    if (!ivB64 || !tagB64 || !dataB64) return null;
    const iv = Buffer.from(ivB64, 'base64url');
    const tag = Buffer.from(tagB64, 'base64url');
    const data = Buffer.from(dataB64, 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', getBackupCipherKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
    const parsed = JSON.parse(decrypted) as { v?: number; reviews?: unknown };
    if (parsed.v !== 1 || !Array.isArray(parsed.reviews)) {
      return null;
    }
    const clean = parsed.reviews
      .map(sanitizeReviewRecord)
      .filter((item): item is ReviewRecord => item !== null)
      .slice(0, 200);
    return clean;
  } catch {
    return null;
  }
}

function defaultPromoCodes(): PromoCodeRecord[] {
  const now = formatDateTime();
  return [
    {
      id: 'prm-robpay10',
      code: 'ROBPAY10',
      discountPercent: 10,
      active: true,
      maxUses: null,
      usedCount: 0,
      createdAt: now,
    },
    {
      id: 'prm-winter5',
      code: 'WINTER5',
      discountPercent: 5,
      active: true,
      maxUses: null,
      usedCount: 0,
      createdAt: now,
    },
  ];
}

const WHEEL_COOLDOWN_MS = 24 * 60 * 60 * 1000;

const WHEEL_PRIZES: WheelPrizeDefinition[] = [
  {
    id: 'disc-5',
    kind: 'discount',
    shortLabel: '-5%',
    title: 'Скидка 5%',
    subtitle: 'Персональный купон на заказ',
    discountPercent: 5,
    rarity: 'common',
    weight: 240,
  },
  {
    id: 'bonus-100k',
    kind: 'virts_bonus',
    shortLabel: '+100K',
    title: '+100 000 виртов',
    subtitle: '+100к виртов к заказу от 500к',
    bonusVirts: 100000,
    rarity: 'common',
    weight: 80,
  },
  {
    id: 'disc-10',
    kind: 'discount',
    shortLabel: '-10%',
    title: 'Скидка 10%',
    subtitle: 'Персональный купон на заказ',
    discountPercent: 10,
    rarity: 'common',
    weight: 180,
  },
  {
    id: 'extra-spin',
    kind: 'extra_spin',
    shortLabel: '+1 СПИН',
    title: 'Бонусный прокрут',
    subtitle: 'Моментальный дополнительный спин',
    extraSpins: 1,
    rarity: 'rare',
    weight: 140,
  },
  {
    id: 'bonus-250k',
    kind: 'virts_bonus',
    shortLabel: '+250K',
    title: '+250 000 виртов',
    subtitle: '+250к виртов к заказу от 1кк',
    bonusVirts: 250000,
    rarity: 'rare',
    weight: 10,
  },
  {
    id: 'disc-15',
    kind: 'discount',
    shortLabel: '-15%',
    title: 'Скидка 15%',
    subtitle: 'Выгодный новогодний купон',
    discountPercent: 15,
    rarity: 'rare',
    weight: 100,
  },
  {
    id: 'bonus-500k',
    kind: 'virts_bonus',
    shortLabel: '+500K',
    title: '+500 000 виртов',
    subtitle: '+500к виртов к заказу от 1.5кк',
    bonusVirts: 500000,
    rarity: 'epic',
    weight: 3,
  },
  {
    id: 'disc-20',
    kind: 'discount',
    shortLabel: '-20%',
    title: 'Скидка 20%',
    subtitle: 'Праздничная скидка на заказ',
    discountPercent: 20,
    rarity: 'epic',
    weight: 50,
  },
  {
    id: 'bonus-1m',
    kind: 'virts_bonus',
    shortLabel: '+1M',
    title: 'Джекпот +1 000 000',
    subtitle: '+1млн виртов к заказу от 2кк',
    bonusVirts: 1000000,
    rarity: 'legendary',
    weight: 1,
  },
  {
    id: 'disc-25',
    kind: 'discount',
    shortLabel: '-25%',
    title: 'VIP Скидка 25%',
    subtitle: 'Максимальный новогодний купон',
    discountPercent: 25,
    rarity: 'legendary',
    weight: 15,
  },
];

function serializeWheelPrizes() {
  return WHEEL_PRIZES.map(({ weight: _w, ...rest }) => rest);
}

function getOrCreateWheelUserState(store: StoreData, customerId: string): WheelUserStateRecord {
  let state = store.wheelStates.find((s) => s.customerId === customerId);
  if (!state) {
    state = {
      customerId,
      bonusSpins: 0,
      creditedOrderIds: [],
    };
    store.wheelStates.push(state);
  }
  return state;
}

function grantWheelBonusSpinForOrder(store: StoreData, order: OrderRecord): void {
  if (!order.customerId) return;
  const state = getOrCreateWheelUserState(store, order.customerId);
  if (!state.creditedOrderIds.includes(order.id)) {
    state.creditedOrderIds.push(order.id);
    state.bonusSpins = Math.min(20, (state.bonusSpins || 0) + 1);
  }
}

function buildWheelResponseForViewer(store: StoreData, customerId?: string) {
  const now = Date.now();
  const state = customerId ? store.wheelStates.find((s) => s.customerId === customerId) : undefined;
  const bonusSpins = state ? Math.max(0, state.bonusSpins || 0) : 0;
  const lastFree = state?.lastFreeSpinAt;
  const freeReady = !lastFree || now - lastFree >= WHEEL_COOLDOWN_MS;
  const nextFreeSpinAt = freeReady ? null : lastFree + WHEEL_COOLDOWN_MS;
  const canSpin = Boolean(customerId) && (bonusSpins > 0 || freeReady);

  const rewards = customerId
    ? store.wheelRewards
        .filter((r) => r.customerId === customerId)
        .map(({ customerId: _cid, ...rest }) => rest)
    : [];

  return {
    prizes: serializeWheelPrizes(),
    canSpin,
    bonusSpins,
    nextFreeSpinAt,
    rewards,
    recentWinners: store.wheelRecentWinners.slice(0, 12),
  };
}

function ensureStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const empty: StoreData = {
      staff: [],
      customers: [],
      orders: [],
      tickets: [],
      reviews: [],
      sessions: [],
      promoCodes: defaultPromoCodes(),
      verificationCodes: [],
      wheelRewards: [],
      wheelStates: [],
      wheelRecentWinners: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(empty, null, 2), 'utf8');
    return empty;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const now = Date.now();
    return {
      staff: Array.isArray(parsed.staff) ? parsed.staff : [],
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      promoCodes: Array.isArray(parsed.promoCodes) ? parsed.promoCodes : defaultPromoCodes(),
      verificationCodes: Array.isArray(parsed.verificationCodes)
        ? parsed.verificationCodes.filter((c) => typeof c.expiresAt === 'number' && c.expiresAt > now)
        : [],
      wheelRewards: Array.isArray(parsed.wheelRewards) ? parsed.wheelRewards : [],
      wheelStates: Array.isArray(parsed.wheelStates) ? parsed.wheelStates : [],
      wheelRecentWinners: Array.isArray(parsed.wheelRecentWinners) ? parsed.wheelRecentWinners : [],
    };
  } catch {
    return {
      staff: [],
      customers: [],
      orders: [],
      tickets: [],
      reviews: [],
      sessions: [],
      promoCodes: defaultPromoCodes(),
      verificationCodes: [],
      wheelRewards: [],
      wheelStates: [],
      wheelRecentWinners: [],
    };
  }
}

function saveStore(store: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = path.resolve(DATA_DIR, `store.${process.pid}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function signToken(user: AuthUser): string {
  const payload = {
    kind: 'staff' as const,
    sub: user.id,
    login: user.login,
    nickname: user.nickname,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 365,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function signCustomerToken(customer: CustomerUser, tokenVersion = 1): string {
  const payload = {
    kind: 'customer' as const,
    sub: customer.id,
    login: customer.login,
    tv: tokenVersion,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 365,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function decodeSignedPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as Record<string, unknown>;
    if (typeof payload.exp !== 'number' || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function verifyToken(token: string): AuthUser | null {
  const payload = decodeSignedPayload(token);
  if (!payload) return null;
  if (payload.kind !== undefined && payload.kind !== 'staff') return null;

  if (
    typeof payload.sub !== 'string' ||
    typeof payload.login !== 'string' ||
    typeof payload.nickname !== 'string' ||
    (payload.role !== 'owner' && payload.role !== 'admin' && payload.role !== 'staff')
  ) {
    return null;
  }

  return {
    id: payload.sub,
    login: payload.login,
    nickname: payload.nickname,
    role: payload.role,
  };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function extractHeaderToken(req: Request, headerName: string): string | null {
  const raw = req.headers[headerName];
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return trimmed || null;
}

function parseCookies(req: Request): Record<string, string> {
  const raw = req.headers.cookie;
  if (!raw || typeof raw !== 'string') return {};
  const result: Record<string, string> = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function isHttpsRequest(req: Request): boolean {
  const fwdProto = req.headers['x-forwarded-proto'];
  const protoHeader = Array.isArray(fwdProto) ? fwdProto[0] : fwdProto;
  if (typeof protoHeader === 'string' && protoHeader.split(',')[0].trim() === 'https') {
    return true;
  }
  if (req.secure) return true;
  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.startsWith('https://')) {
    return true;
  }
  return false;
}

function formatSessionCookieHeader(
  req: Request,
  cookieName: string,
  value: string,
  maxAge: number
): string {
  const base = `${cookieName}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; HttpOnly`;
  if (isHttpsRequest(req)) {
    return `${base}; Secure; SameSite=None; Partitioned`;
  }
  return `${base}; SameSite=Lax`;
}

function getCookieName(kind: 'staff' | 'customer'): string {
  return kind === 'staff' ? STAFF_COOKIE_NAME : CUSTOMER_COOKIE_NAME;
}

function createPersistentSession(
  req: Request,
  res: Response,
  kind: 'staff' | 'customer',
  userId: string
): void {
  const cookieName = getCookieName(kind);
  const store = ensureStore();
  const cookies = parseCookies(req);
  const prevRaw = cookies[cookieName];
  if (prevRaw) {
    const prevHash = hashSessionToken(prevRaw);
    store.sessions = store.sessions.filter((s) => s.tokenHash !== prevHash);
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  store.sessions.push({
    tokenHash,
    kind,
    userId,
    createdAt: new Date().toISOString(),
  });
  saveStore(store);

  res.append(
    'Set-Cookie',
    formatSessionCookieHeader(req, cookieName, rawToken, PERSISTENT_MAX_AGE_SEC)
  );
}

function revokeCookieSession(
  req: Request,
  res: Response,
  scope: 'staff' | 'customer' | 'all' = 'all'
): void {
  const cookies = parseCookies(req);
  const kindsToRevoke: ('staff' | 'customer')[] =
    scope === 'staff' ? ['staff'] : scope === 'customer' ? ['customer'] : ['staff', 'customer'];

  const store = ensureStore();
  let modified = false;

  for (const kind of kindsToRevoke) {
    const cookieName = getCookieName(kind);
    const rawToken = cookies[cookieName];
    if (rawToken) {
      const tokenHash = hashSessionToken(rawToken);
      const before = store.sessions.length;
      store.sessions = store.sessions.filter((s) => s.tokenHash !== tokenHash);
      if (store.sessions.length !== before) {
        modified = true;
      }
    }
    res.append('Set-Cookie', formatSessionCookieHeader(req, cookieName, '', 0));
  }

  if (modified) {
    saveStore(store);
  }
}

function getCookieSessionRecord(
  req: Request,
  kind: 'staff' | 'customer'
): SessionRecord | null {
  const cookies = parseCookies(req);
  const rawToken = cookies[getCookieName(kind)];
  if (!rawToken || rawToken.length < 16) return null;
  const tokenHash = hashSessionToken(rawToken);
  const store = ensureStore();
  return store.sessions.find((s) => s.tokenHash === tokenHash && s.kind === kind) ?? null;
}

function resolveCustomerRole(record: CustomerRecord): StaffRole | undefined {
  if (record.login.toLowerCase() === SUPER_OWNER_LOGIN) {
    return 'owner';
  }
  return record.role;
}

function customerToAuthUser(record: CustomerRecord): AuthUser | null {
  const role = resolveCustomerRole(record);
  if (!role) return null;
  return {
    id: record.id,
    login: record.login,
    nickname: record.nickname,
    role,
  };
}

function toRoleManagedUser(record: CustomerRecord) {
  const role = resolveCustomerRole(record);
  return {
    id: record.id,
    login: record.login,
    nickname: record.nickname,
    ...(role ? { role } : {}),
    createdAt: record.createdAt,
  };
}

function getSortedRoleUsers(store: StoreData) {
  const rank = (role?: StaffRole) => {
    if (role === 'owner') return 0;
    if (role === 'admin') return 1;
    if (role === 'staff') return 2;
    return 3;
  };
  return store.customers
    .map(toRoleManagedUser)
    .sort((a, b) => {
      const diff = rank(a.role) - rank(b.role);
      if (diff !== 0) return diff;
      return a.login.localeCompare(b.login);
    });
}

function getBearerUser(req: Request): AuthUser | null {
  const customer = getBearerCustomer(req);
  if (customer && customer.role) {
    return {
      id: customer.id,
      login: customer.login,
      nickname: customer.nickname,
      role: customer.role,
    };
  }

  const token = extractHeaderToken(req, 'x-staff-token') || extractBearerToken(req);
  if (token) {
    const parsed = verifyToken(token);
    if (parsed) {
      if (parsed.id === 'env-owner') {
        return isEnvOwnerConfigured() ? parsed : null;
      }

      const store = ensureStore();
      const record = store.staff.find((s) => s.id === parsed.id);
      if (record) {
        return {
          id: record.id,
          login: record.login,
          nickname: record.nickname,
          role: record.role,
        };
      }
    }
  }

  const session = getCookieSessionRecord(req, 'staff');
  if (!session) return null;

  if (session.userId === 'env-owner') {
    if (!isEnvOwnerConfigured()) return null;
    return {
      id: 'env-owner',
      login: (process.env.OWNER_LOGIN || 'owner').trim(),
      nickname: (process.env.OWNER_NICKNAME || 'Owner').trim(),
      role: 'owner',
    };
  }

  const store = ensureStore();
  const record = store.staff.find((s) => s.id === session.userId);
  if (!record) return null;
  return {
    id: record.id,
    login: record.login,
    nickname: record.nickname,
    role: record.role,
  };
}

function sanitizeCustomer(record: CustomerRecord): CustomerUser {
  const role = resolveCustomerRole(record);
  return {
    id: record.id,
    login: record.login,
    nickname: record.nickname,
    ...(record.email ? { email: record.email } : {}),
    ...(record.emailVerified !== undefined ? { emailVerified: record.emailVerified } : {}),
    ...(role ? { role } : {}),
    defaultServer: record.defaultServer,
    createdAt: record.createdAt,
  };
}

function getBearerCustomer(req: Request): CustomerUser | null {
  const token = extractHeaderToken(req, 'x-customer-token') || extractBearerToken(req);
  if (token) {
    const payload = decodeSignedPayload(token);
    if (payload && payload.kind === 'customer' && typeof payload.sub === 'string') {
      const store = ensureStore();
      const record = store.customers.find((c) => c.id === payload.sub);
      if (record) {
        const currentTv = record.tokenVersion ?? 1;
        const tokenTv = typeof payload.tv === 'number' ? payload.tv : 1;
        if (tokenTv === currentTv) {
          return sanitizeCustomer(record);
        }
      }
    }
  }

  const session = getCookieSessionRecord(req, 'customer');
  if (!session) return null;
  const store = ensureStore();
  const record = store.customers.find((c) => c.id === session.userId);
  if (!record) return null;
  return sanitizeCustomer(record);
}

function hasStaffRole(user?: AuthUser | null): user is AuthUser {
  return Boolean(
    user && (user.role === 'staff' || user.role === 'admin' || user.role === 'owner')
  );
}

function attachOptionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const customer = getBearerCustomer(req);
  if (customer) {
    req.customer = customer;
    if (customer.role) {
      req.user = {
        id: customer.id,
        login: customer.login,
        nickname: customer.nickname,
        role: customer.role,
      };
    }
  }
  if (!req.user) {
    const user = getBearerUser(req);
    if (user) {
      req.user = user;
    }
  }
  next();
}

function verifyCookieCsrf(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  // Token-authenticated requests aren't vulnerable to browser cookie CSRF
  if (
    extractBearerToken(req) ||
    extractHeaderToken(req, 'x-customer-token') ||
    extractHeaderToken(req, 'x-staff-token')
  ) {
    next();
    return;
  }

  if (req.originalUrl?.includes('/api/payments/cactuspay/callback')) {
    next();
    return;
  }

  const cookies = parseCookies(req);
  if (!cookies[STAFF_COOKIE_NAME] && !cookies[CUSTOMER_COOKIE_NAME]) {
    next();
    return;
  }

  if (req.headers['x-requested-with'] === 'RobPayApp') {
    next();
    return;
  }

  const origin = req.headers.origin;
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;
  const expectedHost = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  if (typeof origin === 'string' && typeof expectedHost === 'string') {
    try {
      const originHost = new URL(origin).host;
      if (originHost === expectedHost.split(',')[0].trim()) {
        next();
        return;
      }
    } catch {
      // fall through to 403
    }
  }

  res.status(403).json({ error: 'CSRF validation failed' });
}

function requireStaffAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const user = getBearerUser(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  req.user = user;
  next();
}

function requireCustomerAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const customer = getBearerCustomer(req);
  if (!customer) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  req.customer = customer;
  next();
}

function getValidClientId(req: Request): string | null {
  const raw = req.headers['x-client-id'];
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(trimmed)) return null;
  return trimmed;
}

function formatNowShort(): string {
  return new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function formatDateTime(): string {
  return new Date().toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isEnvOwnerConfigured(): boolean {
  return Boolean(process.env.OWNER_PASSCODE && process.env.OWNER_PASSCODE.trim().length > 0);
}

function sanitizeStaff(record: StaffRecord) {
  return {
    id: record.id,
    login: record.login,
    nickname: record.nickname,
    role: record.role,
    createdAt: record.createdAt,
  };
}

const CACTUSPAY_API_BASE = 'https://lk.cactuspay.pro/api/';

function getCactusPayToken(): string {
  return (process.env.CACTUSPAY_TOKEN || '').trim();
}

function isCactusPayConfigured(): boolean {
  return Boolean(getCactusPayToken());
}

function getCactusPayOrderRef(orderId: string): string {
  return orderId.replace(/^#/, '');
}

function extractClientIp(req: Request): string | undefined {
  const fwd = req.headers['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : typeof fwd === 'string' ? fwd.split(',')[0] : req.ip;
  if (!raw) return undefined;
  const cleaned = raw.trim().replace(/^::ffff:/, '');
  if (!cleaned || cleaned === '::1' || cleaned === '127.0.0.1') return undefined;
  return cleaned.slice(0, 45);
}

async function createCactusPayPayment(
  order: OrderRecord,
  userIp?: string
): Promise<{
  ok: boolean;
  payUrl?: string;
  invoiceId?: string;
  error?: string;
}> {
  const token = getCactusPayToken();
  const orderRef = getCactusPayOrderRef(order.id);
  const res = await fetch(`${CACTUSPAY_API_BASE}?method=create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      token,
      amount: order.priceRub,
      order_id: orderRef,
      description:
        order.orderType === 'starter_pack' && order.starterPackName
          ? `Заказ ${order.id} · ${order.starterPackName} (${order.server})`
          : `Заказ ${order.id} (${order.server})`,
      ...(userIp ? { user_ip: userIp } : {}),
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    status?: string;
    error?: string;
    message?: string;
    url?: string;
    pay_url?: string;
    id?: string | number;
    response?: {
      url?: string;
      pay_url?: string;
      id?: string | number;
      status?: string;
    };
  };

  const payUrl = data.response?.url ?? data.response?.pay_url ?? data.url ?? data.pay_url;
  const rawId = data.response?.id ?? data.id;
  if (res.ok && typeof payUrl === 'string' && payUrl.startsWith('http')) {
    return {
      ok: true,
      payUrl,
      invoiceId: rawId !== undefined ? String(rawId) : orderRef,
    };
  }

  return {
    ok: false,
    error:
      data.error ||
      data.message ||
      'Не удалось создать платёжную ссылку CactusPay. Попробуйте чуть позже.',
  };
}

async function checkCactusPayStatus(order: OrderRecord): Promise<{
  paid: boolean;
  state: string;
  amount?: number;
}> {
  const token = getCactusPayToken();
  if (!token) {
    return { paid: false, state: 'not_configured' };
  }
  const orderRef = getCactusPayOrderRef(order.id);
  const res = await fetch(`${CACTUSPAY_API_BASE}?method=get`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      token,
      order_id: orderRef,
    }),
  });

  if (!res.ok) {
    return { paid: false, state: 'api_error' };
  }

  const data = (await res.json().catch(() => ({}))) as {
    status?: string;
    amount?: string | number;
    response?: {
      status?: string;
      amount?: string | number;
    };
  };

  const remoteStatus = (data.response?.status ?? data.status ?? '').toString().toUpperCase();
  const rawAmount = data.response?.amount ?? data.amount;
  const numericAmount = rawAmount !== undefined ? Number(rawAmount) : undefined;

  if (remoteStatus === 'ACCEPT') {
    if (
      numericAmount !== undefined &&
      Number.isFinite(numericAmount) &&
      numericAmount < order.priceRub - 0.5
    ) {
      return { paid: false, state: 'amount_mismatch', amount: numericAmount };
    }
    return { paid: true, state: 'ACCEPT', amount: numericAmount };
  }

  return { paid: false, state: remoteStatus || 'WAIT', amount: numericAmount };
}

type PaymentGateway = 'cactuspay' | 'paypal';

const SERVER_CURRENCY_RATES: Record<'RUB' | 'UAH' | 'USD' | 'EUR', number> = {
  RUB: 1,
  UAH: 0.54,
  USD: 0.012,
  EUR: 0.011,
};

function computeOrderConvertedPrice(
  priceRub: number,
  currency: 'RUB' | 'UAH' | 'USD' | 'EUR'
): number {
  return Math.max(1, Math.round(priceRub * SERVER_CURRENCY_RATES[currency] * 10) / 10);
}

function resolvePaymentGateway(order: OrderRecord): PaymentGateway {
  if (order.paymentGateway === 'cactuspay' || order.paymentGateway === 'paypal') {
    return order.paymentGateway;
  }
  const ccy = (order.currency || 'RUB').toUpperCase();
  if (ccy === 'UAH' || ccy === 'USD' || ccy === 'EUR') return 'paypal';
  return 'cactuspay';
}

function isSafeHttpsUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string' || !raw.trim()) return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function getAppBaseUrl(req: Request): string {
  const envUrl = (process.env.APP_URL || '').trim();
  if (envUrl && /^https?:\/\//i.test(envUrl) && !envUrl.includes('MY_APP_URL')) {
    return envUrl.replace(/\/+$/, '');
  }
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(protoHeader)
    ? protoHeader[0]
    : typeof protoHeader === 'string'
      ? protoHeader.split(',')[0].trim()
      : req.protocol || 'https';
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;
  const host = Array.isArray(hostHeader)
    ? hostHeader[0]
    : typeof hostHeader === 'string'
      ? hostHeader.split(',')[0].trim()
      : `localhost:${PORT}`;
  return `${proto}://${host}`;
}

// PayPal Orders v2 (UAH -> USD, USD, EUR)
function getPayPalConfig(): {
  clientId: string;
  clientSecret: string;
  apiBase: string;
} {
  const clientId = (process.env.PAYPAL_CLIENT_ID || '').trim();
  const clientSecret = (process.env.PAYPAL_CLIENT_SECRET || '').trim();
  const isSandbox = (process.env.PAYPAL_ENV || '').trim().toLowerCase() === 'sandbox';
  return {
    clientId,
    clientSecret,
    apiBase: isSandbox ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com',
  };
}

function isPayPalConfigured(): boolean {
  const cfg = getPayPalConfig();
  return Boolean(cfg.clientId && cfg.clientSecret);
}

async function getPayPalAccessToken(): Promise<string | null> {
  const { clientId, clientSecret, apiBase } = getPayPalConfig();
  if (!clientId || !clientSecret) return null;
  const basic = Buffer.from(`${clientId}:${clientSecret}`, 'utf8').toString('base64');
  const res = await fetch(`${apiBase}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => ({}))) as { access_token?: string };
  return typeof data.access_token === 'string' ? data.access_token : null;
}

function getExpectedPayPalAmount(order: OrderRecord): { currency: 'USD' | 'EUR'; value: number } {
  const currency: 'USD' | 'EUR' = order.currency === 'EUR' ? 'EUR' : 'USD';
  const value =
    order.currency === currency &&
    typeof order.convertedPrice === 'number' &&
    Number.isFinite(order.convertedPrice)
      ? order.convertedPrice
      : computeOrderConvertedPrice(order.priceRub, currency);
  return { currency, value: Math.max(1, value) };
}

async function createPayPalPayment(
  order: OrderRecord,
  appBaseUrl: string
): Promise<{
  ok: boolean;
  payUrl?: string;
  invoiceId?: string;
  error?: string;
}> {
  const accessToken = await getPayPalAccessToken();
  if (!accessToken) {
    return {
      ok: false,
      error: 'Не удалось авторизоваться в PayPal. Проверьте PAYPAL_CLIENT_ID и PAYPAL_CLIENT_SECRET.',
    };
  }

  const { apiBase } = getPayPalConfig();
  const { currency, value } = getExpectedPayPalAmount(order);

  const res = await fetch(`${apiBase}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: order.id,
          custom_id: order.id,
          description:
            order.orderType === 'starter_pack' && order.starterPackName
              ? `RobPay ${order.id} · ${order.starterPackName} (${order.server})`
              : `RobPay Order ${order.id} (${order.server})`,
          amount: {
            currency_code: currency,
            value: value.toFixed(2),
          },
        },
      ],
      application_context: {
        brand_name: 'RobPay',
        landing_page: 'NO_PREFERENCE',
        user_action: 'PAY_NOW',
        return_url: `${appBaseUrl}/api/payments/paypal/return?orderId=${encodeURIComponent(order.id)}`,
        cancel_url: `${appBaseUrl}/?payment=cancelled&orderId=${encodeURIComponent(order.id)}`,
      },
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    message?: string;
    details?: { description?: string }[];
    links?: { href?: string; rel?: string }[];
  };

  const approveLink = data.links?.find((l) => l.rel === 'approve' || l.rel === 'payer-action')?.href;
  if (res.ok && typeof data.id === 'string' && isSafeHttpsUrl(approveLink)) {
    return {
      ok: true,
      payUrl: approveLink,
      invoiceId: data.id,
    };
  }

  return {
    ok: false,
    error:
      data.details?.[0]?.description ||
      data.message ||
      'Не удалось создать платёж PayPal. Попробуйте чуть позже.',
  };
}

async function checkPayPalStatus(order: OrderRecord): Promise<{
  paid: boolean;
  state: string;
}> {
  if (!isPayPalConfigured()) return { paid: false, state: 'not_configured' };
  if (!order.paymentInvoiceId) return { paid: false, state: 'not_created' };

  const accessToken = await getPayPalAccessToken();
  if (!accessToken) return { paid: false, state: 'auth_error' };

  const { apiBase } = getPayPalConfig();
  const getRes = await fetch(
    `${apiBase}/v2/checkout/orders/${encodeURIComponent(order.paymentInvoiceId)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
    }
  );
  if (!getRes.ok) return { paid: false, state: 'api_error' };

  let orderData = (await getRes.json().catch(() => ({}))) as {
    status?: string;
    purchase_units?: {
      amount?: { currency_code?: string; value?: string };
      payments?: {
        captures?: { status?: string; amount?: { currency_code?: string; value?: string } }[];
      };
    }[];
  };

  if (orderData.status === 'APPROVED') {
    const capRes = await fetch(
      `${apiBase}/v2/checkout/orders/${encodeURIComponent(order.paymentInvoiceId)}/capture`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: '{}',
      }
    );
    if (capRes.ok) {
      orderData = (await capRes.json().catch(() => orderData)) as typeof orderData;
    }
  }

  const remoteStatus = (orderData.status || '').toUpperCase();
  if (remoteStatus === 'COMPLETED') {
    const expected = getExpectedPayPalAmount(order);
    const capture = orderData.purchase_units?.[0]?.payments?.captures?.[0];
    if (capture?.status && capture.status.toUpperCase() !== 'COMPLETED') {
      return { paid: false, state: capture.status.toUpperCase() };
    }
    const paidAmountObj = capture?.amount ?? orderData.purchase_units?.[0]?.amount;
    const paidVal = paidAmountObj?.value !== undefined ? Number(paidAmountObj.value) : expected.value;
    const paidCcy = (paidAmountObj?.currency_code || expected.currency).toUpperCase();

    if (paidCcy !== expected.currency || !Number.isFinite(paidVal) || paidVal < expected.value - 0.05) {
      return { paid: false, state: 'amount_mismatch' };
    }
    return { paid: true, state: 'COMPLETED' };
  }

  return { paid: false, state: remoteStatus || 'CREATED' };
}

function detectPayPalWalletMode(paymentMethod: string): 'applepay' | 'googlepay' | null {
  const lower = paymentMethod.toLowerCase();
  if (lower.includes('apple')) return 'applepay';
  if (lower.includes('google')) return 'googlepay';
  return null;
}

function getEmailEnv() {
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const resendFrom = (process.env.RESEND_FROM || 'RobPay <onboarding@resend.dev>').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const rawSmtpPass = (process.env.SMTP_PASS || '').trim();
  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpPort = Number(process.env.SMTP_PORT) || 465;
  const smtpFrom = (
    process.env.SMTP_FROM ||
    (smtpUser ? `RobPay <${smtpUser}>` : 'RobPay <noreply@rob-pay.store>')
  ).trim();

  const resolvedHost = (() => {
    if (smtpHost) return smtpHost;
    const domain = smtpUser.split('@')[1]?.toLowerCase() ?? '';
    if (domain === 'gmail.com' || domain === 'googlemail.com') return 'smtp.gmail.com';
    if (domain === 'yandex.ru' || domain === 'ya.ru') return 'smtp.yandex.ru';
    if (domain === 'mail.ru' || domain === 'inbox.ru' || domain === 'bk.ru' || domain === 'list.ru') {
      return 'smtp.mail.ru';
    }
    return '';
  })();

  // Gmail App Passwords are displayed as 4 groups of 4 letters separated by spaces; strip spaces if Gmail
  const smtpPass =
    resolvedHost === 'smtp.gmail.com' ? rawSmtpPass.replace(/\s+/g, '') : rawSmtpPass;

  return {
    resendApiKey,
    resendFrom,
    smtpUser,
    smtpPass,
    smtpHost: resolvedHost,
    smtpPort,
    smtpFrom,
  };
}

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

function isValidEmail(raw: string): boolean {
  return raw.length >= 5 && raw.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw);
}

function isEmailTransportConfigured(): boolean {
  const cfg = getEmailEnv();
  return Boolean(cfg.resendApiKey || (cfg.smtpUser && cfg.smtpPass && cfg.smtpHost));
}

function describeEmailSendError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const responseCode =
    typeof err === 'object' && err !== null && 'responseCode' in err
      ? Number((err as { responseCode?: unknown }).responseCode ?? 0)
      : 0;

  if (
    responseCode === 535 ||
    /535|Username and Password not accepted|Invalid login|BadCredentials|authentication failed/i.test(
      message
    )
  ) {
    return 'Почта отклонила логин или пароль (535). Для Gmail в SMTP_USER укажите полный email, а в SMTP_PASS — 16-значный пароль приложения (не обычный пароль).';
  }

  if (/only send testing emails|verify a domain/i.test(message)) {
    return 'Resend в тестовом режиме отправляет письма только на вашу собственную почту, пока не подтверждён домен. Для отправки всем лучше использовать SMTP (Gmail).';
  }

  if (/Resend API error (401|403)/i.test(message)) {
    return 'Неверный ключ RESEND_API_KEY или нет прав на отправку с адреса RESEND_FROM.';
  }

  if (
    /ECONNECTION|ETIMEDOUT|ENOTFOUND|ECONNREFUSED|ESOCKET|EAUTH/i.test(code) ||
    /ECONNECTION|ETIMEDOUT|ENOTFOUND|ECONNREFUSED/i.test(message)
  ) {
    return 'Не удалось подключиться к почтовому серверу. Проверьте SMTP_HOST, SMTP_PORT или интернет-соединение.';
  }

  return 'Не удалось отправить письмо на указанную почту. Проверьте настройки SMTP или Resend в Secrets.';
}

async function sendVerificationEmail(
  toEmail: string,
  code: string,
  purpose: 'register' | 'reset'
): Promise<void> {
  const cfg = getEmailEnv();
  const subject =
    purpose === 'register'
      ? 'Код подтверждения регистрации RobPay'
      : 'Код сброса пароля RobPay';
  const heading =
    purpose === 'register'
      ? 'Подтверждение почты при регистрации'
      : 'Восстановление пароля RobPay';
  const actionLine =
    purpose === 'register'
      ? 'Введите этот 6-значный код в форме регистрации, чтобы подтвердить вашу электронную почту:'
      : 'Введите этот 6-значный код в форме восстановления, чтобы задать новый пароль:';

  const text = `${heading}\n\n${actionLine}\n\n${code}\n\nКод действителен 10 минут. Никому не сообщайте его.`;
  const html = `
    <div style="font-family:Arial,sans-serif;background:#111215;color:#F4F5F7;padding:24px;border-radius:6px;max-width:460px;">
      <div style="font-size:20px;font-weight:700;letter-spacing:1px;margin-bottom:12px;">ROB<span style="color:#B4FF00;">PAY</span>.</div>
      <div style="font-size:15px;font-weight:600;margin-bottom:8px;">${heading}</div>
      <div style="font-size:13px;color:#B4B9C2;line-height:1.5;margin-bottom:18px;">${actionLine}</div>
      <div style="background:#191B1F;border:1px solid #B4FF00;border-radius:4px;padding:14px 18px;font-family:monospace;font-size:28px;font-weight:700;letter-spacing:8px;color:#B4FF00;text-align:center;">${code}</div>
      <div style="font-size:12px;color:#8E939D;margin-top:16px;">Код действителен 10 минут. Если вы не запрашивали код, просто проигнорируйте это письмо.</div>
    </div>
  `.trim();

  if (cfg.resendApiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: cfg.resendFrom,
        to: [toEmail],
        subject,
        text,
        html,
      }),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Resend API error ${res.status}: ${errBody}`);
    }
    return;
  }

  if (!cfg.smtpHost || !cfg.smtpUser || !cfg.smtpPass) {
    throw new Error('Email transport not configured');
  }

  const transporter = nodemailer.createTransport({
    host: cfg.smtpHost,
    port: cfg.smtpPort,
    secure: cfg.smtpPort === 465,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: cfg.smtpUser,
      pass: cfg.smtpPass,
    },
  });

  await transporter.sendMail({
    from: cfg.smtpFrom,
    to: toEmail,
    subject,
    text,
    html,
  });
}

function ensureOrderTicket(
  store: StoreData,
  order: OrderRecord,
  paid: boolean
): TicketRecord {
  const isStarterPack = order.orderType === 'starter_pack' && Boolean(order.starterPackName);
  const amountK = Math.round(order.amount / 1000);
  const formattedAmount = isStarterPack
    ? order.starterPackName!
    : amountK >= 1000
      ? `${(amountK / 1000).toString().replace('.', ',')}M`
      : `${amountK}K`;

  const bonusNotice =
    typeof order.bonusVirts === 'number' && order.bonusVirts > 0
      ? ` Бонус из Колеса Фортуны: +${order.bonusVirts.toLocaleString('ru-RU')} виртов.`
      : '';

  const confirmText = isStarterPack
    ? `Оплата заказа ${order.id} подтверждена! Сервер: ${order.server}, товар: ${order.starterPackName} (${order.priceRub.toLocaleString('ru-RU')} ₽).${bonusNotice} Мы приступили к подготовке вашего стартер пака для сервера ${order.server}. Как только набор будет готов, с вами свяжутся в этом чате и передадут его в игре.`
    : `Оплата заказа ${order.id} подтверждена! Сервер: ${order.server}, сумма: ${order.amount.toLocaleString('ru-RU')} виртов (${order.priceRub.toLocaleString('ru-RU')} ₽).${bonusNotice} Мы приступили к фарму вашего заказа для сервера ${order.server}. Как только валюта будет готова, с вами свяжутся в этом чате и передадут её в игре.`;

  const createdText = isStarterPack
    ? `Заказ ${order.id} оформлен! Сервер: ${order.server}, товар: ${order.starterPackName} (${order.priceRub.toLocaleString('ru-RU')} ₽).${bonusNotice} После поступления оплаты персонал приступит к подготовке и выдаче вашего стартер пака в этом чате.`
    : `Заказ ${order.id} оформлен! Сервер: ${order.server}, сумма: ${order.amount.toLocaleString('ru-RU')} виртов (${order.priceRub.toLocaleString('ru-RU')} ₽).${bonusNotice} После поступления оплаты мы приступим к выдаче вашего заказа в этом чате.`;

  let ticket = store.tickets.find(
    (t) => t.orderId === order.id && (!order.customerId || t.customerId === order.customerId)
  );

  if (!ticket) {
    const nowFull = formatDateTime();
    const nowShort = formatNowShort();
    let ticketId = `#TK-${Math.floor(1050 + Math.random() * 8900)}`;
    while (store.tickets.some((t) => t.id === ticketId)) {
      ticketId = `#TK-${Math.floor(1050 + Math.random() * 8900)}`;
    }

    const customerNick = order.customerId
      ? store.customers.find((c) => c.id === order.customerId)?.nickname || 'Покупатель'
      : 'Покупатель';

    ticket = {
      id: ticketId,
      clientId: order.clientId,
      customerId: order.customerId,
      customerNickname: customerNick,
      orderPaid: paid,
      subject: `Чат по заказу ${order.id} (${formattedAmount} · ${order.server})`,
      category: 'Выдача заказа',
      orderId: order.id,
      priority: 'normal',
      status: 'open',
      createdAt: nowFull,
      updatedAt: nowFull,
      messages: [
        {
          id: `msg-${crypto.randomUUID().slice(0, 8)}`,
          sender: 'support',
          authorName: 'RobPay',
          text: paid ? confirmText : createdText,
          createdAt: nowShort,
        },
      ],
    };
    store.tickets.unshift(ticket);
  } else if (paid && !ticket.orderPaid) {
    const nowFull = formatDateTime();
    const nowShort = formatNowShort();
    ticket.orderPaid = true;
    ticket.updatedAt = nowFull;
    ticket.messages.push({
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      sender: 'support',
      authorName: 'RobPay',
      text: confirmText,
      createdAt: nowShort,
    });
  }
  return ticket;
}

function completeOrderAndCreateTicket(store: StoreData, order: OrderRecord): TicketRecord {
  order.status = 'completed';
  grantWheelBonusSpinForOrder(store, order);
  return ensureOrderTicket(store, order, true);
}

function serializeTicketForViewer(
  store: StoreData,
  ticket: TicketRecord,
  req: AuthenticatedRequest
) {
  const { clientId: _c, customerId, orderPaid, ...rest } = ticket;
  const canSeePaidFlag = Boolean(
    req.user && (req.user.role === 'owner' || req.user.role === 'admin')
  );
  const linkedOrderPaid = Boolean(
    orderPaid ||
      (ticket.orderId &&
        store.orders.some(
          (o) => o.id.toLowerCase() === ticket.orderId!.trim().toLowerCase() && o.status === 'completed'
        ))
  );
  return {
    ...rest,
    isOwnTicket: Boolean(req.customer && customerId === req.customer.id),
    ...(canSeePaidFlag ? { orderPaid: linkedOrderPaid } : {}),
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: false, limit: '64kb' }));
  app.use('/api', verifyCookieCsrf);

  // Prevent browser caching of auth/session checks
  app.use(['/api/auth', '/api/customer', '/api/roles', '/api/promocodes', '/api/wheel'], (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // Auth status & active persistent session
  app.get('/api/auth/status', (_req, res) => {
    const store = ensureStore();
    const hasStoreOwner =
      store.customers.some((c) => resolveCustomerRole(c) === 'owner') ||
      store.staff.some((s) => s.role === 'owner');
    const envConfigured = isEnvOwnerConfigured();
    res.json({
      ownerConfigured: hasStoreOwner || envConfigured,
      envOwnerConfigured: envConfigured,
    });
  });

  app.get('/api/auth/session', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    let backupToken: string | undefined;
    if (req.customer) {
      const store = ensureStore();
      const record = store.customers.find((c) => c.id === req.customer!.id);
      if (record) {
        backupToken = sealAccountBackup(record);
      }
    }
    res.json({
      staff: req.user ?? null,
      customer: req.customer ?? null,
      ...(backupToken ? { backupToken } : {}),
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const rawScope = (req.body as { scope?: unknown } | undefined)?.scope;
    const scope =
      rawScope === 'staff' || rawScope === 'customer' || rawScope === 'all' ? rawScope : 'all';
    revokeCookieSession(req, res, scope);
    res.json({ ok: true });
  });

  // One-time owner setup
  app.post('/api/auth/setup', (req, res) => {
    const store = ensureStore();
    const hasStoreOwner = store.staff.some((s) => s.role === 'owner');
    if (hasStoreOwner || isEnvOwnerConfigured()) {
      res.status(403).json({ error: 'Owner account already configured' });
      return;
    }

    const { nickname, login, password } = req.body as {
      nickname?: unknown;
      login?: unknown;
      password?: unknown;
    };

    if (
      typeof nickname !== 'string' ||
      typeof login !== 'string' ||
      typeof password !== 'string'
    ) {
      res.status(400).json({ error: 'Invalid input' });
      return;
    }

    const cleanNick = nickname.trim();
    const cleanLogin = login.trim();

    if (cleanNick.length < 2 || cleanNick.length > 24) {
      res.status(400).json({ error: 'Nickname must be 2–24 characters' });
      return;
    }
    if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(cleanLogin)) {
      res.status(400).json({ error: 'Login must be 3–32 characters (letters, digits, _ . -)' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const owner: StaffRecord = {
      id: `stf-${crypto.randomUUID().slice(0, 8)}`,
      login: cleanLogin,
      nickname: cleanNick,
      role: 'owner',
      salt,
      passwordHash: hash,
      createdAt: formatDateTime(),
    };

    store.staff.push(owner);
    saveStore(store);

    const user: AuthUser = {
      id: owner.id,
      login: owner.login,
      nickname: owner.nickname,
      role: owner.role,
    };
    createPersistentSession(req, res, 'staff', owner.id);
    const token = signToken(user);
    res.status(201).json({ token, user });
  });

  // Login for owner / admin / staff
  app.post('/api/auth/login', (req, res) => {
    const { login, password } = req.body as { login?: unknown; password?: unknown };
    if (typeof login !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Invalid credentials format' });
      return;
    }

    const cleanLogin = login.trim();
    if (!cleanLogin || !password) {
      res.status(401).json({ error: 'Invalid login or password' });
      return;
    }

    if (isEnvOwnerConfigured()) {
      const envLogin = (process.env.OWNER_LOGIN || 'owner').trim();
      const envPass = process.env.OWNER_PASSCODE || '';
      const envNick = (process.env.OWNER_NICKNAME || 'Owner').trim();
      if (timingSafeStringEqual(cleanLogin, envLogin) && timingSafeStringEqual(password, envPass)) {
        const user: AuthUser = {
          id: 'env-owner',
          login: envLogin,
          nickname: envNick,
          role: 'owner',
        };
        createPersistentSession(req, res, 'staff', 'env-owner');
        res.json({ token: signToken(user), user });
        return;
      }
    }

    const store = ensureStore();
    const matched = store.staff.find((s) => s.login.toLowerCase() === cleanLogin.toLowerCase());
    if (!matched || !verifyPassword(password, matched.salt, matched.passwordHash)) {
      res.status(401).json({ error: 'Invalid login or password' });
      return;
    }

    const user: AuthUser = {
      id: matched.id,
      login: matched.login,
      nickname: matched.nickname,
      role: matched.role,
    };
    createPersistentSession(req, res, 'staff', matched.id);
    res.json({ token: signToken(user), user });
  });

  app.get('/api/auth/me', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  });

  // Team management (owner & admin)
  app.get('/api/staff', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || (req.user.role !== 'owner' && req.user.role !== 'admin')) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    const store = ensureStore();
    res.json({ staff: store.staff.map(sanitizeStaff) });
  });

  app.post('/api/staff', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || (req.user.role !== 'owner' && req.user.role !== 'admin')) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const { nickname, login, password, role } = req.body as {
      nickname?: unknown;
      login?: unknown;
      password?: unknown;
      role?: unknown;
    };

    if (
      typeof nickname !== 'string' ||
      typeof login !== 'string' ||
      typeof password !== 'string' ||
      (role !== 'staff' && role !== 'admin')
    ) {
      res.status(400).json({ error: 'Invalid input' });
      return;
    }

    if (role === 'admin' && req.user.role !== 'owner') {
      res.status(403).json({ error: 'Only owner can create admin accounts' });
      return;
    }

    const cleanNick = nickname.trim();
    const cleanLogin = login.trim();

    if (cleanNick.length < 2 || cleanNick.length > 24) {
      res.status(400).json({ error: 'Nickname must be 2–24 characters' });
      return;
    }
    if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(cleanLogin)) {
      res.status(400).json({ error: 'Login must be 3–32 characters (letters, digits, _ . -)' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }

    const store = ensureStore();
    const envOwnerLogin = isEnvOwnerConfigured()
      ? (process.env.OWNER_LOGIN || 'owner').trim().toLowerCase()
      : null;
    const duplicate =
      (envOwnerLogin !== null && cleanLogin.toLowerCase() === envOwnerLogin) ||
      store.staff.some((s) => s.login.toLowerCase() === cleanLogin.toLowerCase());
    if (duplicate) {
      res.status(409).json({ error: 'Login already exists' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const created: StaffRecord = {
      id: `stf-${crypto.randomUUID().slice(0, 8)}`,
      login: cleanLogin,
      nickname: cleanNick,
      role,
      salt,
      passwordHash: hash,
      createdAt: formatDateTime(),
    };

    store.staff.push(created);
    saveStore(store);

    res.status(201).json({ member: sanitizeStaff(created) });
  });

  app.delete('/api/staff/:id', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || (req.user.role !== 'owner' && req.user.role !== 'admin')) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    const targetId = req.params.id;
    const store = ensureStore();
    const target = store.staff.find((s) => s.id === targetId);
    if (!target) {
      res.status(404).json({ error: 'Account not found' });
      return;
    }
    if (target.role === 'owner' || target.id === req.user.id) {
      res.status(403).json({ error: 'Cannot delete owner or active account' });
      return;
    }
    if (target.role === 'admin' && req.user.role !== 'owner') {
      res.status(403).json({ error: 'Only owner can delete admin accounts' });
      return;
    }

    store.staff = store.staff.filter((s) => s.id !== targetId);
    store.sessions = store.sessions.filter(
      (s) => !(s.kind === 'staff' && s.userId === targetId)
    );
    saveStore(store);
    res.json({ ok: true });
  });

  // Unified Role Management (Owner & Admin)
  app.get('/api/roles/users', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || (req.user.role !== 'owner' && req.user.role !== 'admin')) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    const store = ensureStore();
    res.json({ users: getSortedRoleUsers(store) });
  });

  app.patch('/api/roles/assign', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || (req.user.role !== 'owner' && req.user.role !== 'admin')) {
      res.status(403).json({ error: 'Недостаточно прав для управления ролями' });
      return;
    }

    const { login, userId, role } = req.body as {
      login?: unknown;
      userId?: unknown;
      role?: unknown;
    };

    if (role !== 'owner' && role !== 'admin' && role !== 'staff' && role !== 'user') {
      res.status(400).json({ error: 'Некорректная роль' });
      return;
    }

    const store = ensureStore();
    let target: CustomerRecord | undefined;

    if (typeof userId === 'string' && userId.trim().length > 0) {
      target = store.customers.find((c) => c.id === userId.trim());
    } else if (typeof login === 'string' && login.trim().length > 0) {
      const cleanTargetLogin = login.trim().toLowerCase();
      target = store.customers.find((c) => c.login.toLowerCase() === cleanTargetLogin);
    } else {
      res.status(400).json({ error: 'Укажите логин пользователя' });
      return;
    }

    if (!target) {
      res.status(404).json({ error: 'Пользователь с таким логином не найден' });
      return;
    }

    if (target.id === req.user.id) {
      res.status(403).json({ error: 'Нельзя изменить собственную роль' });
      return;
    }

    if (target.login.toLowerCase() === SUPER_OWNER_LOGIN && role !== 'owner') {
      res.status(403).json({ error: 'Нельзя снять роль владельца с главного аккаунта yes1rrr' });
      return;
    }

    const currentTargetRole = resolveCustomerRole(target);

    if (req.user.role === 'admin') {
      if (role !== 'staff' && role !== 'user') {
        res.status(403).json({
          error: 'Администратор может выдавать только роль персонала или снимать её',
        });
        return;
      }
      if (currentTargetRole === 'owner' || currentTargetRole === 'admin') {
        res.status(403).json({
          error: 'Администратор не может изменять роли владельцев и других администраторов',
        });
        return;
      }
    }

    if (target.login.toLowerCase() === SUPER_OWNER_LOGIN) {
      target.role = 'owner';
    } else {
      target.role = role === 'user' ? undefined : role;
    }

    saveStore(store);

    res.json({
      ok: true,
      user: toRoleManagedUser(target),
      users: getSortedRoleUsers(store),
    });
  });

  // Promo Code Management (Owner only) & Validation
  app.post('/api/promocodes/validate', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    const { code } = req.body as { code?: unknown };
    if (typeof code !== 'string' || code.trim().length === 0) {
      res.status(400).json({ valid: false, error: 'Введите промокод' });
      return;
    }
    const normalized = code.trim().toUpperCase();
    const store = ensureStore();
    const promo = store.promoCodes.find((p) => p.code.toUpperCase() === normalized);
    if (!promo || !promo.active) {
      res.status(404).json({ valid: false, error: 'Промокод не найден или отключён' });
      return;
    }
    if (promo.ownerCustomerId && (!req.customer || req.customer.id !== promo.ownerCustomerId)) {
      res.status(403).json({ valid: false, error: 'Этот персональный купон принадлежит другому аккаунту' });
      return;
    }
    if (typeof promo.maxUses === 'number' && promo.maxUses > 0 && promo.usedCount >= promo.maxUses) {
      res.status(404).json({ valid: false, error: 'Лимит использований промокода исчерпан' });
      return;
    }
    res.json({
      valid: true,
      code: promo.code,
      discountPercent: promo.discountPercent,
    });
  });

  app.get('/api/promocodes', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || req.user.role !== 'owner') {
      res.status(403).json({ error: 'Только владелец может управлять промокодами' });
      return;
    }
    const store = ensureStore();
    res.json({ promoCodes: store.promoCodes.filter((p) => !p.wheelRewardId) });
  });

  // Fortune Wheel Endpoints
  app.get('/api/wheel', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    const store = ensureStore();
    res.json(buildWheelResponseForViewer(store, req.customer?.id));
  });

  app.post('/api/wheel/spin', requireCustomerAuth, (req: AuthenticatedRequest, res) => {
    if (!req.customer) {
      res.status(401).json({ error: 'Войдите в аккаунт, чтобы крутить колесо' });
      return;
    }

    const store = ensureStore();
    const userState = getOrCreateWheelUserState(store, req.customer.id);
    const now = Date.now();
    const hasBonus = (userState.bonusSpins || 0) > 0;
    const freeReady = !userState.lastFreeSpinAt || now - userState.lastFreeSpinAt >= WHEEL_COOLDOWN_MS;

    if (!hasBonus && !freeReady) {
      res.status(429).json({
        error: 'Следующий бесплатный прокрут пока недоступен',
        nextFreeSpinAt: userState.lastFreeSpinAt! + WHEEL_COOLDOWN_MS,
      });
      return;
    }

    if (hasBonus) {
      userState.bonusSpins = Math.max(0, userState.bonusSpins - 1);
    } else {
      userState.lastFreeSpinAt = now;
    }

    // Previous unused bonus from the last spin disappears upon new spin
    const previousUnused = store.wheelRewards.filter(
      (r) => r.customerId === req.customer!.id && r.status === 'available'
    );
    if (previousUnused.length > 0) {
      const unusedIds = new Set(previousUnused.map((r) => r.id));
      store.promoCodes = store.promoCodes.filter(
        (p) => !p.wheelRewardId || !unusedIds.has(p.wheelRewardId)
      );
      store.wheelRewards = store.wheelRewards.filter(
        (r) => !unusedIds.has(r.id)
      );
    }

    const totalWeight = WHEEL_PRIZES.reduce((sum, item) => sum + item.weight, 0);
    let roll = crypto.randomInt(0, totalWeight);
    let prizeIndex = 0;
    for (let i = 0; i < WHEEL_PRIZES.length; i += 1) {
      roll -= WHEEL_PRIZES[i].weight;
      if (roll < 0) {
        prizeIndex = i;
        break;
      }
    }

    const wonPrize = WHEEL_PRIZES[prizeIndex];
    const nowFull = formatDateTime();
    let createdReward: WheelRewardRecord | null = null;

    if (wonPrize.kind === 'extra_spin') {
      userState.bonusSpins += wonPrize.extraSpins ?? 1;
    } else {
      const rewardId = `wrew-${crypto.randomUUID().slice(0, 8)}`;
      let promoCodeStr: string | undefined;

      if (wonPrize.kind === 'discount' && wonPrize.discountPercent) {
        const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let candidate = '';
        do {
          let suffix = '';
          for (let j = 0; j < 4; j += 1) {
            suffix += alphabet[crypto.randomInt(0, alphabet.length)];
          }
          candidate = `NY26-${suffix}`;
        } while (store.promoCodes.some((p) => p.code.toUpperCase() === candidate));

        promoCodeStr = candidate;
        store.promoCodes.unshift({
          id: `prm-${crypto.randomUUID().slice(0, 8)}`,
          code: candidate,
          discountPercent: wonPrize.discountPercent,
          active: true,
          maxUses: 1,
          usedCount: 0,
          ownerCustomerId: req.customer.id,
          wheelRewardId: rewardId,
          createdAt: nowFull,
        });
      }

      createdReward = {
        id: rewardId,
        customerId: req.customer.id,
        prizeId: wonPrize.id,
        kind: wonPrize.kind,
        title: wonPrize.title,
        shortLabel: wonPrize.shortLabel,
        ...(promoCodeStr ? { promoCode: promoCodeStr } : {}),
        ...(wonPrize.discountPercent ? { discountPercent: wonPrize.discountPercent } : {}),
        ...(wonPrize.bonusVirts ? { bonusVirts: wonPrize.bonusVirts } : {}),
        status: 'available',
        createdAt: nowFull,
      };
      store.wheelRewards.unshift(createdReward);
    }

    const winnerEntry: WheelRecentWinnerRecord = {
      id: `wwin-${crypto.randomUUID().slice(0, 8)}`,
      nickname: req.customer.nickname,
      prizeTitle: wonPrize.title,
      shortLabel: wonPrize.shortLabel,
      rarity: wonPrize.rarity,
      createdAt: formatNowShort(),
    };
    store.wheelRecentWinners.unshift(winnerEntry);
    if (store.wheelRecentWinners.length > 30) {
      store.wheelRecentWinners = store.wheelRecentWinners.slice(0, 30);
    }

    saveStore(store);

    const safeReward = createdReward
      ? (({ customerId: _cid, ...rest }) => rest)(createdReward)
      : null;

    res.json({
      prizeIndex,
      prize: (({ weight: _w, ...rest }) => rest)(wonPrize),
      reward: safeReward,
      state: buildWheelResponseForViewer(store, req.customer.id),
    });
  });

  app.post('/api/wheel/reset-cooldown', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || req.user.role !== 'owner') {
      res.status(403).json({ error: 'Только владелец может сбрасывать кулдаун' });
      return;
    }
    const store = ensureStore();
    let targetCustomerId = req.customer?.id;
    if (!targetCustomerId && req.user) {
      const foundCust = store.customers.find(
        (c) => c.id === req.user!.id || c.login.toLowerCase() === SUPER_OWNER_LOGIN
      );
      if (foundCust) {
        targetCustomerId = foundCust.id;
      }
    }
    if (targetCustomerId) {
      const userState = getOrCreateWheelUserState(store, targetCustomerId);
      userState.lastFreeSpinAt = undefined;
      saveStore(store);
    }
    res.json(buildWheelResponseForViewer(store, targetCustomerId));
  });

  app.post('/api/wheel/clear-winners', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || req.user.role !== 'owner') {
      res.status(403).json({ error: 'Только владелец может очищать историю выигрышей' });
      return;
    }
    const store = ensureStore();
    store.wheelRecentWinners = [];
    saveStore(store);
    const targetCustomerId =
      req.customer?.id ||
      store.customers.find((c) => c.login.toLowerCase() === SUPER_OWNER_LOGIN)?.id;
    res.json(buildWheelResponseForViewer(store, targetCustomerId));
  });

  app.post('/api/promocodes', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || req.user.role !== 'owner') {
      res.status(403).json({ error: 'Только владелец может создавать промокоды' });
      return;
    }

    const { code, discountPercent, active, maxUses } = req.body as {
      code?: unknown;
      discountPercent?: unknown;
      active?: unknown;
      maxUses?: unknown;
    };

    if (typeof code !== 'string') {
      res.status(400).json({ error: 'Укажите код промокода' });
      return;
    }
    const cleanCode = code.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{2,24}$/.test(cleanCode)) {
      res.status(400).json({ error: 'Код должен содержать 2–24 символа (A–Z, 0–9, _ или -)' });
      return;
    }

    const discount = typeof discountPercent === 'number' ? Math.round(discountPercent) : NaN;
    if (!Number.isFinite(discount) || discount < 1 || discount > 90) {
      res.status(400).json({ error: 'Скидка должна быть от 1% до 90%' });
      return;
    }

    let parsedMaxUses: number | null = null;
    if (maxUses !== undefined && maxUses !== null && maxUses !== '') {
      const m = typeof maxUses === 'number' ? Math.round(maxUses) : Number(maxUses);
      if (!Number.isFinite(m) || m < 1 || m > 100000) {
        res.status(400).json({ error: 'Лимит использований должен быть от 1 до 100000' });
        return;
      }
      parsedMaxUses = m;
    }

    const store = ensureStore();
    if (store.promoCodes.some((p) => p.code.toUpperCase() === cleanCode)) {
      res.status(409).json({ error: 'Такой промокод уже существует' });
      return;
    }

    const created: PromoCodeRecord = {
      id: `prm-${crypto.randomUUID().slice(0, 8)}`,
      code: cleanCode,
      discountPercent: discount,
      active: typeof active === 'boolean' ? active : true,
      maxUses: parsedMaxUses,
      usedCount: 0,
      createdAt: formatDateTime(),
    };

    store.promoCodes.unshift(created);
    saveStore(store);

    res.status(201).json({ promoCode: created, promoCodes: store.promoCodes });
  });

  app.patch('/api/promocodes/:id', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || req.user.role !== 'owner') {
      res.status(403).json({ error: 'Только владелец может редактировать промокоды' });
      return;
    }

    const store = ensureStore();
    const target = store.promoCodes.find((p) => p.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Промокод не найден' });
      return;
    }

    const { code, discountPercent, active, maxUses } = req.body as {
      code?: unknown;
      discountPercent?: unknown;
      active?: unknown;
      maxUses?: unknown;
    };

    if (code !== undefined) {
      if (typeof code !== 'string') {
        res.status(400).json({ error: 'Некорректный код' });
        return;
      }
      const cleanCode = code.trim().toUpperCase();
      if (!/^[A-Z0-9_-]{2,24}$/.test(cleanCode)) {
        res.status(400).json({ error: 'Код должен содержать 2–24 символа (A–Z, 0–9, _ или -)' });
        return;
      }
      if (store.promoCodes.some((p) => p.id !== target.id && p.code.toUpperCase() === cleanCode)) {
        res.status(409).json({ error: 'Другой промокод с таким названием уже существует' });
        return;
      }
      target.code = cleanCode;
    }

    if (discountPercent !== undefined) {
      const discount = typeof discountPercent === 'number' ? Math.round(discountPercent) : NaN;
      if (!Number.isFinite(discount) || discount < 1 || discount > 90) {
        res.status(400).json({ error: 'Скидка должна быть от 1% до 90%' });
        return;
      }
      target.discountPercent = discount;
    }

    if (active !== undefined) {
      if (typeof active !== 'boolean') {
        res.status(400).json({ error: 'Некорректный статус активности' });
        return;
      }
      target.active = active;
    }

    if (maxUses !== undefined) {
      if (maxUses === null || maxUses === '') {
        target.maxUses = null;
      } else {
        const m = typeof maxUses === 'number' ? Math.round(maxUses) : Number(maxUses);
        if (!Number.isFinite(m) || m < 1 || m > 100000) {
          res.status(400).json({ error: 'Лимит использований должен быть от 1 до 100000' });
          return;
        }
        target.maxUses = m;
      }
    }

    saveStore(store);
    res.json({ promoCode: target, promoCodes: store.promoCodes });
  });

  app.delete('/api/promocodes/:id', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || req.user.role !== 'owner') {
      res.status(403).json({ error: 'Только владелец может удалять промокоды' });
      return;
    }
    const store = ensureStore();
    const exists = store.promoCodes.some((p) => p.id === req.params.id);
    if (!exists) {
      res.status(404).json({ error: 'Промокод не найден' });
      return;
    }
    store.promoCodes = store.promoCodes.filter((p) => p.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true, promoCodes: store.promoCodes });
  });

  // Customer Cabinet Auth & Profile
  app.post('/api/customer/register/send-code', async (req, res) => {
    const { email, login } = req.body as { email?: unknown; login?: unknown };
    if (typeof email !== 'string') {
      res.status(400).json({ error: 'Укажите корректный email' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      res.status(400).json({ error: 'Некорректный формат электронной почты' });
      return;
    }

    if (typeof login === 'string' && login.trim().length > 0) {
      const cleanLogin = login.trim();
      if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(cleanLogin)) {
        res.status(400).json({ error: 'Логин должен содержать 3–32 символа (латиница, цифры, _ . -)' });
        return;
      }
      const storeCheck = ensureStore();
      if (storeCheck.customers.some((c) => c.login.toLowerCase() === cleanLogin.toLowerCase())) {
        res.status(409).json({ error: 'Этот логин уже занят' });
        return;
      }
    }

    const store = ensureStore();
    if (store.customers.some((c) => c.email?.toLowerCase() === cleanEmail)) {
      res.status(409).json({ error: 'Эта почта уже привязана к другому аккаунту' });
      return;
    }

    const now = Date.now();
    const recent = store.verificationCodes.find(
      (v) => v.purpose === 'register' && v.email === cleanEmail && v.expiresAt > now
    );
    if (recent && now - recent.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - recent.lastSentAt)) / 1000);
      res.status(429).json({
        error: `Повторная отправка возможна через ${waitSec} сек.`,
      });
      return;
    }

    if (!isEmailTransportConfigured()) {
      res.status(503).json({
        error:
          'Отправка писем не настроена на сервере. Добавьте SMTP_USER и SMTP_PASS (или RESEND_API_KEY) в Secrets.',
      });
      return;
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const { salt, hash } = hashPassword(code);

    try {
      await sendVerificationEmail(cleanEmail, code, 'register');
    } catch (err) {
      console.error('[EmailSendError:register]', err instanceof Error ? err.message : err);
      res.status(500).json({
        error: describeEmailSendError(err),
      });
      return;
    }

    store.verificationCodes = store.verificationCodes.filter(
      (v) => !(v.purpose === 'register' && v.email === cleanEmail)
    );
    store.verificationCodes.push({
      id: `otp-${crypto.randomUUID().slice(0, 8)}`,
      purpose: 'register',
      email: cleanEmail,
      codeSalt: salt,
      codeHash: hash,
      attempts: 0,
      expiresAt: now + OTP_TTL_MS,
      lastSentAt: now,
    });
    saveStore(store);

    res.json({ ok: true, cooldownSec: 60 });
  });

  app.post('/api/customer/register', (req, res) => {
    const { nickname, login, email, password, defaultServer, code } = req.body as {
      nickname?: unknown;
      login?: unknown;
      email?: unknown;
      password?: unknown;
      defaultServer?: unknown;
      code?: unknown;
    };

    if (
      typeof nickname !== 'string' ||
      typeof login !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      typeof code !== 'string'
    ) {
      res.status(400).json({ error: 'Заполните все обязательные поля и подтвердите почту кодом' });
      return;
    }

    const cleanNick = nickname.trim();
    const cleanLogin = login.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.trim();
    const cleanServer = typeof defaultServer === 'string' ? defaultServer.trim() : '';

    if (cleanNick.length < 2 || cleanNick.length > 24) {
      res.status(400).json({ error: 'Никнейм должен содержать 2–24 символа' });
      return;
    }
    if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(cleanLogin)) {
      res.status(400).json({ error: 'Логин должен содержать 3–32 символа (латиница, цифры, _ . -)' });
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      res.status(400).json({ error: 'Укажите корректный email' });
      return;
    }
    if (!/^\d{6}$/.test(cleanCode)) {
      res.status(400).json({ error: 'Введите 6-значный код подтверждения из письма' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Пароль должен быть не короче 6 символов' });
      return;
    }
    if (cleanServer && !/^#eu - 0\d{4}$/.test(cleanServer)) {
      res.status(400).json({ error: 'Сервер должен соответствовать формату #eu - 0XXXX' });
      return;
    }

    const store = ensureStore();
    if (store.customers.some((c) => c.login.toLowerCase() === cleanLogin.toLowerCase())) {
      res.status(409).json({ error: 'Этот логин уже занят' });
      return;
    }
    if (store.customers.some((c) => c.nickname.toLowerCase() === cleanNick.toLowerCase())) {
      res.status(409).json({ error: 'Этот никнейм уже занят' });
      return;
    }
    const isYes1rrrRequested =
      cleanNick.toLowerCase() === 'yes1rrr' || cleanLogin.toLowerCase() === 'yes1rrr';
    if (isYes1rrrRequested) {
      const alreadyHasYes1rrr = store.customers.some(
        (c) => c.login.toLowerCase() === 'yes1rrr' || c.nickname.toLowerCase() === 'yes1rrr'
      );
      if (alreadyHasYes1rrr) {
        res.status(409).json({ error: 'Аккаунт с никнеймом yes1rrr уже зарегистрирован' });
        return;
      }
    }
    if (store.customers.some((c) => c.email?.toLowerCase() === cleanEmail)) {
      res.status(409).json({ error: 'Эта почта уже привязана к другому аккаунту' });
      return;
    }

    const now = Date.now();
    const codeRecord = store.verificationCodes.find(
      (v) => v.purpose === 'register' && v.email === cleanEmail && v.expiresAt > now
    );
    if (!codeRecord || codeRecord.attempts >= OTP_MAX_ATTEMPTS) {
      res.status(400).json({ error: 'Код подтверждения не найден или истёк. Запросите новый код.' });
      return;
    }

    if (!verifyPassword(cleanCode, codeRecord.codeSalt, codeRecord.codeHash)) {
      codeRecord.attempts += 1;
      if (codeRecord.attempts >= OTP_MAX_ATTEMPTS) {
        store.verificationCodes = store.verificationCodes.filter((v) => v.id !== codeRecord.id);
      }
      saveStore(store);
      res.status(400).json({ error: 'Неверный 6-значный код подтверждения' });
      return;
    }

    // Consume verification code
    store.verificationCodes = store.verificationCodes.filter(
      (v) => !(v.purpose === 'register' && v.email === cleanEmail)
    );

    const { salt, hash } = hashPassword(password);
    const initialRole: StaffRole | undefined =
      cleanLogin.toLowerCase() === SUPER_OWNER_LOGIN ? 'owner' : undefined;
    const record: CustomerRecord = {
      id: `cus-${crypto.randomUUID().slice(0, 8)}`,
      login: cleanLogin,
      nickname: cleanNick,
      email: cleanEmail,
      emailVerified: true,
      tokenVersion: 1,
      ...(initialRole ? { role: initialRole } : {}),
      defaultServer: cleanServer || undefined,
      salt,
      passwordHash: hash,
      createdAt: formatDateTime(),
    };

    store.customers.push(record);

    // Attach any unowned guest orders/tickets from the current browser session
    const clientId = getValidClientId(req);
    if (clientId) {
      for (const order of store.orders) {
        if (!order.customerId && order.clientId === clientId) {
          order.customerId = record.id;
        }
      }
      for (const ticket of store.tickets) {
        if (!ticket.customerId && ticket.clientId === clientId) {
          ticket.customerId = record.id;
        }
      }
    }

    saveStore(store);

    const customer = sanitizeCustomer(record);
    createPersistentSession(req, res, 'customer', record.id);
    res.status(201).json({
      token: signCustomerToken(customer, record.tokenVersion ?? 1),
      backupToken: sealAccountBackup(record),
      customer,
      staff: customerToAuthUser(record),
    });
  });

  app.post('/api/customer/password-reset/send-code', async (req, res) => {
    const { identifier, backupToken } = req.body as {
      identifier?: unknown;
      backupToken?: unknown;
    };
    if (typeof identifier !== 'string' || identifier.trim().length < 2 || identifier.trim().length > 120) {
      res.status(400).json({ error: 'Укажите привязанный email или логин' });
      return;
    }

    if (!isEmailTransportConfigured()) {
      res.status(503).json({
        error:
          'Отправка писем не настроена на сервере. Добавьте SMTP_USER и SMTP_PASS (или RESEND_API_KEY) в Secrets.',
      });
      return;
    }

    const cleanId = identifier.trim().toLowerCase();
    const store = ensureStore();
    let matched = store.customers.find(
      (c) => c.login.toLowerCase() === cleanId || c.email?.toLowerCase() === cleanId
    );

    if (!matched && typeof backupToken === 'string') {
      const restored = unsealAccountBackup(backupToken);
      if (
        restored &&
        (restored.login.toLowerCase() === cleanId || restored.email?.toLowerCase() === cleanId)
      ) {
        store.customers.push(restored);
        saveStore(store);
        matched = restored;
      }
    }

    if (!matched) {
      res.status(404).json({
        error: 'Аккаунт с таким логином или почтой не найден. Зарегистрируйтесь заново.',
      });
      return;
    }

    if (!matched.email) {
      res.status(400).json({
        error: 'К этому аккаунту не привязана электронная почта.',
      });
      return;
    }

    const now = Date.now();
    const recent = store.verificationCodes.find(
      (v) => v.purpose === 'reset' && v.customerId === matched.id && v.expiresAt > now
    );
    if (recent && now - recent.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - recent.lastSentAt)) / 1000);
      res.status(429).json({
        error: `Повторная отправка возможна через ${waitSec} сек.`,
      });
      return;
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const { salt, hash } = hashPassword(code);

    try {
      await sendVerificationEmail(matched.email, code, 'reset');
    } catch (err) {
      console.error('[EmailSendError:reset]', err instanceof Error ? err.message : err);
      res.status(500).json({
        error: describeEmailSendError(err),
      });
      return;
    }

    store.verificationCodes = store.verificationCodes.filter(
      (v) => !(v.purpose === 'reset' && v.customerId === matched.id)
    );
    store.verificationCodes.push({
      id: `otp-${crypto.randomUUID().slice(0, 8)}`,
      purpose: 'reset',
      email: matched.email,
      customerId: matched.id,
      codeSalt: salt,
      codeHash: hash,
      attempts: 0,
      expiresAt: now + OTP_TTL_MS,
      lastSentAt: now,
    });
    saveStore(store);

    res.json({
      ok: true,
      cooldownSec: 60,
      message: '6-значный код отправлен на привязанную почту (действует 10 минут).',
    });
  });

  app.post('/api/customer/password-reset/confirm', (req, res) => {
    const { identifier, code, newPassword } = req.body as {
      identifier?: unknown;
      code?: unknown;
      newPassword?: unknown;
    };

    if (
      typeof identifier !== 'string' ||
      typeof code !== 'string' ||
      typeof newPassword !== 'string'
    ) {
      res.status(400).json({ error: 'Заполните все поля для сброса пароля' });
      return;
    }

    const cleanId = identifier.trim().toLowerCase();
    const cleanCode = code.trim();
    if (!cleanId || !/^\d{6}$/.test(cleanCode)) {
      res.status(400).json({ error: 'Введите корректный 6-значный код из письма' });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'Новый пароль должен быть не короче 6 символов' });
      return;
    }

    const store = ensureStore();
    const matched = store.customers.find(
      (c) => c.login.toLowerCase() === cleanId || c.email?.toLowerCase() === cleanId
    );
    const now = Date.now();
    const codeRecord = matched
      ? store.verificationCodes.find(
          (v) => v.purpose === 'reset' && v.customerId === matched.id && v.expiresAt > now
        )
      : undefined;

    if (!matched || !codeRecord || codeRecord.attempts >= OTP_MAX_ATTEMPTS) {
      res.status(400).json({ error: 'Неверный или просроченный 6-значный код' });
      return;
    }

    if (!verifyPassword(cleanCode, codeRecord.codeSalt, codeRecord.codeHash)) {
      codeRecord.attempts += 1;
      if (codeRecord.attempts >= OTP_MAX_ATTEMPTS) {
        store.verificationCodes = store.verificationCodes.filter((v) => v.id !== codeRecord.id);
      }
      saveStore(store);
      res.status(400).json({ error: 'Неверный 6-значный код подтверждения' });
      return;
    }

    // Update password, invalidate existing bearer tokens & cookie sessions, and consume OTP
    const { salt, hash } = hashPassword(newPassword);
    matched.salt = salt;
    matched.passwordHash = hash;
    matched.tokenVersion = (matched.tokenVersion ?? 1) + 1;

    store.verificationCodes = store.verificationCodes.filter(
      (v) => !(v.purpose === 'reset' && v.customerId === matched.id)
    );
    store.sessions = store.sessions.filter(
      (s) => !(s.kind === 'customer' && s.userId === matched.id)
    );
    saveStore(store);

    res.json({
      ok: true,
      login: matched.login,
      email: matched.email,
      backupToken: sealAccountBackup(matched),
    });
  });

  app.post('/api/customer/login', (req, res) => {
    const { login, password, backupToken } = req.body as {
      login?: unknown;
      password?: unknown;
      backupToken?: unknown;
    };
    if (typeof login !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Invalid credentials format' });
      return;
    }

    const cleanLogin = login.trim();
    if (!cleanLogin || !password) {
      res.status(401).json({ error: 'Invalid login or password' });
      return;
    }

    const store = ensureStore();
    let matched = store.customers.find(
      (c) =>
        c.login.toLowerCase() === cleanLogin.toLowerCase() ||
        c.email?.toLowerCase() === cleanLogin.toLowerCase()
    );

    if (!matched && typeof backupToken === 'string') {
      const restored = unsealAccountBackup(backupToken);
      if (
        restored &&
        (restored.login.toLowerCase() === cleanLogin.toLowerCase() ||
          restored.email?.toLowerCase() === cleanLogin.toLowerCase())
      ) {
        store.customers.push(restored);
        saveStore(store);
        matched = restored;
      }
    }

    if (!matched || !verifyPassword(password, matched.salt, matched.passwordHash)) {
      res.status(401).json({ error: 'Invalid login or password' });
      return;
    }

    if (matched.login.toLowerCase() === SUPER_OWNER_LOGIN && matched.role !== 'owner') {
      matched.role = 'owner';
      saveStore(store);
    }

    const customer = sanitizeCustomer(matched);
    createPersistentSession(req, res, 'customer', matched.id);
    res.json({
      token: signCustomerToken(customer, matched.tokenVersion ?? 1),
      backupToken: sealAccountBackup(matched),
      customer,
      staff: customerToAuthUser(matched),
    });
  });

  app.get('/api/customer/me', requireCustomerAuth, (req: AuthenticatedRequest, res) => {
    res.json({
      customer: req.customer,
      staff:
        req.customer?.role
          ? {
              id: req.customer.id,
              login: req.customer.login,
              nickname: req.customer.nickname,
              role: req.customer.role,
            }
          : null,
    });
  });

  app.patch('/api/customer/profile', requireCustomerAuth, (req: AuthenticatedRequest, res) => {
    if (!req.customer) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { nickname, defaultServer, currentPassword, newPassword } = req.body as {
      nickname?: unknown;
      defaultServer?: unknown;
      currentPassword?: unknown;
      newPassword?: unknown;
    };

    const store = ensureStore();
    const record = store.customers.find((c) => c.id === req.customer!.id);
    if (!record) {
      res.status(404).json({ error: 'Account not found' });
      return;
    }

    if (nickname !== undefined) {
      if (typeof nickname !== 'string') {
        res.status(400).json({ error: 'Invalid nickname' });
        return;
      }
      const cleanNick = nickname.trim();
      if (cleanNick.length < 2 || cleanNick.length > 24) {
        res.status(400).json({ error: 'Nickname must be 2–24 characters' });
        return;
      }
      record.nickname = cleanNick;
    }

    if (defaultServer !== undefined) {
      if (typeof defaultServer !== 'string') {
        res.status(400).json({ error: 'Invalid server' });
        return;
      }
      const cleanServer = defaultServer.trim();
      if (cleanServer && !/^#eu - 0\d{4}$/.test(cleanServer)) {
        res.status(400).json({ error: 'Server must match #eu - 0XXXX' });
        return;
      }
      record.defaultServer = cleanServer || undefined;
    }

    if (newPassword !== undefined && newPassword !== '') {
      if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
        res.status(400).json({ error: 'Invalid password payload' });
        return;
      }
      if (!verifyPassword(currentPassword, record.salt, record.passwordHash)) {
        res.status(403).json({ error: 'Current password is incorrect' });
        return;
      }
      if (newPassword.length < 6 || newPassword.length > 128) {
        res.status(400).json({ error: 'New password must be at least 6 characters' });
        return;
      }
      const { salt, hash } = hashPassword(newPassword);
      record.salt = salt;
      record.passwordHash = hash;
      record.tokenVersion = (record.tokenVersion ?? 1) + 1;
    }

    saveStore(store);
    const updatedCustomer = sanitizeCustomer(record);
    res.json({
      token: signCustomerToken(updatedCustomer, record.tokenVersion ?? 1),
      backupToken: sealAccountBackup(record),
      customer: updatedCustomer,
      staff: customerToAuthUser(record),
    });
  });

  // Restore customer profile after ephemeral container reset only with a valid AEAD-sealed backupToken
  app.post('/api/customer/restore', (req, res) => {
    const { backupToken } = req.body as {
      backupToken?: unknown;
    };

    if (typeof backupToken !== 'string' || !backupToken.trim()) {
      res.status(409).json({ error: 'Account session expired; please sign in again' });
      return;
    }

    const restored = unsealAccountBackup(backupToken.trim());
    if (!restored) {
      res.status(409).json({ error: 'Account session expired; please sign in again' });
      return;
    }

    const store = ensureStore();
    const existing = store.customers.find(
      (c) => c.id === restored.id || c.login.toLowerCase() === restored.login.toLowerCase()
    );
    if (existing) {
      res.status(409).json({ error: 'Account already exists on server; please sign in with password' });
      return;
    }

    if (restored.login.toLowerCase() === SUPER_OWNER_LOGIN) {
      restored.role = 'owner';
    }
    store.customers.push(restored);
    saveStore(store);

    const customer = sanitizeCustomer(restored);
    createPersistentSession(req, res, 'customer', restored.id);
    res.json({
      token: signCustomerToken(customer, restored.tokenVersion ?? 1),
      backupToken: sealAccountBackup(restored),
      customer,
      staff: customerToAuthUser(restored),
    });
  });

  const syncExpiredOrders = (store: StoreData): boolean => {
    const now = Date.now();
    let changed = false;
    for (const o of store.orders) {
      if (o.status === 'processing') {
        if (!o.expiresAt && (o.paymentInvoiceId || o.paymentUrl)) {
          o.expiresAt = new Date(now + 10 * 60 * 1000).toISOString();
          changed = true;
        } else if (o.expiresAt && new Date(o.expiresAt).getTime() <= now) {
          o.status = 'expired';
          changed = true;
        }
      }
    }
    return changed;
  };

  // Orders
  app.get('/api/orders', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    const store = ensureStore();
    if (syncExpiredOrders(store)) {
      saveStore(store);
    }
    if (req.customer) {
      const list = store.orders
        .filter((o) => o.customerId === req.customer!.id)
        .map(({ clientId: _c, customerId: _cid, ...rest }) => ({
          ...rest,
          hasReviewed: Boolean(rest.hasReviewed || store.reviews.some((r) => r.orderId === rest.id)),
        }));
      res.json({ orders: list });
      return;
    }
    res.json({ orders: [] });
  });

  // Staff/Admin/Owner real-time order alerts (no customer identifiers exposed)
  app.get('/api/orders/alerts', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    const store = ensureStore();
    if (syncExpiredOrders(store)) {
      saveStore(store);
    }
    const alerts = store.orders.slice(0, 50).map((o) => ({
      id: o.id,
      server: o.server,
      amount: o.amount,
      priceRub: o.priceRub,
      status: o.status,
      createdAt: o.createdAt,
    }));
    res.json({ orders: alerts });
  });

  app.post('/api/orders', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    if (!req.customer) {
      res.status(401).json({ error: 'Customer account sign-in required' });
      return;
    }

    const clientId = getValidClientId(req);
    const {
      server,
      amount,
      paymentMethod,
      currency,
      promoCode,
      starterPackTier,
      wheelRewardId,
    } = req.body as {
      server?: unknown;
      amount?: unknown;
      paymentMethod?: unknown;
      currency?: unknown;
      convertedPrice?: unknown;
      promoCode?: unknown;
      starterPackTier?: unknown;
      wheelRewardId?: unknown;
    };

    const parsedPackTier =
      starterPackTier === 1 || starterPackTier === 2 || starterPackTier === 3
        ? starterPackTier
        : null;
    const starterPack = parsedPackTier ? STARTER_PACK_CATALOG[parsedPackTier] : null;

    if (
      typeof server !== 'string' ||
      !/^#eu - 0\d{4}$/.test(server) ||
      typeof paymentMethod !== 'string' ||
      paymentMethod.trim().length === 0 ||
      paymentMethod.length > 64 ||
      (!starterPack &&
        (typeof amount !== 'number' ||
          !Number.isFinite(amount) ||
          amount < 500000 ||
          amount > 50000000))
    ) {
      res.status(400).json({ error: 'Minimum order amount is 500,000 virts' });
      return;
    }

    const cleanAmount = starterPack ? starterPack.virtsAmount : Math.round(amount as number);
    const basePriceRub = starterPack
      ? starterPack.priceRub
      : Math.max(10, Math.round((cleanAmount / 1000) * 0.95));
    const store = ensureStore();
    const normalizedPromo =
      typeof promoCode === 'string' ? promoCode.trim().toUpperCase() : '';

    let promoDiscount = 0;
    let appliedPromoRecord: PromoCodeRecord | undefined;
    if (normalizedPromo) {
      const foundPromo = store.promoCodes.find(
        (p) => p.code.toUpperCase() === normalizedPromo
      );
      const hasRemainingUses =
        foundPromo &&
        (foundPromo.maxUses === null ||
          foundPromo.maxUses === undefined ||
          foundPromo.usedCount < foundPromo.maxUses);
      if (
        !foundPromo ||
        !foundPromo.active ||
        !hasRemainingUses ||
        (foundPromo.ownerCustomerId && foundPromo.ownerCustomerId !== req.customer.id)
      ) {
        res.status(400).json({ error: 'Промокод недействителен или исчерпан' });
        return;
      }
      promoDiscount = foundPromo.discountPercent / 100;
      appliedPromoRecord = foundPromo;
    }

    let appliedBonusReward: WheelRewardRecord | undefined;
    if (typeof wheelRewardId === 'string' && wheelRewardId.trim().length > 0) {
      const cleanRewardId = wheelRewardId.trim();
      const foundReward = store.wheelRewards.find(
        (r) =>
          r.id === cleanRewardId &&
          r.customerId === req.customer!.id &&
          r.kind === 'virts_bonus' &&
          r.status === 'available'
      );
      if (!foundReward || !foundReward.bonusVirts) {
        res.status(400).json({ error: 'Выбранный бонус Колеса Фортуны недоступен' });
        return;
      }
      appliedBonusReward = foundReward;
    }

    const computedPriceRub = Math.max(
      10,
      Math.round(basePriceRub * (1 - promoDiscount))
    );
    const cleanCurrency: 'RUB' | 'UAH' | 'USD' | 'EUR' =
      typeof currency === 'string' &&
      (currency === 'RUB' || currency === 'UAH' || currency === 'USD' || currency === 'EUR')
        ? currency
        : 'RUB';
    const cleanConvertedPrice = computeOrderConvertedPrice(computedPriceRub, cleanCurrency);
    const paymentGateway: PaymentGateway =
      cleanCurrency === 'UAH' || cleanCurrency === 'USD' || cleanCurrency === 'EUR'
        ? 'paypal'
        : 'cactuspay';

    let orderId = '';
    do {
      const num = crypto.randomInt(1020, 9999);
      orderId = `#RP-${num}`;
    } while (store.orders.some((o) => o.id === orderId));
    const expiresDate = new Date(Date.now() + 10 * 60 * 1000);

    if (appliedPromoRecord) {
      appliedPromoRecord.usedCount += 1;
      if (appliedPromoRecord.wheelRewardId) {
        const linkedReward = store.wheelRewards.find(
          (r) => r.id === appliedPromoRecord!.wheelRewardId
        );
        if (linkedReward) {
          linkedReward.status = 'used';
          linkedReward.usedOrderId = orderId;
        }
      }
    }

    if (appliedBonusReward) {
      appliedBonusReward.status = 'used';
      appliedBonusReward.usedOrderId = orderId;
    }

    const order: OrderRecord = {
      id: orderId,
      clientId: clientId ?? req.customer.id,
      customerId: req.customer.id,
      server,
      amount: cleanAmount,
      priceRub: computedPriceRub,
      orderType: starterPack ? 'starter_pack' : 'virts',
      ...(starterPack
        ? {
            starterPackTier: starterPack.tier,
            starterPackName: starterPack.name,
          }
        : {}),
      ...(appliedBonusReward?.bonusVirts
        ? {
            bonusVirts: appliedBonusReward.bonusVirts,
            wheelRewardId: appliedBonusReward.id,
          }
        : {}),
      paymentMethod: paymentMethod.trim(),
      paymentGateway,
      currency: cleanCurrency,
      convertedPrice: cleanConvertedPrice,
      ...(promoDiscount > 0 ? { promoCode: normalizedPromo } : {}),
      status: 'processing',
      expiresAt: expiresDate.toISOString(),
      createdAt: formatDateTime(),
    };
    store.orders.unshift(order);
    const orderTicket = ensureOrderTicket(store, order, false);
    saveStore(store);

    const { clientId: _c, customerId: _cid, ...safeOrder } = order;
    res.status(201).json({
      order: safeOrder,
      ticket: serializeTicketForViewer(store, orderTicket, req),
    });
  });

  app.post('/api/orders/:id/pay', attachOptionalAuth, async (req: AuthenticatedRequest, res) => {
    if (!req.customer && !req.user) {
      res.status(401).json({ error: 'Customer account sign-in required' });
      return;
    }
    const store = ensureStore();
    const order = store.orders.find((o) => {
      if (o.id !== req.params.id) return false;
      if (req.user) return true;
      return req.customer && o.customerId === req.customer.id;
    });
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (order.status === 'processing' && !order.expiresAt) {
      order.expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      saveStore(store);
    }

    if (
      order.status === 'expired' ||
      (order.status === 'processing' && order.expiresAt && new Date(order.expiresAt).getTime() <= Date.now())
    ) {
      order.status = 'expired';
      saveStore(store);
      const { clientId: _c, customerId: _cid, ...safeOrder } = order;
      res.status(400).json({
        error: 'Срок оплаты заказа истёк (10 минут). Заказ стал неактуальным.',
        order: safeOrder,
      });
      return;
    }

    if (order.status === 'completed') {
      const ticket = completeOrderAndCreateTicket(store, order);
      saveStore(store);
      const { clientId: _c, customerId: _cid, ...safeOrder } = order;
      const { clientId: _tc, customerId: _tcid, ...safeTicket } = ticket;
      res.json({ order: safeOrder, ticket: safeTicket, completed: true });
      return;
    }

    // Staff manual confirmation applies when confirming another customer's order
    if (req.user && (!req.customer || order.customerId !== req.customer.id)) {
      const ticket = completeOrderAndCreateTicket(store, order);
      saveStore(store);
      const { clientId: _c, customerId: _cid, ...safeOrder } = order;
      const { clientId: _tc, customerId: _tcid, ...safeTicket } = ticket;
      res.json({ order: safeOrder, ticket: safeTicket, completed: true });
      return;
    }

    const gateway = resolvePaymentGateway(order);
    if (gateway === 'paypal' && !isPayPalConfigured()) {
      res.status(503).json({
        error:
          'Оплата через PayPal ещё не настроена. Добавьте PAYPAL_CLIENT_ID и PAYPAL_CLIENT_SECRET в переменные окружения.',
      });
      return;
    }
    if (gateway === 'cactuspay' && !isCactusPayConfigured()) {
      res.status(503).json({
        error:
          'Платёжная касса CactusPay ещё не настроена. Добавьте CACTUSPAY_TOKEN в переменные окружения.',
      });
      return;
    }

    const checkGatewayStatus = async (targetOrder: OrderRecord) => {
      const targetGateway = resolvePaymentGateway(targetOrder);
      if (targetGateway === 'paypal') return checkPayPalStatus(targetOrder);
      return checkCactusPayStatus(targetOrder);
    };

    // Check existing gateway invoice status first
    if (order.paymentInvoiceId || order.paymentUrl) {
      try {
        const statusCheck = await checkGatewayStatus(order);
        if (statusCheck.paid) {
          const ticket = completeOrderAndCreateTicket(store, order);
          saveStore(store);
          const { clientId: _c, customerId: _cid, ...safeOrder } = order;
          const { clientId: _tc, customerId: _tcid, ...safeTicket } = ticket;
          res.json({ order: safeOrder, ticket: safeTicket, completed: true });
          return;
        }
      } catch {
        // ignore check failure and reuse/recreate URL
      }

      if (order.paymentUrl && isSafeHttpsUrl(order.paymentUrl)) {
        const { clientId: _c, customerId: _cid, ...safeOrder } = order;
        const expectedPayPal = gateway === 'paypal' ? getExpectedPayPalAmount(order) : null;
        res.json({
          payUrl: order.paymentUrl,
          order: safeOrder,
          completed: false,
          ...(gateway === 'paypal' && order.paymentInvoiceId
            ? {
                paypalOrderId: order.paymentInvoiceId,
                paypalCurrency: expectedPayPal?.currency,
                paypalAmount: expectedPayPal?.value,
                walletMode: detectPayPalWalletMode(order.paymentMethod),
              }
            : {}),
        });
        return;
      }
    }

    try {
      const appBaseUrl = getAppBaseUrl(req);
      const created =
        gateway === 'paypal'
          ? await createPayPalPayment(order, appBaseUrl)
          : await createCactusPayPayment(order, extractClientIp(req));

      if (created.ok && created.payUrl && isSafeHttpsUrl(created.payUrl)) {
        order.paymentGateway = gateway;
        order.paymentInvoiceId = created.invoiceId;
        order.paymentUrl = created.payUrl;
        saveStore(store);
        const { clientId: _c, customerId: _cid, ...safeOrder } = order;
        const expectedPayPal = gateway === 'paypal' ? getExpectedPayPalAmount(order) : null;
        res.json({
          payUrl: created.payUrl,
          order: safeOrder,
          completed: false,
          ...(gateway === 'paypal' && created.invoiceId
            ? {
                paypalOrderId: created.invoiceId,
                paypalCurrency: expectedPayPal?.currency,
                paypalAmount: expectedPayPal?.value,
                walletMode: detectPayPalWalletMode(order.paymentMethod),
              }
            : {}),
        });
        return;
      }

      res.status(502).json({
        error: created.error ?? 'Не удалось создать платёжную ссылку.',
      });
    } catch {
      res.status(502).json({
        error: 'Ошибка соединения с платёжной системой.',
      });
    }
  });

  app.post('/api/orders/:id/check-payment', attachOptionalAuth, async (req: AuthenticatedRequest, res) => {
    if (!req.customer && !req.user) {
      res.status(401).json({ error: 'Customer account sign-in required' });
      return;
    }
    const store = ensureStore();
    const order = store.orders.find((o) => {
      if (o.id !== req.params.id) return false;
      if (req.user) return true;
      return req.customer && o.customerId === req.customer.id;
    });
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (order.status === 'completed') {
      const ticket = completeOrderAndCreateTicket(store, order);
      saveStore(store);
      const { clientId: _c, customerId: _cid, ...safeOrder } = order;
      const { clientId: _tc, customerId: _tcid, ...safeTicket } = ticket;
      res.json({ paid: true, order: safeOrder, ticket: safeTicket });
      return;
    }

    if (order.status === 'expired') {
      const { clientId: _c, customerId: _cid, ...safeOrder } = order;
      res.json({ paid: false, state: 'expired', order: safeOrder });
      return;
    }

    const isPastDeadline = Boolean(
      order.expiresAt && new Date(order.expiresAt).getTime() <= Date.now()
    );

    if (!order.paymentInvoiceId && !order.paymentUrl) {
      if (isPastDeadline) {
        order.status = 'expired';
        saveStore(store);
        const { clientId: _c, customerId: _cid, ...safeOrder } = order;
        res.json({ paid: false, state: 'expired', order: safeOrder });
        return;
      }
      const { clientId: _c, customerId: _cid, ...safeOrder } = order;
      res.json({ paid: false, state: 'not_created', order: safeOrder });
      return;
    }

    try {
      const gateway = resolvePaymentGateway(order);
      const statusCheck =
        gateway === 'paypal'
          ? await checkPayPalStatus(order)
          : await checkCactusPayStatus(order);
      if (statusCheck.paid) {
        const ticket = completeOrderAndCreateTicket(store, order);
        saveStore(store);
        const { clientId: _c, customerId: _cid, ...safeOrder } = order;
        const { clientId: _tc, customerId: _tcid, ...safeTicket } = ticket;
        res.json({ paid: true, order: safeOrder, ticket: safeTicket });
        return;
      }
      if (isPastDeadline) {
        order.status = 'expired';
        saveStore(store);
        const { clientId: _c, customerId: _cid, ...safeOrder } = order;
        res.json({ paid: false, state: 'expired', order: safeOrder });
        return;
      }
      const { clientId: _c, customerId: _cid, ...safeOrder } = order;
      res.json({ paid: false, state: statusCheck.state, order: safeOrder });
    } catch {
      if (isPastDeadline) {
        order.status = 'expired';
        saveStore(store);
        const { clientId: _c, customerId: _cid, ...safeOrder } = order;
        res.json({ paid: false, state: 'expired', order: safeOrder });
        return;
      }
      const { clientId: _c, customerId: _cid, ...safeOrder } = order;
      res.json({ paid: false, state: 'check_error', order: safeOrder });
    }
  });

  const handleCactusPayCallback = async (req: Request, res: Response) => {
    if (!isCactusPayConfigured()) {
      res.status(503).type('text/plain').send('CactusPay is not configured');
      return;
    }

    const payload = {
      ...(req.query as Record<string, unknown>),
      ...((req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>),
    };

    const orderIdParam =
      typeof payload.order_id === 'string'
        ? payload.order_id.trim()
        : typeof payload.order_id === 'number'
          ? String(payload.order_id)
          : '';
    const txIdParam =
      typeof payload.id === 'string'
        ? payload.id.trim()
        : typeof payload.id === 'number'
          ? String(payload.id)
          : '';

    if (!orderIdParam && !txIdParam) {
      res.status(400).type('text/plain').send('Bad Request');
      return;
    }

    const store = ensureStore();
    const order = store.orders.find(
      (o) =>
        (orderIdParam &&
          (o.id === orderIdParam ||
            o.id === `#${orderIdParam}` ||
            getCactusPayOrderRef(o.id) === orderIdParam)) ||
        (txIdParam && o.paymentInvoiceId === txIdParam)
    );

    if (!order) {
      res.status(404).type('text/plain').send('Order not found');
      return;
    }

    if (order.status === 'completed') {
      res.status(200).type('text/plain').send('OK');
      return;
    }

    // Strictly verify payment status server-to-server via CactusPay ?method=get before completing
    try {
      const statusCheck = await checkCactusPayStatus(order);
      if (!statusCheck.paid) {
        res.status(403).type('text/plain').send('Payment not confirmed');
        return;
      }

      completeOrderAndCreateTicket(store, order);
      saveStore(store);
      res.status(200).type('text/plain').send('OK');
    } catch {
      res.status(502).type('text/plain').send('Verification error');
    }
  };

  app.post('/api/payments/cactuspay/callback', handleCactusPayCallback);
  app.get('/api/payments/cactuspay/callback', handleCactusPayCallback);

  // Public PayPal SDK client config (exposes only public clientId + env, never clientSecret)
  app.get('/api/payments/paypal/client-config', (_req, res) => {
    const cfg = getPayPalConfig();
    const isSandbox = (process.env.PAYPAL_ENV || '').trim().toLowerCase() === 'sandbox';
    res.json({
      configured: Boolean(cfg.clientId && cfg.clientSecret),
      clientId: cfg.clientId || null,
      env: isSandbox ? 'sandbox' : 'live',
    });
  });

  // Optional Apple Pay domain association verification file
  app.get('/.well-known/apple-developer-merchantid-domain-association', (_req, res) => {
    const content = (process.env.APPLE_PAY_DOMAIN_ASSOCIATION || '').trim();
    if (!content) {
      res.status(404).type('text/plain').send('Not configured');
      return;
    }
    res.type('text/plain').send(content);
  });

  // PayPal return URL after buyer approval -> server-side capture & safe relative redirect
  app.get('/api/payments/paypal/return', async (req: Request, res: Response) => {
    const orderIdParam = typeof req.query.orderId === 'string' ? req.query.orderId.trim() : '';
    const ppTokenParam = typeof req.query.token === 'string' ? req.query.token.trim() : '';

    if (!orderIdParam && !ppTokenParam) {
      res.redirect('/?payment=error');
      return;
    }

    const store = ensureStore();
    const order = store.orders.find(
      (o) =>
        (orderIdParam && o.id === orderIdParam) ||
        (ppTokenParam && o.paymentInvoiceId === ppTokenParam)
    );
    if (!order) {
      res.redirect('/?payment=not_found');
      return;
    }

    try {
      const statusCheck = await checkPayPalStatus(order);
      if (statusCheck.paid) {
        completeOrderAndCreateTicket(store, order);
        saveStore(store);
        res.redirect(`/?payment=success&orderId=${encodeURIComponent(order.id)}`);
        return;
      }
      res.redirect(`/?payment=pending&orderId=${encodeURIComponent(order.id)}`);
    } catch {
      res.redirect(`/?payment=error&orderId=${encodeURIComponent(order.id)}`);
    }
  });

  // Reviews
  app.get('/api/reviews', (_req, res) => {
    const store = ensureStore();
    res.json({
      reviews: store.reviews,
      ...(store.reviews.length > 0
        ? { reviewsBackupToken: sealReviewsBackup(store.reviews) }
        : {}),
    });
  });

  app.post('/api/reviews/restore', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    const { backupToken, reviews: rawReviews } = req.body as {
      backupToken?: unknown;
      reviews?: unknown;
    };

    const store = ensureStore();
    if (store.reviews.length > 0) {
      res.json({
        restored: false,
        reviews: store.reviews,
        reviewsBackupToken: sealReviewsBackup(store.reviews),
      });
      return;
    }

    let restoredList: ReviewRecord[] | null = null;
    if (typeof backupToken === 'string' && backupToken.trim()) {
      restoredList = unsealReviewsBackup(backupToken.trim());
    }

    if (
      !restoredList &&
      req.user &&
      (req.user.role === 'owner' || req.user.role === 'admin') &&
      Array.isArray(rawReviews)
    ) {
      restoredList = rawReviews
        .map(sanitizeReviewRecord)
        .filter((item): item is ReviewRecord => item !== null)
        .slice(0, 200);
    }

    if (!restoredList || restoredList.length === 0) {
      res.json({ restored: false, reviews: store.reviews });
      return;
    }

    store.reviews = restoredList;
    const reviewedIds = new Set(restoredList.map((r) => r.orderId));
    for (const order of store.orders) {
      if (reviewedIds.has(order.id)) {
        order.hasReviewed = true;
      }
    }
    saveStore(store);

    res.json({
      restored: true,
      reviews: store.reviews,
      reviewsBackupToken: sealReviewsBackup(store.reviews),
    });
  });

  app.post('/api/reviews', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    const clientId = getValidClientId(req);
    if (!clientId && !req.customer) {
      res.status(400).json({ error: 'Missing client identifier' });
      return;
    }

    const { orderId, rating, text } = req.body as {
      orderId?: unknown;
      rating?: unknown;
      text?: unknown;
    };

    if (
      typeof orderId !== 'string' ||
      typeof rating !== 'number' ||
      rating < 1 ||
      rating > 5 ||
      typeof text !== 'string' ||
      text.trim().length < 2 ||
      text.trim().length > 1000
    ) {
      res.status(400).json({ error: 'Invalid review data' });
      return;
    }

    const store = ensureStore();
    const order = store.orders.find((o) => {
      if (o.id !== orderId || o.status !== 'completed') return false;
      if (req.customer) return o.customerId === req.customer.id;
      return !o.customerId && o.clientId === clientId;
    });
    if (!order) {
      res.status(403).json({ error: 'Only paid orders can be reviewed' });
      return;
    }

    if (order.hasReviewed || store.reviews.some((r) => r.orderId === order.id)) {
      res.status(409).json({ error: 'Order already reviewed' });
      return;
    }
    order.hasReviewed = true;

    const amountK = Math.round(order.amount / 1000);
    const formattedAmount =
      order.orderType === 'starter_pack' && order.starterPackName
        ? order.starterPackName
        : amountK >= 1000
          ? `${(amountK / 1000).toString().replace('.', ',')}M виртов`
          : `${amountK}K виртов`;

    const review: ReviewRecord = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      orderId: order.id,
      author: req.customer ? `${req.customer.nickname} · ${order.server}` : order.server,
      rating: Math.round(rating),
      amountLabel: formattedAmount,
      text: text.trim(),
      createdAt: new Date().toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
    };

    store.reviews.unshift(review);
    saveStore(store);
    res.status(201).json({
      review,
      reviews: store.reviews,
      reviewsBackupToken: sealReviewsBackup(store.reviews),
    });
  });

  // Owner-only custom review creation (custom nickname, rating, volume, text)
  app.post('/api/reviews/custom', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || req.user.role !== 'owner') {
      res.status(403).json({ error: 'Только владелец может создавать пользовательские отзывы' });
      return;
    }

    const { author, server, orderId, rating, amountLabel, text } = req.body as {
      author?: unknown;
      server?: unknown;
      orderId?: unknown;
      rating?: unknown;
      amountLabel?: unknown;
      text?: unknown;
    };

    if (
      typeof author !== 'string' ||
      author.trim().length < 2 ||
      author.trim().length > 48 ||
      typeof rating !== 'number' ||
      !Number.isFinite(rating) ||
      rating < 1 ||
      rating > 5 ||
      typeof text !== 'string' ||
      text.trim().length < 2 ||
      text.trim().length > 1000
    ) {
      res.status(400).json({ error: 'Укажите никнейм (2–48 символов), оценку (1–5) и текст отзыва' });
      return;
    }

    const cleanAuthor = author.trim();
    const cleanServer = typeof server === 'string' ? server.trim().slice(0, 32) : '';
    const cleanOrderId =
      typeof orderId === 'string' && orderId.trim().length > 0
        ? orderId.trim().slice(0, 24)
        : `#RP-${crypto.randomInt(1020, 9999)}`;
    const cleanAmountLabel =
      typeof amountLabel === 'string' && amountLabel.trim().length > 0
        ? amountLabel.trim().slice(0, 40)
        : '1M виртов';

    const store = ensureStore();
    const review: ReviewRecord = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      orderId: cleanOrderId,
      author: cleanServer ? `${cleanAuthor} · ${cleanServer}` : cleanAuthor,
      rating: Math.round(rating),
      amountLabel: cleanAmountLabel,
      text: text.trim(),
      createdAt: new Date().toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
    };

    store.reviews.unshift(review);
    saveStore(store);
    res.status(201).json({
      review,
      reviews: store.reviews,
      reviewsBackupToken: sealReviewsBackup(store.reviews),
    });
  });

  // Owner & Admin reply to a review
  app.post('/api/reviews/:id/reply', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || (req.user.role !== 'owner' && req.user.role !== 'admin')) {
      res.status(403).json({ error: 'Отвечать на отзывы могут только владелец и администратор' });
      return;
    }

    const { text } = req.body as { text?: unknown };
    if (typeof text !== 'string' || text.trim().length < 1 || text.trim().length > 800) {
      res.status(400).json({ error: 'Введите текст ответа (до 800 символов)' });
      return;
    }

    const store = ensureStore();
    const review = store.reviews.find((r) => r.id === req.params.id);
    if (!review) {
      res.status(404).json({ error: 'Отзыв не найден' });
      return;
    }

    review.reply = {
      authorName: req.user.nickname,
      authorRole: req.user.role,
      text: text.trim(),
      createdAt: formatDateTime(),
    };
    saveStore(store);
    res.json({
      review,
      reviews: store.reviews,
      reviewsBackupToken: sealReviewsBackup(store.reviews),
    });
  });

  app.delete('/api/reviews/:id', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || (req.user.role !== 'owner' && req.user.role !== 'admin')) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    const reviewId = req.params.id;
    const store = ensureStore();
    const exists = store.reviews.some((r) => r.id === reviewId);
    if (!exists) {
      res.status(404).json({ error: 'Review not found' });
      return;
    }
    store.reviews = store.reviews.filter((r) => r.id !== reviewId);
    saveStore(store);
    res.json({
      ok: true,
      reviews: store.reviews,
      reviewsBackupToken: sealReviewsBackup(store.reviews),
    });
  });

  // Tickets (strictly visible only to ticket owner customer or staff+)
  app.get('/api/tickets', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    const store = ensureStore();
    if (hasStaffRole(req.user)) {
      const all = store.tickets.map((ticket) => serializeTicketForViewer(store, ticket, req));
      res.json({ tickets: all });
      return;
    }
    if (req.customer) {
      const mine = store.tickets
        .filter((t) => Boolean(t.customerId && t.customerId === req.customer!.id))
        .map((ticket) => serializeTicketForViewer(store, ticket, req));
      res.json({ tickets: mine });
      return;
    }

    res.json({ tickets: [] });
  });

  app.post('/api/tickets', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    if (!req.customer && !req.user) {
      res.status(401).json({ error: 'Customer account sign-in required' });
      return;
    }

    const clientId = getValidClientId(req);
    const { subject, category, orderId, priority, message, actAs } = req.body as {
      subject?: unknown;
      category?: unknown;
      orderId?: unknown;
      priority?: unknown;
      message?: unknown;
      actAs?: unknown;
    };

    if (
      typeof subject !== 'string' ||
      subject.trim().length < 2 ||
      subject.trim().length > 140 ||
      typeof category !== 'string' ||
      category.trim().length < 1 ||
      category.trim().length > 80 ||
      (priority !== 'normal' && priority !== 'urgent') ||
      typeof message !== 'string' ||
      message.trim().length < 1 ||
      message.trim().length > 2000
    ) {
      res.status(400).json({ error: 'Invalid ticket payload' });
      return;
    }

    const sendAsStaff =
      actAs === 'staff' ? Boolean(req.user) : actAs === 'customer' ? false : Boolean(req.user && !req.customer);
    if (actAs === 'staff' && !req.user) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    if (actAs === 'customer' && !req.customer) {
      res.status(401).json({ error: 'Customer account sign-in required' });
      return;
    }

    const cleanOrderId =
      typeof orderId === 'string' && orderId.trim().length > 0
        ? orderId.trim().slice(0, 32)
        : undefined;

    const store = ensureStore();
    let ticketId = '';
    do {
      const num = crypto.randomInt(1050, 9999);
      ticketId = `#TK-${num}`;
    } while (store.tickets.some((t) => t.id === ticketId));
    const nowFull = formatDateTime();
    const nowShort = formatNowShort();

    const ownerId = req.customer ? req.customer.id : req.user!.id;
    const authorName = sendAsStaff ? req.user!.nickname : req.customer!.nickname;

    const ticket: TicketRecord = {
      id: ticketId,
      clientId: clientId ?? ownerId,
      customerId: req.customer?.id,
      customerNickname: req.customer?.nickname,
      subject: subject.trim(),
      category: category.trim(),
      orderId: cleanOrderId,
      priority,
      status: 'open',
      createdAt: nowFull,
      updatedAt: nowFull,
      messages: [
        {
          id: `msg-${crypto.randomUUID().slice(0, 8)}`,
          sender: sendAsStaff ? 'support' : 'user',
          authorName,
          authorRole: sendAsStaff ? req.user?.role : undefined,
          text: message.trim(),
          createdAt: nowShort,
        },
      ],
    };

    store.tickets.unshift(ticket);
    saveStore(store);

    res.status(201).json({
      ticket: serializeTicketForViewer(store, ticket, req),
    });
  });

  app.post('/api/tickets/:id/messages', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user && !req.customer) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { text, actAs } = req.body as { text?: unknown; actAs?: unknown };
    if (typeof text !== 'string' || text.trim().length < 1 || text.trim().length > 2000) {
      res.status(400).json({ error: 'Invalid message' });
      return;
    }

    const store = ensureStore();
    const ticket = store.tickets.find((t) => t.id === req.params.id);
    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found' });
      return;
    }

    const isStaffUser = hasStaffRole(req.user);
    const isOwnerCustomer = Boolean(req.customer && ticket.customerId && ticket.customerId === req.customer.id);

    if (!isStaffUser && !isOwnerCustomer) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    if (actAs === 'staff' && !isStaffUser) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    if (actAs === 'customer' && !isOwnerCustomer) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const sendAsStaff =
      actAs === 'customer' ? false : actAs === 'staff' ? true : isStaffUser;

    const nowFull = formatDateTime();
    const nowShort = formatNowShort();

    if (sendAsStaff && req.user) {
      ticket.messages.push({
        id: `msg-${crypto.randomUUID().slice(0, 8)}`,
        sender: 'support',
        authorName: req.user.nickname,
        authorRole: req.user.role,
        text: text.trim(),
        createdAt: nowShort,
      });
      if (ticket.status === 'open') {
        ticket.status = 'in_progress';
      }
    } else if (req.customer) {
      if (ticket.status === 'closed') {
        res.status(403).json({ error: 'Тикет закрыт. Повторно открыть закрытый тикет может только персонал' });
        return;
      }
      ticket.messages.push({
        id: `msg-${crypto.randomUUID().slice(0, 8)}`,
        sender: 'user',
        authorName: req.customer.nickname,
        text: text.trim(),
        createdAt: nowShort,
      });
    }

    ticket.updatedAt = nowFull;
    saveStore(store);

    res.json({
      ticket: serializeTicketForViewer(store, ticket, req),
    });
  });

  app.post('/api/tickets/:id/mark-paid', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || (req.user.role !== 'owner' && req.user.role !== 'admin')) {
      res.status(403).json({ error: 'Подтверждать оплату в тикете могут только владелец и администратор' });
      return;
    }

    const store = ensureStore();
    const ticket = store.tickets.find((t) => t.id === req.params.id);
    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found' });
      return;
    }

    const normalizedOrderId = ticket.orderId?.trim().toLowerCase();
    const linkedOrder = normalizedOrderId
      ? store.orders.find((o) => o.id.toLowerCase() === normalizedOrderId)
      : undefined;

    const alreadyCompleted =
      Boolean(ticket.orderPaid) && (!linkedOrder || linkedOrder.status === 'completed');

    if (alreadyCompleted) {
      const safeOrder = linkedOrder
        ? (({ clientId: _c, customerId: _cid, ...rest }) => rest)(linkedOrder)
        : undefined;
      res.json({
        ok: true,
        alreadyPaid: true,
        ticket: serializeTicketForViewer(store, ticket, req),
        ...(safeOrder ? { order: safeOrder } : {}),
      });
      return;
    }

    if (linkedOrder) {
      linkedOrder.status = 'completed';
      grantWheelBonusSpinForOrder(store, linkedOrder);
    }
    ticket.orderPaid = true;
    if (ticket.status === 'open') {
      ticket.status = 'in_progress';
    }
    const nowFull = formatDateTime();
    const nowShort = formatNowShort();
    ticket.messages.push({
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      sender: 'support',
      authorName: req.user.nickname,
      authorRole: req.user.role,
      text: linkedOrder
        ? linkedOrder.orderType === 'starter_pack' && linkedOrder.starterPackName
          ? `Оплата заказа ${linkedOrder.id} (${linkedOrder.starterPackName}) подтверждена. Переходим к выдаче комплекта.`
          : `Оплата заказа ${linkedOrder.id} подтверждена. Переходим к выдаче виртов.`
        : ticket.orderId
          ? `Оплата по заказу ${ticket.orderId} подтверждена. Переходим к выдаче.`
          : 'Оплата по заказу подтверждена. Переходим к выдаче.',
      createdAt: nowShort,
    });
    ticket.updatedAt = nowFull;
    saveStore(store);

    const safeOrder = linkedOrder
      ? (({ clientId: _c, customerId: _cid, ...rest }) => rest)(linkedOrder)
      : undefined;

    res.json({
      ok: true,
      ticket: serializeTicketForViewer(store, ticket, req),
      ...(safeOrder ? { order: safeOrder } : {}),
    });
  });

  app.patch('/api/tickets/:id/status', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user && !req.customer) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const { status } = req.body as { status?: unknown };
    if (status !== 'open' && status !== 'in_progress' && status !== 'closed') {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    const store = ensureStore();
    const ticket = store.tickets.find((t) => t.id === req.params.id);
    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found' });
      return;
    }

    if (!hasStaffRole(req.user)) {
      const ownsTicket = Boolean(req.customer && ticket.customerId && ticket.customerId === req.customer.id);
      if (!ownsTicket) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
      if (status !== 'closed' || ticket.status === 'closed') {
        res.status(403).json({ error: 'Повторно открывать закрытые тикеты может только персонал' });
        return;
      }
    }

    ticket.status = status;
    ticket.updatedAt = formatDateTime();
    saveStore(store);

    res.json({
      ticket: serializeTicketForViewer(store, ticket, req),
    });
  });

  app.delete('/api/orders/:id', attachOptionalAuth, (req: AuthenticatedRequest, res) => {
    if (!req.customer && !req.user) {
      res.status(401).json({ error: 'Customer account sign-in required' });
      return;
    }
    const orderId = req.params.id;
    const store = ensureStore();
    const idx = store.orders.findIndex((o) => {
      if (o.id !== orderId) return false;
      if (req.user) return true;
      return req.customer && o.customerId === req.customer.id;
    });
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    const targetOrder = store.orders[idx];
    if (!req.user && targetOrder.status === 'completed') {
      res.status(400).json({ error: 'Оплаченный заказ нельзя удалить' });
      return;
    }
    store.orders.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true, deletedId: orderId });
  });

  app.delete('/api/tickets/:id', requireStaffAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user || req.user.role !== 'owner') {
      res.status(403).json({ error: 'Удалять тикеты может только владелец' });
      return;
    }
    const ticketId = req.params.id;
    const store = ensureStore();
    const exists = store.tickets.some((t) => t.id === ticketId);
    if (!exists) {
      res.status(404).json({ error: 'Ticket not found' });
      return;
    }
    store.tickets = store.tickets.filter((t) => t.id !== ticketId);
    saveStore(store);
    res.json({ ok: true, deletedId: ticketId });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RobPay server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
