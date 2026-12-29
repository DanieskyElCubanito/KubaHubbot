import React, { useRef, useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';

const kubaBorder = '1px solid rgba(56, 189, 248, 0.28)';
const kubaGrad = 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)';
const hubSurface = 'linear-gradient(145deg, #0D1520 0%, #132030 100%)';
const DEFAULT_CUP_RATE = 300;

const formatVaultDisplay = (val) => {
  const n = Number(val || 0);
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (Math.abs(n) >= 100_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  return Math.floor(n).toLocaleString('en-US');
};

const formatCupDisplay = (val) => {
  const n = Number(val || 0);
  if (!Number.isFinite(n)) return '0.00';
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const normalizeDigits = (val) => String(val || '').replace(/\D/g, '');

const isValidCubaMobile = (digits) => /^[56]\d{7}$/.test(digits);

const styles = {
  container: { color: '#F1F5F9', paddingBottom: '24px' },
  title: {
    fontSize: '18px',
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    margin: '6px 0 18px 0',
    color: '#F1F5F9'
  },
  dualCard: {
    flex: 1,
    minWidth: 0,
    background: hubSurface,
    border: kubaBorder,
    borderRadius: '18px',
    padding: '16px 12px',
    textAlign: 'center',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
  },
  card: {
    background: hubSurface,
    border: kubaBorder,
    borderRadius: '18px',
    padding: '18px',
    marginBottom: '14px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
  },
  kubaBtn: {
    width: '100%',
    padding: '14px 16px',
    background: kubaGrad,
    color: '#070C12',
    border: '1px solid rgba(56, 189, 248, 0.55)',
    borderRadius: '12px',
    fontWeight: '800',
    fontSize: '13px',
    letterSpacing: '0.5px',
    cursor: 'pointer',
    textTransform: 'uppercase',
    boxShadow: '0 6px 18px rgba(2, 132, 199, 0.3)'
  },
  input: {
    width: '100%',
    background: '#090F17',
    border: kubaBorder,
    borderRadius: '12px',
    padding: '13px 14px',
    fontSize: '14px',
    color: '#F1F5F9',
    outline: 'none',
    boxSizing: 'border-box',
    marginBottom: '14px',
    fontWeight: '600'
  },
  label: {
    fontSize: '11px',
    color: '#94A3B8',
    fontWeight: '700',
    display: 'block',
    marginBottom: '7px',
    textTransform: 'uppercase',
    letterSpacing: '0.6px'
  },
  tabContainer: {
    display: 'flex',
    gap: '8px',
    marginBottom: '16px',
    background: '#090F17',
    padding: '5px',
    borderRadius: '14px',
    border: kubaBorder
  },
  tabBtn: (active) => ({
    flex: 1,
    padding: '11px 10px',
    borderRadius: '10px',
    fontWeight: '800',
    fontSize: '12px',
    border: active ? '1px solid rgba(56, 189, 248, 0.55)' : '1px solid transparent',
    cursor: 'pointer',
    background: active ? kubaGrad : 'transparent',
    color: active ? '#070C12' : '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: '0.4px'
  }),
  choiceBtn: (active) => ({
    flex: 1,
    padding: '10px 8px',
    borderRadius: '11px',
    border: kubaBorder,
    background: active ? kubaGrad : '#090F17',
    color: active ? '#070C12' : '#94A3B8',
    fontWeight: '800',
    fontSize: '11px',
    cursor: 'pointer',
    textTransform: 'uppercase'
  })
};

export default function WalletTab({ userData, setUserData, t, appConfig }) {
  const [activeTab, setActiveTab] = useState('withdraw');
  const [withdrawMethod, setWithdrawMethod] = useState('ton'); // 'ton' | 'cup'
  const [cupChannel, setCupChannel] = useState('mitransfer'); // 'mitransfer' | 'card'
  const [withdrawAddress, setWithdrawAddress] = useState(userData?.saved_wallet || '');
  const [cupDestination, setCupDestination] = useState('');
  const [confirmMobile, setConfirmMobile] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const panelRate = Number(
    appConfig?.cup_rate ??
      userData?.cup_rate ??
      userData?.cup_price ??
      DEFAULT_CUP_RATE
  );

  const panelMinCup = Number(
    appConfig?.min_withdraw_cup ??
      userData?.min_withdraw_cup ??
      500
  );

  const [minWithdrawalCup, setMinWithdrawalCup] = useState(panelMinCup);
  const [cupRate, setCupRate] = useState(panelRate);
  const [reqs, setReqs] = useState({ referrals: 0, ads: 0 });
  const [playingAd, setPlayingAd] = useState(false);

  const [rechargeAmount, setRechargeAmount] = useState(10);
  const [rechargeMethod, setRechargeMethod] = useState('gram');
  const [checkoutView, setCheckoutView] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [tempWallet, setTempWallet] = useState('');
  const [intentId, setIntentId] = useState(null);
  const [liveGramUsd, setLiveGramUsd] = useState(null);

  const apiHeaders = {
    'Content-Type': 'application/json',
    'X-Telegram-Init-Data': WebApp.initData || ''
  };

  const tr = (key, fallback, vars = {}) => {
    const raw = typeof t === 'function' ? t(key) : null;
    let text = !raw || raw === key ? fallback : raw;
    Object.entries(vars).forEach(([name, value]) => {
      text = text.split(`{${name}}`).join(String(value));
    });
    return text;
  };

  useEffect(() => {
    setCupRate(panelRate);
  }, [panelRate]);

  useEffect(() => {
    setMinWithdrawalCup(panelMinCup);
  }, [panelMinCup]);

  useEffect(() => {
    try {
      const preferred = localStorage.getItem('preferred_wallet_tab');
      if (preferred === 'deposit' || preferred === 'withdraw') {
        setActiveTab(preferred);
        localStorage.removeItem('preferred_wallet_tab');
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!window.showGiga) {
      const script = document.createElement('script');
      script.src = 'https://ad.gigapub.tech/script?id=8567';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const fetchReqs = async () => {
      try {
        const res = await fetch('/api', {
          method: 'POST',
          headers: apiHeaders,
          body: JSON.stringify({ action: 'get-withdrawal-reqs' })
        });
        const data = await res.json();
        if (isMounted && data.success) {
          setReqs({ referrals: data.referrals ?? 0, ads: data.ads ?? 0 });
          if (data.saved_wallet) setWithdrawAddress(data.saved_wallet);
          if (data.min_withdraw_cup != null && Number(data.min_withdraw_cup) > 0) {
            setMinWithdrawalCup(Number(data.min_withdraw_cup));
          } else if (data.min_withdrawal != null && Number(data.min_withdrawal) > 0) {
            setMinWithdrawalCup(Number((Number(data.min_withdrawal) * (Number(data.cup_rate) || cupRate)).toFixed(2)));
          }
          if (Number(data.cup_rate) > 0) {
            setCupRate(Number(data.cup_rate));
          }
        }
      } catch (e) {
        console.error('Error cargando requisitos', e);
      }
    };
    if (activeTab === 'withdraw') fetchReqs();
    return () => {
      isMounted = false;
    };
  }, [activeTab, cupRate]);

  useEffect(() => {
    let isMounted = true;
    fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'get-gram-price' }) })
      .then((r) => r.json())
      .then((data) => {
        if (isMounted && data.success) setLiveGramUsd(data.price);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const balanceUSDT = Number(userData?.balance || 0);
  const cupBalance =
    userData?.balance_cup !== undefined
      ? Number(userData.balance_cup || 0)
      : Number((balanceUSDT * cupRate).toFixed(2));

  const depositBalanceUsdt = Number(userData?.deposit_balance || 0);
  const creditVaultCup = Number((depositBalanceUsdt * cupRate).toFixed(2));

  const numericRecharge = Number(rechargeAmount) || 0;
  const gramRechargePrice = liveGramUsd ? (numericRecharge / liveGramUsd).toFixed(2) : '—';

  const numericWithdrawCup = Number(withdrawAmount) || 0;
  const grossCup = numericWithdrawCup;
  const [rules, setRules] = useState(null);
  useEffect(() => {
    fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'get-rules' }) })
      .then((r) => r.json())
      .then((d) => {
        if (!d.success) return;
        setRules(d.rules);
        setMinWithdrawalCup(d.rules.min_withdraw_cup);
      })
      .catch(() => {});
  }, []);
  const feePct = withdrawMethod !== 'cup' ? (rules?.fee_gram_pct || 0)
    : cupChannel === 'card' ? (rules?.fee_card_pct || 0) : (rules?.fee_mitransfer_pct || 0);
  const cupFee = grossCup * feePct / 100;
  const netCup = Math.max(0, grossCup - cupFee);

  const handleWatchProgressAd = () => {
    if (!window.showGiga) return toast.error(tr('bank_err_unstable', 'Conexión de red inestable.'));
    setPlayingAd(true);

    window
      .showGiga()
      .then(async () => {
        try {
          const res = await fetch('/api', {
            method: 'POST',
            headers: apiHeaders,
            body: JSON.stringify({ action: 'watch-ad-progress' })
          });
          const data = await res.json();
          if (data.success) {
            toast.success(tr('bank_msg_mission_ok', 'Misión de red validada'));
            setReqs((prev) => ({
              ...prev,
              ads: typeof data.ads === 'number' ? data.ads : Math.min(prev.ads + 1, 5)
            }));
          } else {
            toast.error(data.error || tr('bank_err_validation', 'Fallo al procesar validación.'));
          }
        } catch {
          toast.error(tr('bank_msg_conn_error', 'Error de conexión.'));
        } finally {
          setPlayingAd(false);
        }
      })
      .catch(() => {
        toast.error(tr('bank_err_cancelled', 'Transmisión cancelada.'));
        setPlayingAd(false);
      });
  };

  const handleWithdraw = async () => {
    let cleanDestination = '';
    let cleanMobile = '';

    if (withdrawMethod === 'ton') {
      cleanDestination = withdrawAddress.trim();
      if (!cleanDestination) return toast.error(tr('bank_err_wallet_empty', 'Ingresa tu billetera TON.'));
      if (cleanDestination.length < 20) return toast.error(tr('bank_err_wallet_invalid', 'Billetera TON inválida.'));
    } else {
      cleanDestination = normalizeDigits(cupDestination);
      if (cupChannel === 'mitransfer') {
        if (!isValidCubaMobile(cleanDestination)) {
          return toast.error('El monedero MiTransfer debe tener 8 dígitos y empezar con 5 o 6.');
        }
      } else {
        if (!/^\d{16}$/.test(cleanDestination)) {
          return toast.error('La tarjeta debe tener 16 dígitos.');
        }
        cleanMobile = normalizeDigits(confirmMobile);
        if (cleanMobile && !isValidCubaMobile(cleanMobile)) {
          return toast.error('El móvil de Cuba debe tener 8 dígitos y empezar con 5 o 6 (sin +53).');
        }
      }
    }

    const amountCup = Number(withdrawAmount);
    if (!minWithdrawalCup || minWithdrawalCup <= 0) {
      return toast.error(tr('bank_err_loading_min', 'Cargando el mínimo de retiro, inténtalo de nuevo.'));
    }
    if (!amountCup || amountCup < minWithdrawalCup) {
      return toast.error(
        tr('bank_err_min_withdraw', 'El retiro mínimo es de {min} $CUP.', { min: minWithdrawalCup })
      );
    }
    if (amountCup > cupBalance) {
      return toast.error(tr('bank_err_insufficient', 'Saldo insuficiente.'));
    }

    if (withdrawMethod === 'cup' && grossCup > 0 && grossCup <= cupFee) {
      return toast.error('El monto en $CUP es menor o igual a la comisión del método.');
    }

    if (reqs.referrals < 5 && reqs.ads < 5) {
      return toast.error(tr('bank_req_error', 'Debes cumplir uno de los requisitos (5 Referidos o 5 Misiones de red).'));
    }

    setIsWithdrawing(true);
    const tid = toast.loading(tr('bank_msg_processing', 'Autorizando retiro en KubaHub...'));
    const usdtAmount = cupRate > 0 ? amountCup / cupRate : 0;

    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'request-withdrawal',
          method: withdrawMethod,
          cupMethod: withdrawMethod === 'cup' ? cupChannel : null,
          address: cleanDestination,
          confirm_mobile: withdrawMethod === 'cup' && cupChannel === 'card' && cleanMobile ? cleanMobile : null,
          amount_cup: amountCup,
          amount: usdtAmount
        })
      });
      const data = await res.json();

      if (data.success) {
        toast.success(data.message || tr('bank_msg_success', 'Retiro en proceso de liquidación.'), { id: tid, duration: 4000 });
        if (data.balance !== undefined || data.balance_cup !== undefined) {
          setUserData((prev) => ({
            ...prev,
            balance: data.balance !== undefined ? data.balance : prev.balance,
            balance_cup: data.balance_cup !== undefined ? data.balance_cup : prev.balance_cup,
            saved_wallet: withdrawMethod === 'ton' ? cleanDestination : prev.saved_wallet
          }));
        }
        setWithdrawAmount('');
        setConfirmMobile('');
        if (withdrawMethod === 'cup') setCupDestination('');
      } else {
        toast.error(data.error || tr('bank_msg_error', 'Fallo en transacción.'), { id: tid, duration: 4000 });
      }
    } catch {
      toast.error(tr('bank_msg_conn_error', 'Error de red.'), { id: tid });
    } finally {
      setIsWithdrawing(false);
    }
  };

  const handleStartRecharge = async () => {
    if (numericRecharge <= 0) return toast.error(tr('bank_err_amount', 'Monto inválido.'));
    if (rechargeMethod !== 'usdt' && !liveGramUsd) return toast.error('Sin cotización de GRAM. Vuelve a abrir la billetera.');
    setIsGenerating(true);
    const tid = toast.loading(tr('bank_msg_generating', 'Configurando pasarela...'));

    try {
      const actionRoute = rechargeMethod === 'usdt' ? 'generate-usdt-wallet' : 'generate-payment-wallet';
      const amountToSend = rechargeMethod === 'usdt' ? numericRecharge : gramRechargePrice;

      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: actionRoute, packageId: 0, price: amountToSend, clicks: numericRecharge })
      });
      const data = await res.json();

      if (data.success && data.wallet) {
        setTempWallet(data.wallet);
        setIntentId(data.intentId);
        toast.dismiss(tid);
        setCheckoutView(true);
      } else {
        throw new Error(data.error || tr('bank_err_server_wallet', 'Fallo al generar contrato.'));
      }
    } catch (e) {
      toast.error(e.message || tr('bank_err_gateway', 'Servidor inaccesible.'), { id: tid, duration: 5000 });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyWallet = (wallet) => {
    navigator.clipboard?.writeText(wallet);
    toast.success(tr('bank_msg_copied', 'Copiado exitosamente.'));
  };

  const openTonkeeper = () => {
    try {
      WebApp.openLink(`ton://transfer/${tempWallet}?amount=${Math.floor(gramRechargePrice * 1e9)}`);
    } catch {
      toast.error(tr('bank_err_not_installed', 'App no detectada.'));
    }
  };

  const handleVerifyPayment = async () => {
    const verifyRoute = rechargeMethod === 'usdt' ? 'verify-usdt-payment' : 'verify-crypto-payment';

    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: verifyRoute, intentId, clicks: numericRecharge })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(tr('bank_msg_deposit_ok', 'Liquidación de ${amount} acreditada en Bóveda.', { amount: numericRecharge }));
        if (data.deposit_balance !== undefined) {
          setUserData((prev) => ({ ...prev, deposit_balance: data.deposit_balance }));
        }
        setCheckoutView(false);
        setTempWallet('');
        setIntentId(null);
      }
    } catch {
      // Todavía no ha llegado: se vuelve a comprobar solo
    }
  };
  // Comprueba el pago cada 15 segundos mientras la orden está en pantalla
  const verifyRef = useRef(null);
  verifyRef.current = handleVerifyPayment;
  useEffect(() => {
    if (!intentId) return;
    let busy = false;
    const timer = setInterval(async () => {
      if (busy) return;
      busy = true;
      await verifyRef.current();
      busy = false;
    }, 15000);
    return () => clearInterval(timer);
  }, [intentId]);


  const cancelCheckout = () => {
    setCheckoutView(false);
    setIntentId(null);
    setTempWallet('');
  };

  const walletIsLocked = withdrawMethod === 'ton' && !!userData?.saved_wallet;
  const reqMet = reqs.referrals >= 5 || reqs.ads >= 5;

  return (
    <div style={styles.container} className="fade-in">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#0D1520',
            color: '#F1F5F9',
            border: kubaBorder
          }
        }}
      />

      <h2 style={styles.title}>{tr('bank_title', 'Bóveda • KubaHub')}</h2>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
        <div style={styles.dualCard}>
          <div style={{ fontSize: '10px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {tr('bank_cup_sack', 'SALDO RETIRABLE')}
          </div>
          <div style={{ fontSize: '19px', fontWeight: '900', color: '#38BDF8', margin: '6px 0 3px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {formatCupDisplay(cupBalance)} $CUP
          </div>
          <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '600' }}>
            {tr('bank_withdrawable', 'Retiros en Cripto y CUP')}
          </div>
        </div>

        <div style={styles.dualCard}>
          <div style={{ fontSize: '10px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {tr('bank_vault_usdt', 'FONDOS DE CAMPAÑA')}
          </div>
          <div style={{ fontSize: '19px', fontWeight: '900', color: '#F1F5F9', margin: '6px 0 3px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {formatVaultDisplay(creditVaultCup)} $CUP
          </div>
          <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '600' }}>
            {tr('bank_only_ads', `~${depositBalanceUsdt.toFixed(2)} USD Bóveda`)}
          </div>
        </div>
      </div>

      <div
        style={{
          ...styles.card,
          padding: '12px 14px',
          marginBottom: '14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px'
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ color: '#F1F5F9', fontSize: '13px', fontWeight: '700' }}>
            {tr('bank_live_title', 'Auditoría Pública')}
          </div>
          <div style={{ color: '#94A3B8', fontSize: '11px', marginTop: '2px' }}>
            {tr('bank_live_desc', 'Registro de retiros procesados')}
          </div>
        </div>
        <button
          type="button"
          onClick={() => WebApp.openTelegramLink('https://t.me/PagosEnCrypto')}
          style={{
            background: '#090F17',
            color: '#38BDF8',
            border: kubaBorder,
            borderRadius: '10px',
            padding: '8px 12px',
            fontWeight: '700',
            fontSize: '11px',
            cursor: 'pointer',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap'
          }}
        >
          {tr('bank_live_btn', 'VER CANAL')}
        </button>
      </div>

      <div style={styles.tabContainer}>
        <button type="button" onClick={() => setActiveTab('withdraw')} style={styles.tabBtn(activeTab === 'withdraw')}>
          {tr('bank_tab_withdraw', 'SOLICITAR RETIRO')}
        </button>
        <button type="button" onClick={() => setActiveTab('deposit')} style={styles.tabBtn(activeTab === 'deposit')}>
          {tr('bank_tab_deposit', 'DEPOSITAR BÓVEDA')}
        </button>
      </div>

      {/* 1. VISTA SOLICITAR RETIRO */}
      {activeTab === 'withdraw' && (
        <div className="fade-in" style={styles.card}>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ margin: 0, color: '#F1F5F9', fontSize: '15px', fontWeight: '800', letterSpacing: '0.5px' }}>
              {tr('bank_wd_title', 'EXTRACCIÓN DE ACTIVOS')}
            </h3>
            {minWithdrawalCup > 0 && (
              <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>
                {tr('bank_wd_min', 'Mínimo de retiro: {min} $CUP', { min: minWithdrawalCup })}
              </div>
            )}
          </div>

          <label style={styles.label}>Método de Retiro</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
            <button type="button" onClick={() => setWithdrawMethod('ton')} style={styles.choiceBtn(withdrawMethod === 'ton')}>
              CRIPTO (TON)
            </button>
            <button type="button" onClick={() => setWithdrawMethod('cup')} style={styles.choiceBtn(withdrawMethod === 'cup')}>
              CUP
            </button>
          </div>

          {withdrawMethod === 'ton' ? (
            <>
              <label style={styles.label}>{tr('bank_wd_address_label', 'Billetera TON Destino')}</label>
              <input
                style={{
                  ...styles.input,
                  background: walletIsLocked ? '#070C12' : '#090F17',
                  color: walletIsLocked ? '#94A3B8' : '#F1F5F9'
                }}
                placeholder={tr('bank_wd_address_placeholder', 'UQDgJUo4Ycvd9Q...')}
                value={withdrawAddress}
                onChange={(e) => !walletIsLocked && setWithdrawAddress(e.target.value)}
                disabled={walletIsLocked}
              />
              {walletIsLocked && (
                <div style={{ color: '#38BDF8', fontSize: '11px', fontWeight: '600', marginTop: '-8px', marginBottom: '14px' }}>
                  {tr('bank_wd_locked', 'Dirección bloqueada por seguridad. Contacta a soporte para cambios.')}
                </div>
              )}
            </>
          ) : (
            <>
              <label style={styles.label}>Destino en CUP</label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                <button
                  type="button"
                  onClick={() => setCupChannel('mitransfer')}
                  style={styles.choiceBtn(cupChannel === 'mitransfer')}
                >
                  Monedero MiTransfer
                </button>
                <button
                  type="button"
                  onClick={() => setCupChannel('card')}
                  style={styles.choiceBtn(cupChannel === 'card')}
                >
                  Tarjeta
                </button>
              </div>

              <label style={styles.label}>
                {cupChannel === 'mitransfer'
                  ? 'Número de Monedero (8 dígitos, inicia en 5 o 6)'
                  : 'Número de Tarjeta (16 dígitos)'}
              </label>
              <input
                type="text"
                inputMode={cupChannel === 'mitransfer' ? 'numeric' : 'text'}
                style={styles.input}
                placeholder={cupChannel === 'mitransfer' ? '52038338 o 64512309' : '9204 1299 7003 3272'}
                value={cupDestination}
                onChange={(e) => setCupDestination(e.target.value)}
              />

              {cupChannel === 'card' && (
                <>
                  <label style={styles.label}>Móvil a confirmar (opcional — 8 dígitos, inicia en 5 o 6)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    style={styles.input}
                    placeholder="Ej: 52345678 (sin +53)"
                    value={confirmMobile}
                    onChange={(e) => setConfirmMobile(normalizeDigits(e.target.value))}
                  />
                </>
              )}
            </>
          )}

          <label style={styles.label}>{tr('bank_wd_amount_label', 'Monto a retirar ($CUP)')}</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
            <input
              type="text"
              inputMode="decimal"
              style={{ ...styles.input, marginBottom: 0, flex: 1 }}
              placeholder={minWithdrawalCup ? String(minWithdrawalCup) : '0'}
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value.replace(',', '.'))}
            />
            <button
              type="button"
              onClick={() => setWithdrawAmount(String(cupBalance))}
              style={{
                background: '#090F17',
                border: kubaBorder,
                color: '#38BDF8',
                borderRadius: '12px',
                padding: '0 16px',
                fontWeight: '800',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              {tr('bank_btn_max', 'MÁX')}
            </button>
          </div>

          {withdrawMethod !== 'cup' && feePct > 0 && grossCup > 0 && (
            <div style={{ fontSize: 12, color: '#94A3B8', margin: '8px 0' }}>
              Comisión {feePct}%: {cupFee.toFixed(2)} CUP · Recibes el equivalente a <strong style={{ color: '#38BDF8' }}>{netCup.toFixed(2)} CUP</strong> en GRAM
            </div>
          )}

          {withdrawMethod === 'cup' && (
            <div
              style={{
                background: '#090F17',
                border: kubaBorder,
                borderRadius: '14px',
                padding: '12px 14px',
                marginBottom: '16px',
                fontSize: '12px',
                color: '#94A3B8'
              }}
            >
              {cupRate > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span>Tasa actual:</span>
                  <strong style={{ color: '#F1F5F9' }}>1 USD = {cupRate.toLocaleString('en-US')} $CUP</strong>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>Comisión ({feePct}%):</span>
                <strong style={{ color: '#38BDF8' }}>{cupFee.toFixed(2)} CUP</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(56, 189, 248, 0.18)', paddingTop: '6px' }}>
                <span>A recibir:</span>
                <strong style={{ color: '#38BDF8', fontSize: '13px' }}>{netCup.toFixed(2)} CUP</strong>
              </div>
            </div>
          )}

          <div
            style={{
              background: '#090F17',
              border: kubaBorder,
              borderRadius: '14px',
              padding: '14px',
              marginBottom: '18px'
            }}
          >
            <h4 style={{ color: '#F1F5F9', margin: '0 0 12px 0', fontSize: '12px', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.5px' }}>
              {tr('bank_req_title', 'Control de Seguridad (Elige uno)')}
            </h4>

            <div style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#F1F5F9', fontWeight: '600', marginBottom: '6px' }}>
                <div>
                  <div>{tr('bank_req_opt1', 'Opción 1: Reclutar Referidos')}</div>
                  <div style={{ fontSize: '10px', color: '#94A3B8' }}>{tr('bank_req_opt1_desc', '(Deben ser usuarios activos)')}</div>
                </div>
                <span style={{ color: reqs.referrals >= 5 ? '#38BDF8' : '#94A3B8', fontWeight: '800' }}>
                  {reqs.referrals} / 5
                </span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(56, 189, 248, 0.12)', borderRadius: '999px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.min((reqs.referrals / 5) * 100, 100)}%`,
                    height: '100%',
                    background: kubaGrad
                  }}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#F1F5F9', fontWeight: '600', marginBottom: '6px' }}>
                <span>{tr('bank_req_opt2', 'Opción 2: Tareas de Red (Diarias)')}</span>
                <span style={{ color: reqs.ads >= 5 ? '#38BDF8' : '#94A3B8', fontWeight: '800' }}>
                  {reqs.ads} / 5
                </span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(56, 189, 248, 0.12)', borderRadius: '999px', overflow: 'hidden', marginBottom: '12px' }}>
                <div
                  style={{
                    width: `${Math.min((reqs.ads / 5) * 100, 100)}%`,
                    height: '100%',
                    background: kubaGrad
                  }}
                />
              </div>
              <button
                type="button"
                onClick={handleWatchProgressAd}
                disabled={playingAd || reqMet}
                style={{
                  width: '100%',
                  background: '#0D1520',
                  color: '#F1F5F9',
                  border: kubaBorder,
                  borderRadius: '11px',
                  padding: '10px',
                  fontWeight: '700',
                  fontSize: '11px',
                  cursor: reqMet ? 'not-allowed' : 'pointer',
                  opacity: reqMet ? 0.45 : 1
                }}
              >
                {playingAd ? tr('bank_req_btn_loading', 'CONECTANDO...') : tr('bank_req_btn_watch', 'EJECUTAR MISIÓN DE RED')}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleWithdraw}
            disabled={isWithdrawing}
            style={{ ...styles.kubaBtn, opacity: !reqMet ? 0.5 : 1 }}
          >
            {isWithdrawing ? tr('bank_btn_processing', 'PROCESANDO...') : tr('bank_btn_withdraw', 'AUTORIZAR RETIRO')}
          </button>
        </div>
      )}

      {/* 2. VISTA DEPOSITAR BÓVEDA */}
      {activeTab === 'deposit' && (
        <div className="fade-in" style={styles.card}>
          {checkoutView ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#F1F5F9', textTransform: 'uppercase' }}>
                  {tr('bank_dp_secure_title', 'Pasarela de Liquidez')}
                </h3>
                <button
                  type="button"
                  onClick={cancelCheckout}
                  style={{ background: '#090F17', border: kubaBorder, borderRadius: '9px', width: '30px', height: '30px', color: '#94A3B8', fontWeight: '800', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>

              {rechargeMethod === 'gram' ? (
                <>
                  <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase' }}>
                      {tr('bank_dp_send_exact', 'Cotización TON: ${price}', { price: liveGramUsd ?? '…' })}
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '900', color: '#38BDF8', margin: '6px 0' }}>
                      {gramRechargePrice} GRAM
                    </div>
                    <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                      {tr('bank_dp_to_generated', 'Dirección inteligente de contrato:')}
                    </div>
                  </div>
                  <div style={{ background: '#090F17', padding: '14px', borderRadius: '12px', border: kubaBorder, wordBreak: 'break-all', textAlign: 'center', fontFamily: 'monospace', fontSize: '12px', marginBottom: '16px', color: '#F1F5F9' }}>
                    {tempWallet}
                  </div>
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
                    <button type="button" onClick={() => copyWallet(tempWallet)} style={{ flex: 1, padding: '12px', background: '#090F17', color: '#F1F5F9', border: kubaBorder, borderRadius: '12px', fontWeight: '700', fontSize: '12px', cursor: 'pointer' }}>
                      {tr('bank_btn_copy', 'COPIAR')}
                    </button>
                    <button type="button" onClick={openTonkeeper} style={{ ...styles.kubaBtn, flex: 1, padding: '12px' }}>
                      {tr('bank_btn_tonkeeper', 'TONKEEPER')}
                    </button>
                  </div>
                  <div style={{ width: '100%', padding: 13, textAlign: 'center', fontSize: 12, color: '#38BDF8' }}>⏳ Esperando tu pago. Se acredita solo.</div>
                </>
              ) : (
                <>
                  <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase' }}>
                      {tr('bank_dp_send_bsc', 'Red (BSC / BEP20)')}
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '900', color: '#38BDF8', margin: '6px 0' }}>
                      ${numericRecharge.toFixed(2)} USDT
                    </div>
                    <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                      {tr('bank_dp_to_derived', 'Dirección de Bóveda Asignada:')}
                    </div>
                  </div>
                  <div style={{ background: '#090F17', padding: '14px', borderRadius: '12px', border: kubaBorder, wordBreak: 'break-all', textAlign: 'center', fontFamily: 'monospace', fontSize: '12px', marginBottom: '14px', color: '#F1F5F9' }}>
                    {tempWallet}
                  </div>
                  <button type="button" onClick={() => copyWallet(tempWallet)} style={{ width: '100%', padding: '12px', background: '#090F17', color: '#F1F5F9', border: kubaBorder, borderRadius: '12px', fontWeight: '700', fontSize: '12px', cursor: 'pointer', marginBottom: '14px' }}>
                    {tr('bank_btn_copy', 'COPIAR')}
                  </button>
                  <div style={{ width: '100%', padding: 13, textAlign: 'center', fontSize: 12, color: '#38BDF8' }}>⏳ Esperando tu pago. Se acredita solo.</div>
                </>
              )}
            </div>
          ) : (
            <div>
              <div style={{ background: '#090F17', border: kubaBorder, borderRadius: '14px', padding: '14px', marginBottom: '18px', textAlign: 'center' }}>
                <h4 style={{ margin: '0 0 6px 0', color: '#38BDF8', fontSize: '13px', fontWeight: '800', textTransform: 'uppercase' }}>
                  {tr('bank_promo_title', 'Inyección de Capital')}
                </h4>
                <p style={{ color: '#94A3B8', fontSize: '12px', margin: 0, lineHeight: '1.45' }}>
                  {tr('bank_promo_desc', 'Añade liquidez a tu bóveda en KubaHub para lanzar campañas y escalar tu alcance.')}{' '}
                  <strong style={{ color: '#F1F5F9' }}>{tr('bank_promo_highlight', '¡Sin límites de crecimiento!')}</strong>
                </p>
              </div>

              <h3 style={{ margin: '0 0 12px 0', color: '#F1F5F9', fontSize: '14px', fontWeight: '800' }}>
                {tr('bank_dp_title', 'Monto a Inyectar (USDT)')}
              </h3>

              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <button
                  type="button"
                  onClick={() => setRechargeAmount((p) => Math.max(0.5, Number((Number(p) - 1).toFixed(2))))}
                  style={{ width: '44px', background: '#090F17', color: '#38BDF8', border: kubaBorder, borderRadius: '12px', fontWeight: '900', fontSize: '18px', cursor: 'pointer' }}
                >
                  -
                </button>

                <input
                  type="text"
                  inputMode="decimal"
                  style={{ ...styles.input, marginBottom: 0, textAlign: 'center', fontSize: '18px', fontWeight: '900', color: '#38BDF8' }}
                  value={rechargeAmount}
                  onChange={(e) => setRechargeAmount(e.target.value.replace(',', '.'))}
                />

                <button
                  type="button"
                  onClick={() => setRechargeAmount((p) => Number((Number(p) + 1).toFixed(2)))}
                  style={{ width: '44px', background: '#090F17', color: '#38BDF8', border: kubaBorder, borderRadius: '12px', fontWeight: '900', fontSize: '18px', cursor: 'pointer' }}
                >
                  +
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '18px' }}>
                {[10, 25, 50, 100].map((preset) => {
                  const active = numericRecharge === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setRechargeAmount(preset)}
                      style={{
                        padding: '10px 4px',
                        background: active ? kubaGrad : '#090F17',
                        border: kubaBorder,
                        color: active ? '#070C12' : '#F1F5F9',
                        borderRadius: '10px',
                        fontWeight: '800',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      ${preset}
                    </button>
                  );
                })}
              </div>

              <label style={styles.label}>{tr('bank_dp_method_label', 'Red de Liquidación')}</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '18px' }}>
                <button
                  type="button"
                  onClick={() => setRechargeMethod('gram')}
                  style={{
                    padding: '12px 10px',
                    borderRadius: '12px',
                    border: kubaBorder,
                    background: rechargeMethod === 'gram' ? kubaGrad : '#090F17',
                    color: rechargeMethod === 'gram' ? '#070C12' : '#94A3B8',
                    fontWeight: '800',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  {tr('bank_dp_method_gram', 'GRAM (TON)')}
                </button>
                <button
                  type="button"
                  onClick={() => setRechargeMethod('usdt')}
                  style={{
                    padding: '12px 10px',
                    borderRadius: '12px',
                    border: kubaBorder,
                    background: rechargeMethod === 'usdt' ? kubaGrad : '#090F17',
                    color: rechargeMethod === 'usdt' ? '#070C12' : '#94A3B8',
                    fontWeight: '800',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  {tr('bank_dp_method_usdt', 'USDT (BEP20)')}
                </button>
              </div>

              <button type="button" onClick={handleStartRecharge} disabled={isGenerating} style={styles.kubaBtn}>
                {isGenerating ? tr('bank_btn_connecting', 'INICIALIZANDO CONTRATO...') : tr('bank_btn_proceed', 'GENERAR CONTRATO DE PAGO')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
