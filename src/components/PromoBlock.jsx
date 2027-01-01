import React, { useState } from 'react';
import toast from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';

const goldBorder = '1px solid rgba(212, 175, 122, 0.35)';
const champagneGrad = 'linear-gradient(135deg, #E2C290 0%, #B88E56 100%)';
const slateCard = 'linear-gradient(145deg, #141D26 0%, #1B2632 100%)';

const TicketSvg = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#D4AF7A"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
    <path d="M13 5v2" />
    <path d="M13 17v2" />
    <path d="M13 11v2" />
  </svg>
);

export default function PromoBlock({ userData, onSuccess, t }) {
  const [promoCode, setPromoCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);

  const handleRedeem = async (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();

    const cleanCode = promoCode.trim().toUpperCase();
    if (!cleanCode) {
      toast.error(t?.('promo_empty_error') || 'Ingresa un código promocional.');
      return;
    }

    if (redeeming) return;
    setRedeeming(true);
    const tid = toast.loading(t?.('promo_validating') || 'Validando código...');

    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Telegram-Init-Data': WebApp.initData || ''
        },
        body: JSON.stringify({
          action: 'redeem-promo',
          code: cleanCode,
          userId: userData?.id
        })
      });

      const data = await res.json();

      if (data?.success) {
        const rewardTgm = data.reward ? Math.round(Number(data.reward) * 1000) : null;
        const successMsg =
          data.message ||
          (rewardTgm
            ? `Código canjeado: +${Number(data.reward)} USD`
            : t?.('promo_success') || 'Código canjeado correctamente.');

        toast.success(successMsg, { id: tid });
        setPromoCode('');

        if (typeof onSuccess === 'function') {
          onSuccess(data);
        }
      } else {
        toast.error(data?.error || t?.('promo_invalid') || 'Código no válido o expirado.', { id: tid });
      }
    } catch {
      toast.error(t?.('promo_conn_error') || 'Error de conexión al canjear el código.', { id: tid });
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <form
      onSubmit={handleRedeem}
      style={{
        background: slateCard,
        border: goldBorder,
        borderRadius: '18px',
        padding: '12px',
        marginBottom: '14px',
        boxShadow: '0 8px 24px rgba(11, 17, 23, 0.45), inset 0 1px 0 rgba(226, 194, 144, 0.14)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: '#0E151C',
          border: goldBorder,
          borderRadius: '12px',
          padding: '0 12px'
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
          <TicketSvg />
        </span>
        <input
          type="text"
          value={promoCode}
          onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
          placeholder={t?.('promo_placeholder') || 'Código promo...'}
          disabled={redeeming}
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            padding: '11px 0',
            color: '#F3F4F6',
            fontSize: '14px',
            fontWeight: '600',
            outline: 'none'
          }}
        />
      </div>

      <button
        type="submit"
        disabled={redeeming}
        style={{
          background: champagneGrad,
          border: '1px solid rgba(226, 194, 144, 0.65)',
          borderRadius: '12px',
          padding: '11px 20px',
          color: '#0E151C',
          fontSize: '14px',
          fontWeight: '800',
          cursor: redeeming ? 'wait' : 'pointer',
          opacity: redeeming ? 0.65 : 1,
          whiteSpace: 'nowrap'
        }}
      >
        {redeeming ? '...' : t?.('promo_btn_redeem') || 'Canjear'}
      </button>
    </form>
  );
}
