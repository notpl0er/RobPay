import { LangCode } from '../types';

export type CurrencyCode = 'RUB' | 'UAH' | 'USD' | 'EUR';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number;
  flag: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  RUB: { code: 'RUB', symbol: '₽', rate: 1, flag: '🇷🇺' },
  UAH: { code: 'UAH', symbol: '₴', rate: 0.54, flag: '🇺🇦' },
  USD: { code: 'USD', symbol: '$', rate: 0.012, flag: '🇺🇸' },
  EUR: { code: 'EUR', symbol: '€', rate: 0.011, flag: '🇪🇺' },
};

export function getCurrencyForLang(lang: LangCode): CurrencyCode {
  switch (lang) {
    case 'UA':
      return 'UAH';
    case 'EN':
      return 'USD';
    case 'FR':
    case 'DE':
      return 'EUR';
    case 'RU':
    default:
      return 'RUB';
  }
}

export function getLocaleForLang(lang: LangCode): string {
  switch (lang) {
    case 'UA':
      return 'uk-UA';
    case 'EN':
      return 'en-US';
    case 'FR':
      return 'fr-FR';
    case 'DE':
      return 'de-DE';
    case 'RU':
    default:
      return 'ru-RU';
  }
}

export function convertRubAmount(priceRub: number, currency: CurrencyCode): number {
  if (currency === 'RUB') {
    return Math.round(priceRub);
  }
  const rate = CURRENCIES[currency].rate;
  return Math.max(1, Math.round(priceRub * rate * 10) / 10);
}

export function formatCurrencyAmount(
  amount: number,
  currency: CurrencyCode,
  lang: LangCode
): string {
  const locale = getLocaleForLang(lang);
  if (currency === 'RUB') {
    return `${Math.round(amount).toLocaleString('ru-RU')} ₽`;
  }
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  const formattedNumber = amount.toLocaleString(locale, {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
  const symbol = CURRENCIES[currency].symbol;
  if (
    (currency === 'EUR' && (lang === 'FR' || lang === 'DE')) ||
    (currency === 'UAH' && (lang === 'UA' || lang === 'RU'))
  ) {
    return `${formattedNumber} ${symbol}`;
  }
  return `${symbol}${formattedNumber}`;
}

export function formatRubPriceForLang(priceRub: number, lang: LangCode): string {
  const targetCurrency = getCurrencyForLang(lang);
  const converted = convertRubAmount(priceRub, targetCurrency);
  return formatCurrencyAmount(converted, targetCurrency, lang);
}

export function formatOrderDisplayPrice(
  order: { priceRub: number; currency?: string; convertedPrice?: number },
  lang: LangCode
): string {
  if (
    order.currency &&
    order.currency !== 'RUB' &&
    order.currency in CURRENCIES &&
    typeof order.convertedPrice === 'number'
  ) {
    return formatCurrencyAmount(
      order.convertedPrice,
      order.currency as CurrencyCode,
      lang
    );
  }
  return formatRubPriceForLang(order.priceRub, lang);
}
