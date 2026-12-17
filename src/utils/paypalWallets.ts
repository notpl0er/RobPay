export interface PayPalClientConfig {
  configured: boolean;
  clientId: string | null;
  env: 'sandbox' | 'live';
}

export interface PayPalGooglePayConfig {
  allowedPaymentMethods: unknown[];
  merchantInfo?: {
    merchantId?: string;
    merchantName?: string;
  };
  apiVersion?: number;
  apiVersionMinor?: number;
  isEligible?: boolean;
}

export interface PayPalApplePayConfig {
  isEligible: boolean;
  countryCode?: string;
  merchantCapabilities?: string[];
  supportedNetworks?: string[];
}

export interface PayPalSdkNamespace {
  Googlepay?: () => {
    config: () => Promise<PayPalGooglePayConfig>;
    confirmOrder: (payload: {
      orderId: string;
      paymentMethodData: unknown;
    }) => Promise<{ status: string }>;
    initiatePayerAction?: (payload: { orderId: string }) => Promise<unknown>;
  };
  Applepay?: () => {
    config: () => Promise<PayPalApplePayConfig>;
    validateMerchant: (payload: {
      validationUrl: string;
      displayName?: string;
    }) => Promise<{ merchantSession: unknown }>;
    confirmOrder: (payload: {
      orderId: string;
      token: unknown;
      billingContact?: unknown;
      shippingContact?: unknown;
    }) => Promise<{ status?: string }>;
  };
}

export interface GooglePaymentsClientInstance {
  isReadyToPay: (request: Record<string, unknown>) => Promise<{ result: boolean }>;
  createButton: (options: {
    onClick: () => void;
    buttonColor?: 'default' | 'black' | 'white';
    buttonType?: 'pay' | 'buy' | 'checkout' | 'short' | 'plain';
    buttonRadius?: number;
    buttonSizeMode?: 'static' | 'fill';
  }) => HTMLElement;
  loadPaymentData: (request: Record<string, unknown>) => Promise<{
    paymentMethodData: unknown;
  }>;
}

export interface ApplePaySessionInstance {
  begin: () => void;
  abort: () => void;
  completeMerchantValidation: (merchantSession: unknown) => void;
  completePayment: (status: number) => void;
  onvalidatemerchant: ((event: { validationURL: string }) => void) | null;
  onpaymentauthorized:
    | ((event: {
        payment: {
          token: unknown;
          billingContact?: unknown;
        };
      }) => void)
    | null;
  oncancel: (() => void) | null;
}

export interface ApplePaySessionConstructor {
  new (version: number, paymentRequest: Record<string, unknown>): ApplePaySessionInstance;
  canMakePayments: () => boolean;
  STATUS_SUCCESS: number;
  STATUS_FAILURE: number;
}

declare global {
  interface Window {
    paypal?: PayPalSdkNamespace;
    google?: {
      payments?: {
        api?: {
          PaymentsClient: new (config: Record<string, unknown>) => GooglePaymentsClientInstance;
        };
      };
    };
    ApplePaySession?: ApplePaySessionConstructor;
  }
}

let cachedPayPalConfig: PayPalClientConfig | null = null;
let loadedPayPalCurrency: string | null = null;
let loadedPayPalClientId: string | null = null;

export async function fetchPayPalClientConfig(): Promise<PayPalClientConfig> {
  if (cachedPayPalConfig?.configured && cachedPayPalConfig.clientId) {
    return cachedPayPalConfig;
  }
  const res = await fetch('/api/payments/paypal/client-config', {
    credentials: 'same-origin',
  });
  if (!res.ok) {
    return { configured: false, clientId: null, env: 'live' };
  }
  const data = (await res.json()) as Partial<PayPalClientConfig>;
  const normalized: PayPalClientConfig = {
    configured: Boolean(data.configured && data.clientId),
    clientId: typeof data.clientId === 'string' && data.clientId ? data.clientId : null,
    env: data.env === 'sandbox' ? 'sandbox' : 'live',
  };
  if (normalized.configured) {
    cachedPayPalConfig = normalized;
  }
  return normalized;
}

function loadScriptOnce(id: string, src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(id) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === '1') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.id = id;
    script.src = src;
    script.async = true;
    script.onload = () => {
      script.dataset.loaded = '1';
      resolve();
    };
    script.onerror = () => {
      script.remove();
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(script);
  });
}

export async function loadPayPalWalletSdk(
  clientId: string,
  currency: 'USD' | 'EUR'
): Promise<PayPalSdkNamespace> {
  const existing = document.getElementById('robpay-paypal-sdk') as HTMLScriptElement | null;
  if (
    existing &&
    (loadedPayPalCurrency !== currency || loadedPayPalClientId !== clientId)
  ) {
    existing.remove();
    delete window.paypal;
    loadedPayPalCurrency = null;
    loadedPayPalClientId = null;
  }

  const src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(
    clientId
  )}&currency=${encodeURIComponent(
    currency
  )}&components=buttons,googlepay,applepay&intent=capture`;

  await loadScriptOnce('robpay-paypal-sdk', src);
  loadedPayPalCurrency = currency;
  loadedPayPalClientId = clientId;

  if (!window.paypal) {
    throw new Error('PayPal SDK did not initialize');
  }
  return window.paypal;
}

export async function loadGooglePayScript(): Promise<void> {
  if (window.google?.payments?.api?.PaymentsClient) return;
  await loadScriptOnce('robpay-google-pay-sdk', 'https://pay.google.com/gp/p/js/pay.js');
}

export async function loadApplePayScript(): Promise<void> {
  await loadScriptOnce(
    'robpay-apple-pay-sdk',
    'https://applepay.cdn-apple.com/jsapi/1.latest/apple-pay-sdk.js'
  );
}
