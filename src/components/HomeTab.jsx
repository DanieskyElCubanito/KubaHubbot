import React, { useState, useEffect } from 'react';
import WebApp from '@twa-dev/sdk';
import ProfileHeader from './ProfileHeader';
import RabbitHome from './RabbitHome.jsx';
import GameCard from './GameCard.jsx';
import WheelCard from './WheelCard.jsx';

const formatCompact = (num) => {
  const n = Number(num || 0);
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.round(n));
};

const formatCompactUsd = (num) => {
  const n = Number(num || 0);
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
};

const cardStyle = {
  background: 'linear-gradient(145deg, #0D1520 0%, #132030 100%)',
  border: '1px solid rgba(56, 189, 248, 0.28)',
  borderRadius: '18px',
  padding: '18px',
  marginBottom: '14px',
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
};

const darkBtnStyle = {
  width: '100%',
  padding: '11px 16px',
  background: '#090F17',
  border: '1px solid rgba(56, 189, 248, 0.28)',
  borderRadius: '11px',
  color: '#F1F5F9',
  fontSize: '14px',
  fontWeight: '700',
  cursor: 'pointer'
};

export default function HomeTab({ userData, setUserData, setActiveTab, t, lang, setLang, appConfig, initialStats }) {
  const [globalStats, setGlobalStats] = useState(
    initialStats || { users: 0, withdrawn: 0, deposited: 0, daysOnline: 1 }
  );

  useEffect(() => {
    if (initialStats) return;
    let active = true;
    fetch('/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Telegram-Init-Data': WebApp.initData || '' },
      body: JSON.stringify({ action: 'get-global-stats' })
    })
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.success && data.stats) {
          setGlobalStats({
            users: Number(data.stats.users || 0),
            withdrawn: Number(data.stats.withdrawn || 0),
            deposited: Number(data.stats.deposited || 0),
            daysOnline: Number(data.stats.daysOnline || 1)
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleWalletAction = (tabMode) => {
    try {
      localStorage.setItem('preferred_wallet_tab', tabMode);
    } catch {}
    if (typeof setActiveTab === 'function') setActiveTab('wallet');
  };

  const cupRate = Number(appConfig?.cup_rate ?? userData?.cup_rate ?? userData?.cup_price ?? 300);
  const vaultUsd = Number(userData?.deposit_balance || 0);
  const cupBalance =
    userData?.balance_cup !== undefined
      ? Number(userData.balance_cup || 0)
      : Number(userData?.balance || 0) * cupRate;
  const equivUsd = cupRate > 0 ? cupBalance / cupRate : 0;

  const stats = [
    [t?.('home_stat_users') || 'Usuarios:', formatCompact(globalStats.users)],
    [t?.('home_stat_withdrawn') || 'Retirado:', `${formatCompact(globalStats.withdrawn)} CUP`],
    [t?.('home_stat_vault') || 'Fondos Bóveda:', formatCompactUsd(globalStats.deposited)],
    [t?.('home_stat_days') || 'Días en Línea:', globalStats.daysOnline]
  ];

  return (
    <div className="fade-in" style={{ color: '#F1F5F9', paddingBottom: '24px' }}>
      <ProfileHeader
        userData={userData}
        setUserData={setUserData}
        t={t}
        lang={lang}
        setLang={setLang}
        appConfig={appConfig}
      />

      <RabbitHome
        cupBalance={cupBalance}
        equivUsd={equivUsd}
        onWithdraw={() => handleWalletAction('withdraw')}
      />

      <GameCard />

      <WheelCard setUserData={setUserData} />

      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 14px 0', fontSize: '15px' }}>
          {t?.('home_global_data') || 'Datos Globales'}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 18px' }}>
          {stats.map(([label, value]) => (
            <div key={label}>
              <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '2px' }}>{label}</div>
              <div style={{ fontSize: '21px', fontWeight: '800' }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      <h3 style={{ margin: '18px 2px 10px 2px', fontSize: '15px' }}>
        {t?.('home_campaign_fund') || 'Fondo de Campaña'}
      </h3>

      <div style={cardStyle}>
        <div style={{ fontSize: '13px', color: '#94A3B8', fontWeight: '600', marginBottom: '4px' }}>
          {t?.('home_vault_usd_label') || 'USD (Fondos para Campañas)'}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
          <span style={{ fontSize: '25px', fontWeight: '800' }}>{vaultUsd.toFixed(2)} USD</span>
          <span style={{ fontSize: '13px', color: '#94A3B8', fontWeight: '600' }}>
            (~{(vaultUsd * cupRate).toLocaleString('en-US', { maximumFractionDigits: 2 })} CUP)
          </span>
        </div>
        <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '14px' }}>
          {`Tasa de cambio: 1 USD = ${cupRate} CUP`}
        </div>
        <button type="button" onClick={() => handleWalletAction('deposit')} style={darkBtnStyle}>
          {t?.('home_btn_deposit') || 'Depositar'}
        </button>
      </div>
    </div>
  );
}