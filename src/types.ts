export type LangCode = 'RU' | 'UA' | 'EN' | 'FR' | 'DE';

export type NavSection = 'home' | 'purchases' | 'wheel' | 'support' | 'reviews' | 'about' | 'account';

export type StaffRole = 'owner' | 'admin' | 'staff';

export type AssignableRole = StaffRole | 'user';

export interface StaffUser {
  id: string;
  login: string;
  nickname: string;
  role: StaffRole;
  createdAt?: string;
}

export interface CustomerUser {
  id: string;
  login: string;
  nickname: string;
  email?: string;
  emailVerified?: boolean;
  role?: StaffRole;
  defaultServer?: string;
  createdAt: string;
}

export interface RoleManagedUser {
  id: string;
  login: string;
  nickname: string;
  role?: StaffRole;
  createdAt: string;
}

export interface PromoCodeItem {
  id: string;
  code: string;
  discountPercent: number;
  active: boolean;
  maxUses?: number | null;
  usedCount: number;
  createdAt: string;
}

export type OrderStatus = 'completed' | 'processing' | 'expired';

export interface Order {
  id: string;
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

export type WheelPrizeKind = 'discount' | 'virts_bonus' | 'extra_spin';

export interface WheelPrizeConfig {
  id: string;
  kind: WheelPrizeKind;
  shortLabel: string;
  title: string;
  subtitle: string;
  discountPercent?: number;
  bonusVirts?: number;
  extraSpins?: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface WheelReward {
  id: string;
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

export interface WheelRecentWinner {
  id: string;
  nickname: string;
  prizeTitle: string;
  shortLabel: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  createdAt: string;
}

export interface WheelStateResponse {
  prizes: WheelPrizeConfig[];
  canSpin: boolean;
  bonusSpins: number;
  nextFreeSpinAt: number | null;
  rewards: WheelReward[];
  recentWinners: WheelRecentWinner[];
}

export type TicketStatus = 'open' | 'in_progress' | 'closed';
export type TicketPriority = 'normal' | 'urgent';

export interface TicketMessage {
  id: string;
  sender: 'user' | 'support';
  authorName: string;
  authorRole?: StaffRole;
  text: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  customerNickname?: string;
  isOwnTicket?: boolean;
  orderPaid?: boolean;
  subject: string;
  category: string;
  orderId?: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
}

export interface ReviewReply {
  authorName: string;
  authorRole: StaffRole;
  text: string;
  createdAt: string;
}

export interface Review {
  id: string;
  orderId: string;
  author: string;
  rating: number;
  amountLabel: string;
  text: string;
  createdAt: string;
  reply?: ReviewReply;
}
