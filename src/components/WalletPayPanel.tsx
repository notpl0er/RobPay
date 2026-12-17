import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import {
  fetchPayPalClientConfig,
  loadApplePayScript,
  loadGooglePayScript,
  loadPayPalWalletSdk,
} from '../utils/paypalWallets';

interface WalletPayPanelProps {
  walletMode: 'applepay' | 'googlepay';
  orderId: string;
  paypalOrderId: string;
  paypalCurrency: 'USD' | 'EUR';
  paypalAmount: number;
  fallbackPayUrl?: string | null;
  expiresAtMs?: number | null;
  onCheckPayment: (orderId: string) => Promise<{ paid: boolean; state?: string } | void>;
  onPaid: () => void;
}

function isSafeHttpsUrl(raw: string | null | undefined): raw is string {
  if (!raw || typeof raw !== 'string') return false;
  try {
    return new URL(raw).protocol === 'https:';
  } catch {
    return false;
  }
}

export default function WalletPayPanel({
  walletMode,
  orderId,
  paypalOrderId,
  paypalCurrency,
  paypalAmount,
  fallbackPayUrl,
  expiresAtMs,
  onCheckPayment,
  onPaid,
}: WalletPayPanelProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [initializing, setInitializing] = useState<boolean>(true);
  const [processing, setProcessing] = useState<boolean>(false);
  const [checkingPayment, setCheckingPayment] = useState<boolean>(false);
  const [walletReady, setWalletReady] = useState<boolean>(false);
  const [unavailableReason, setUnavailableReason] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [paymentSucceeded, setPaymentSucceeded] = useState<boolean>(false);

  const googleButtonRef = useRef<HTMLDivElement>(null);
  const appleConfigRef = useRef<{
    countryCode: string;
    merchantCapabilities: string[];
    supportedNetworks: string[];
  } | null>(null);
  const onCheckPaymentRef = useRef(onCheckPayment);
  const onPaidRef = useRef(onPaid);

  useEffect(() => {
    onCheckPaymentRef.current = onCheckPayment;
    onPaidRef.current = onPaid;
  }, [onCheckPayment, onPaid]);

  useEffect(() => {
    if (!expiresAtMs) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [expiresAtMs]);

  const inIframe = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  useEffect(() => {
    let cancelled = false;
    setInitializing(true);
    setWalletReady(false);
    setUnavailableReason('');
    setStatusMessage('');

    const setupWallet = async () => {
      try {
        const clientCfg = await fetchPayPalClientConfig();
        if (cancelled) return;
        if (!clientCfg.configured || !clientCfg.clientId) {
          setUnavailableReason('PayPal Client ID не настроен на сервере.');
          return;
        }

        const paypalSdk = await loadPayPalWalletSdk(clientCfg.clientId, paypalCurrency);
        if (cancelled) return;

        if (walletMode === 'googlepay') {
          await loadGooglePayScript();
          if (cancelled) return;

          const PaymentsClient = window.google?.payments?.api?.PaymentsClient;
          const googlepayFactory = paypalSdk.Googlepay;
          if (!PaymentsClient || !googlepayFactory) {
            setUnavailableReason('Google Pay недоступен в текущем браузере.');
            return;
          }

          const googlepay = googlepayFactory();
          const gpConfig = await googlepay.config();
          if (cancelled) return;

          if (gpConfig.isEligible === false || !Array.isArray(gpConfig.allowedPaymentMethods)) {
            setUnavailableReason(
              'Google Pay не активирован для этого PayPal аккаунта. Вы можете завершить оплату через PayPal.'
            );
            return;
          }

          const paymentsClient = new PaymentsClient({
            environment: clientCfg.env === 'sandbox' ? 'TEST' : 'PRODUCTION',
            paymentDataCallbacks: {
              onPaymentAuthorized: async (paymentData: { paymentMethodData: unknown }) => {
                try {
                  setProcessing(true);
                  setStatusMessage('');
                  const confirmRes = await googlepay.confirmOrder({
                    orderId: paypalOrderId,
                    paymentMethodData: paymentData.paymentMethodData,
                  });

                  if (confirmRes.status === 'PAYER_ACTION_REQUIRED' && googlepay.initiatePayerAction) {
                    await googlepay.initiatePayerAction({ orderId: paypalOrderId });
                  }

                  const verified = await onCheckPaymentRef.current(orderId);
                  if (verified && verified.paid) {
                    setPaymentSucceeded(true);
                    onPaidRef.current();
                    return { transactionState: 'SUCCESS' };
                  }

                  setStatusMessage(
                    'Платёж авторизован. Нажмите «Проверить оплату» для завершения зачисления.'
                  );
                  return { transactionState: 'SUCCESS' };
                } catch (err) {
                  const message =
                    err instanceof Error && err.message
                      ? err.message
                      : 'Не удалось подтвердить платёж Google Pay.';
                  setStatusMessage(message);
                  return {
                    transactionState: 'ERROR',
                    error: {
                      intent: 'PAYMENT_AUTHORIZATION',
                      message,
                      reason: 'PAYMENT_DATA_INVALID',
                    },
                  };
                } finally {
                  setProcessing(false);
                }
              },
            },
          });

          const readyRes = await paymentsClient.isReadyToPay({
            apiVersion: 2,
            apiVersionMinor: 0,
            allowedPaymentMethods: gpConfig.allowedPaymentMethods,
          });
          if (cancelled) return;

          if (!readyRes.result) {
            setUnavailableReason(
              inIframe
                ? 'Google Pay ограничен внутри встроенного окна. Откройте оплату в отдельной вкладке или оплатите через PayPal.'
                : 'Google Pay недоступен в этом браузере или в нём не добавлена карта. Вы можете оплатить через PayPal.'
            );
            return;
          }

          const btn = paymentsClient.createButton({
            buttonColor: 'black',
            buttonType: 'pay',
            buttonRadius: 4,
            buttonSizeMode: 'fill',
            onClick: () => {
              setStatusMessage('');
              const paymentDataRequest = {
                apiVersion: 2,
                apiVersionMinor: 0,
                allowedPaymentMethods: gpConfig.allowedPaymentMethods,
                transactionInfo: {
                  totalPriceStatus: 'FINAL',
                  totalPrice: paypalAmount.toFixed(2),
                  currencyCode: paypalCurrency,
                },
                merchantInfo: gpConfig.merchantInfo ?? { merchantName: 'RobPay' },
                callbackIntents: ['PAYMENT_AUTHORIZATION'],
              };

              void paymentsClient.loadPaymentData(paymentDataRequest).catch((err: unknown) => {
                const code =
                  err && typeof err === 'object' && 'statusCode' in err
                    ? String((err as { statusCode?: unknown }).statusCode)
                    : '';
                if (code === 'CANCELED') {
                  return;
                }
                setStatusMessage(
                  inIframe
                    ? 'Браузер заблокировал окно Google Pay внутри превью. Откройте оплату в новой вкладке.'
                    : 'Не удалось открыть окно Google Pay. Попробуйте в новой вкладке или через PayPal.'
                );
              });
            },
          });

          if (googleButtonRef.current) {
            googleButtonRef.current.replaceChildren(btn);
            setWalletReady(true);
          }
          return;
        }

        // Apple Pay setup
        await loadApplePayScript().catch(() => undefined);
        if (cancelled) return;

        const applepayFactory = paypalSdk.Applepay;
        if (!applepayFactory) {
          setUnavailableReason('Компонент Apple Pay не поддерживается для текущего PayPal аккаунта.');
          return;
        }

        const applepay = applepayFactory();
        const apConfig = await applepay.config();
        if (cancelled) return;

        if (!apConfig.isEligible) {
          setUnavailableReason(
            'Apple Pay не активирован для этого PayPal аккаунта (нужна верификация домена в PayPal Dashboard).'
          );
          return;
        }

        if (typeof window.ApplePaySession === 'undefined' || !window.ApplePaySession.canMakePayments()) {
          setUnavailableReason(
            inIframe
              ? 'Apple Pay нельзя запустить внутри встроенного окна. Откройте оплату в новой вкладке Safari на iPhone, iPad или Mac.'
              : 'Apple Pay работает только в Safari на устройствах Apple (iPhone, iPad, Mac) с привязанной картой.'
          );
          return;
        }

        appleConfigRef.current = {
          countryCode: apConfig.countryCode || 'US',
          merchantCapabilities: apConfig.merchantCapabilities || ['supports3DS'],
          supportedNetworks: apConfig.supportedNetworks || ['visa', 'masterCard', 'amex'],
        };
        setWalletReady(true);
      } catch (err) {
        if (cancelled) return;
        setUnavailableReason(
          err instanceof Error && err.message
            ? err.message
            : 'Не удалось инициализировать Apple Pay / Google Pay.'
        );
      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    };

    void setupWallet();

    return () => {
      cancelled = true;
    };
  }, [walletMode, orderId, paypalOrderId, paypalCurrency, paypalAmount, inIframe]);

  const handleApplePayClick = () => {
    const ApplePayCtor = window.ApplePaySession;
    const applepayFactory = window.paypal?.Applepay;
    const apCfg = appleConfigRef.current;
    if (!ApplePayCtor || !applepayFactory || !apCfg) {
      setStatusMessage('Apple Pay недоступен на этом устройстве или в этом браузере.');
      return;
    }

    setStatusMessage('');
    const applepay = applepayFactory();

    try {
      const session = new ApplePayCtor(4, {
        countryCode: apCfg.countryCode,
        currencyCode: paypalCurrency,
        merchantCapabilities: apCfg.merchantCapabilities,
        supportedNetworks: apCfg.supportedNetworks,
        total: {
          label: `RobPay ${orderId}`,
          amount: paypalAmount.toFixed(2),
          type: 'final',
        },
      });

      session.onvalidatemerchant = async (event) => {
        try {
          const result = await applepay.validateMerchant({
            validationUrl: event.validationURL,
            displayName: 'RobPay',
          });
          session.completeMerchantValidation(result.merchantSession);
        } catch {
          session.abort();
          setStatusMessage(
            'Не удалось пройти проверку домена Apple Pay. Убедитесь, что домен подтверждён в PayPal Dashboard.'
          );
        }
      };

      session.onpaymentauthorized = async (event) => {
        try {
          setProcessing(true);
          await applepay.confirmOrder({
            orderId: paypalOrderId,
            token: event.payment.token,
            billingContact: event.payment.billingContact,
          });
          const verified = await onCheckPaymentRef.current(orderId);
          if (verified && verified.paid) {
            session.completePayment(ApplePayCtor.STATUS_SUCCESS);
            setPaymentSucceeded(true);
            onPaidRef.current();
          } else {
            session.completePayment(ApplePayCtor.STATUS_FAILURE);
            setStatusMessage('Не удалось завершить списание Apple Pay. Нажмите «Проверить оплату».');
          }
        } catch {
          session.completePayment(ApplePayCtor.STATUS_FAILURE);
          setStatusMessage('Ошибка при подтверждении оплаты Apple Pay.');
        } finally {
          setProcessing(false);
        }
      };

      session.oncancel = () => {
        setProcessing(false);
      };

      session.begin();
    } catch {
      setStatusMessage(
        inIframe
          ? 'Safari заблокировал Apple Pay во встроенном окне. Откройте оплату в отдельной вкладке.'
          : 'Не удалось запустить окно Apple Pay.'
      );
    }
  };

  const handleManualVerify = async () => {
    if (checkingPayment) return;
    setCheckingPayment(true);
    setStatusMessage('');
    try {
      const res = await onCheckPayment(orderId);
      if (res && res.paid) {
        setPaymentSucceeded(true);
        onPaid();
      } else {
        setStatusMessage('Оплата ещё не поступила. Завершите платёж и повторите проверку.');
      }
    } finally {
      setCheckingPayment(false);
    }
  };

  const standaloneWalletUrl = `/?walletPay=1&orderId=${encodeURIComponent(
    orderId
  )}&method=${walletMode}`;
  const safeFallbackUrl = isSafeHttpsUrl(fallbackPayUrl) ? fallbackPayUrl : null;
  const walletLabel = walletMode === 'applepay' ? 'Apple Pay' : 'Google Pay';

  return (
    <div className="bg-[#B4FF00]/10 border border-[#B4FF00]/45 rounded-sm p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-[#B4FF00] uppercase tracking-wider">
          {walletLabel} · {orderId} · {paypalAmount.toFixed(2)} {paypalCurrency}
        </div>
        {expiresAtMs && (
          <span className="inline-flex items-center gap-1 font-[var(--font-mono)] text-xs font-semibold text-amber-300 tabular-nums">
            <Clock className="w-3 h-3" />
            <span>
              {(() => {
                const remSec = Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000));
                const m = Math.floor(remSec / 60);
                const s = remSec % 60;
                return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
              })()}
            </span>
          </span>
        )}
      </div>

      {paymentSucceeded ? (
        <div className="flex items-center gap-2 text-xs text-[#B4FF00] font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Оплата подтверждена! Заказ выполнен.</span>
        </div>
      ) : (
        <>
          {initializing && (
            <div className="flex items-center gap-2 text-xs text-[#B4B9C2] py-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#B4FF00]" />
              <span>Подготовка {walletLabel}...</span>
            </div>
          )}

          {walletMode === 'googlepay' && (
            <div
              ref={googleButtonRef}
              className={walletReady ? 'min-h-[42px] w-full overflow-hidden rounded-sm' : 'hidden'}
            />
          )}

          {walletMode === 'applepay' && walletReady && (
            <button
              type="button"
              disabled={processing}
              onClick={handleApplePayClick}
              className="w-full h-[44px] rounded-sm bg-black hover:bg-[#141414] border border-white/25 text-white font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {processing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                  </svg>
                  <span>Pay</span>
                </>
              )}
            </button>
          )}

          {unavailableReason && (
            <div className="flex items-start gap-2 text-[11px] text-amber-200/90 bg-[#141519]/80 border border-amber-400/25 rounded-sm p-2.5 leading-snug">
              <AlertCircle className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
              <span>{unavailableReason}</span>
            </div>
          )}

          {statusMessage && (
            <p className="text-[11px] text-amber-300 leading-snug">{statusMessage}</p>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            {inIframe && (
              <a
                href={standaloneWalletUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2 px-3 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>Открыть {walletLabel} в новой вкладке</span>
              </a>
            )}

            {safeFallbackUrl && (!walletReady || unavailableReason) && (
              <a
                href={safeFallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2 px-3 rounded-sm bg-[#23262E] hover:bg-[#2F333E] text-[#F4F5F7] text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>Оплатить через PayPal</span>
              </a>
            )}

            <button
              type="button"
              disabled={checkingPayment}
              onClick={() => void handleManualVerify()}
              className="py-2 px-3 rounded-sm bg-[#23262E] hover:bg-[#2F333E] disabled:opacity-50 text-[#F4F5F7] text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw
                className={`w-3.5 h-3.5 ${checkingPayment ? 'animate-spin text-[#B4FF00]' : ''}`}
              />
              <span>{checkingPayment ? 'Проверка...' : 'Проверить оплату'}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
