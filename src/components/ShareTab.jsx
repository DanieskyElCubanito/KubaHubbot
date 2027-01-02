import { Rabbit } from './RabbitHome.jsx';
import PartnerCard from './PartnerCard.jsx';
import React, { useState, useEffect, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { botApi } from '../api/botApi';
import WebApp from '@twa-dev/sdk';

const kubaBorder = '1px solid rgba(56, 189, 248, 0.28)';
const kubaGrad = 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)';
const hubCard = 'linear-gradient(145deg, #0D1520 0%, #132030 100%)';

const Icons = {
  token: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" fill="rgba(56, 189, 248, 0.12)" />
      <path d="M8 9h8M12 9v7" />
    </svg>
  ),
  network: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  empty: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M16 16s-1.5-2-4-2-4 2-4 2" />
      <line x1="9" y1="9" x2="9.01" y2="9" />
      <line x1="15" y1="9" x2="15.01" y2="9" />
    </svg>
  ),
  refresh: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
  shieldCross: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#F87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <line x1="9" y1="9" x2="15" y2="15" />
      <line x1="15" y1="9" x2="9" y2="15" />
    </svg>
  )
};

const modernStyles = {
  card: {
    background: hubCard,
    border: kubaBorder,
    borderRadius: '18px',
    padding: '18px',
    marginBottom: '14px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
  },
  btnPrimary: {
    width: '100%',
    padding: '13px 14px',
    background: kubaGrad,
    color: '#070C12',
    border: '1px solid rgba(56, 189, 248, 0.55)',
    borderRadius: '12px',
    fontWeight: '800',
    fontSize: '13px',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
    boxShadow: '0 6px 18px rgba(2, 132, 199, 0.3)'
  },
  btnOutline: {
    width: '100%',
    padding: '13px 14px',
    background: '#090F17',
    color: '#F1F5F9',
    border: kubaBorder,
    borderRadius: '12px',
    fontWeight: '800',
    fontSize: '13px',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '0.4px'
  },
  sectionTabBtn: (selected) => ({
    flex: 1,
    padding: '10px 6px',
    borderRadius: '11px',
    border: selected ? '1px solid rgba(56, 189, 248, 0.55)' : '1px solid transparent',
    background: selected ? kubaGrad : '#090F17',
    color: selected ? '#070C12' : '#94A3B8',
    fontWeight: '800',
    fontSize: '10px',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  }),
  totalCard: {
    background: hubCard,
    padding: '20px',
    borderRadius: '18px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    border: kubaBorder,
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
  },
  refItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#090F17',
    padding: '14px',
    borderRadius: '14px',
    border: kubaBorder,
    marginBottom: '10px'
  }
};

function ShareTab({ stats, userId, totalReferralEarnings, t, appConfig, userData }) {
  const [referralsList, setReferralsList] = useState(Array.isArray(stats?.referralsList) ? stats.referralsList : []);
  const [earnings, setEarnings] = useState(Number(totalReferralEarnings ?? stats?.c1 ?? 0));
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('active'); // 'active' | 'pending' | 'blocked'

  const panelRate = Number(
    appConfig?.cup_rate ??
      userData?.cup_rate ??
      userData?.cup_price ??
      0
  );

  const panelPercent = Number(
    appConfig?.referral_percent ??
      userData?.referral_percent ??
      0
  );

  const panelMinCup = Number(
    appConfig?.min_withdraw_cup ??
      userData?.min_withdraw_cup ??
      0
  );

  const panelBonusCup = Number(
    appConfig?.referral_bonus_cup ??
      appConfig?.referral_bonus ??
      userData?.referral_bonus_cup ??
      userData?.referral_bonus ??
      0
  );

  const [cupRate, setCupRate] = useState(panelRate);
  const [minWithdrawCup, setMinWithdrawCup] = useState(panelMinCup);
  const [sysPercent, setSysPercent] = useState(panelPercent);
  const [sysBonusCup, setSysBonusCup] = useState(panelBonusCup);

  useEffect(() => {
    setCupRate(panelRate);
  }, [panelRate]);

  useEffect(() => {
    setMinWithdrawCup(panelMinCup);
  }, [panelMinCup]);

  useEffect(() => {
    setSysPercent(panelPercent);
  }, [panelPercent]);

  useEffect(() => {
    setSysBonusCup(panelBonusCup);
  }, [panelBonusCup]);

  // Meta para que un invitado sea activo (la del panel)
  const [goal, setGoal] = useState({ missions: 3, days: 3 });
  useEffect(() => {
    fetch('/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Telegram-Init-Data': WebApp.initData || '' },
      body: JSON.stringify({ action: 'get-rules' })
    })
      .then((r) => r.json())
      .then((d) => { if (d.success) setGoal({ missions: Number(d.rules.ref_active_missions), days: Number(d.rules.ref_active_days) }); })
      .catch(() => {});
  }, []);

  const fetchReferrals = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await botApi.getReferrals();
      if (data && data.success) {
        setReferralsList(Array.isArray(data.referrals) ? data.referrals : []);
        setEarnings(Number(data.earnings ?? 0));

        const backendRate = Number(data.cup_rate);
        const effectiveRate = Number.isFinite(backendRate) && backendRate > 0 ? backendRate : cupRate;
        if (Number.isFinite(backendRate) && backendRate > 0) {
          setCupRate(backendRate);
        }

        if (data.min_withdraw_cup !== undefined && Number.isFinite(Number(data.min_withdraw_cup))) {
          setMinWithdrawCup(Number(data.min_withdraw_cup));
        }

        const rawPct = data.sys_percent ?? data.ref_percent;
        if (rawPct !== undefined && Number.isFinite(Number(rawPct))) {
          setSysPercent(Number(rawPct));
        }

        const rawBonusCup = data.sys_bonus_cup ?? data.ref_bonus_cup;
        if (rawBonusCup !== undefined && Number.isFinite(Number(rawBonusCup))) {
          setSysBonusCup(Number(rawBonusCup));
        } else {
          const rawBonus = data.sys_bonus ?? data.ref_bonus_gemas;
          if (rawBonus !== undefined && Number.isFinite(Number(rawBonus))) {
            const numBonus = Number(rawBonus);
            setSysBonusCup(effectiveRate > 0 ? Number((numBonus * effectiveRate).toFixed(2)) : numBonus);
          }
        }
      }
    } catch {
      console.error('Error fetching referrals.');
    } finally {
      setLoading(false);
    }
  }, [userId, cupRate]);

  useEffect(() => {
    if (userId) fetchReferrals();
  }, [userId, fetchReferrals]);

  const minThresholdUsd =
    cupRate > 0 && minWithdrawCup > 0 ? Math.min(0.05, minWithdrawCup / cupRate) : 0.05;

  const enrichedReferrals = referralsList.map((ref) => {
    const isHuman = Boolean(ref.is_human);
    const isBlocked = !isHuman || Boolean(ref.is_blocked) || Boolean(ref.is_banned);
    const childTotalUSDT = Number(ref.total_earnings || 0);
    const isActive = !isBlocked && Boolean(ref.is_active);

    let generatedTotalUSDT = sysPercent > 0 ? childTotalUSDT * (sysPercent / 100) : 0;
    if (isActive && sysBonusCup > 0 && cupRate > 0) {
      generatedTotalUSDT += sysBonusCup / cupRate;
    }
    const generatedCup = isActive && cupRate > 0 ? Number((generatedTotalUSDT * cupRate).toFixed(2)) : 0;

    return {
      ...ref,
      isBlocked,
      childTotalUSDT,
      isActive,
      generatedCup
    };
  });

  const activeList = enrichedReferrals.filter((r) => r.isActive);
  const blockedList = enrichedReferrals.filter((r) => r.isBlocked);
  const pendingList = enrichedReferrals.filter((r) => !r.isBlocked && !r.isActive);

  const visibleList =
    activeSection === 'active'
      ? activeList
      : activeSection === 'pending'
      ? pendingList
      : blockedList;

  const backendCupEarnings =
    cupRate > 0 ? Number((Number(earnings || 0) * cupRate).toFixed(2)) : Number(earnings || 0);
  const computedTeamCup = Number(
    activeList.reduce((acc, item) => acc + item.generatedCup, 0).toFixed(2)
  );
  const cupEarnings = Math.max(backendCupEarnings, computedTeamCup);

  const botUsername =
    appConfig?.bot_username ||
    userData?.bot_username ||
    WebApp.initDataUnsafe?.bot?.username ||
    'KubaHubBot';
  const inviteLink = `https://t.me/${botUsername}/app?startapp=${userId || ''}`;

  const handleCopy = () => {
    if (!userId) return toast.error('Error al identificar la cuenta');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(inviteLink)
        .then(() => toast.success(t?.('ref_toast_copy_ok') || '¡Enlace copiado al portapapeles!'))
        .catch(() => toast.error(t?.('ref_toast_copy_fail') || 'Error al copiar'));
    } else {
      toast.error(t?.('ref_toast_copy_fail') || 'No se pudo copiar en este dispositivo');
    }
  };

  const handleShare = () => {
    if (!userId) return toast.error('Error al identificar la cuenta');
    const text = t?.('share_text') || '¡Entra a KubaHub, completa misiones y gana CUP con retiros en cripto!';
    try {
      WebApp.openTelegramLink(
        `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(text)}`
      );
    } catch {
      window.open(
        `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(text)}`,
        '_blank'
      );
    }
  };

  const hasAnyConfigLine =
    sysPercent > 0 || sysBonusCup > 0 || cupRate > 0 || minWithdrawCup > 0;

  return (
    <div className="fade-in" style={{ paddingBottom: '24px', color: '#F1F5F9' }}>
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

      <PartnerCard />

      <div style={{ ...modernStyles.card, background: 'linear-gradient(160deg,#2A1B66,#17103F)', border: '3px solid #6D4AE0', boxShadow: '0 6px 0 #0E0A2E' }}>
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <Rabbit size={84} mood={activeList.length > 0 ? 'party' : 'wave'} />
          <div style={{ fontSize: 12, fontWeight: 800, color: '#FDE68A', marginTop: 4 }}>
            {referralsList.length === 0 ? 'Tu madriguera está vacía. ¡Invita a un amigo!' : `${referralsList.length} conejito(s) en tu madriguera`}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
          {Icons.network}
          <h4 style={{ margin: 0, color: '#F1F5F9', fontSize: '15px', fontWeight: '800', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
            TU MADRIGUERA
          </h4>
        </div>

        {/* 3 Secciones / Pestañas de Afiliados */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '6px',
            background: '#090F17',
            padding: '5px',
            borderRadius: '14px',
            border: kubaBorder,
            marginBottom: '16px'
          }}
        >
          <button
            type="button"
            onClick={() => setActiveSection('active')}
            style={modernStyles.sectionTabBtn(activeSection === 'active')}
          >
            ACTIVOS ({activeList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('pending')}
            style={modernStyles.sectionTabBtn(activeSection === 'pending')}
          >
            PENDIENTES ({pendingList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('blocked')}
            style={modernStyles.sectionTabBtn(activeSection === 'blocked')}
          >
            BLOQUEADOS ({blockedList.length})
          </button>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="button" style={{ ...modernStyles.btnPrimary, flex: 1 }} onClick={handleShare}>
            {t?.('ref_btn_invite') || 'INVITAR'}
          </button>
          <button type="button" style={{ ...modernStyles.btnOutline, flex: 1 }} onClick={handleCopy}>
            {t?.('ref_btn_copy') || 'COPIAR LINK'}
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '14px' }}>
        <div style={modernStyles.totalCard}>
          <div>
            <p style={{ fontSize: '11px', color: '#94A3B8', margin: '0 0 6px 0', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
              {t?.('ref_earnings_title') || 'Comisiones Generadas'}
            </p>
            <p style={{ fontSize: '30px', fontWeight: '900', color: '#38BDF8', margin: 0 }}>
              {cupEarnings.toLocaleString('en-US', { maximumFractionDigits: 2 })} <span style={{ fontSize: '13px', color: '#94A3B8' }}>CUP</span>
            </p>
          </div>
          <div
            style={{
              backgroundColor: '#090F17',
              padding: '14px',
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: kubaBorder
            }}
          >
            {Icons.token}
          </div>
        </div>
      </div>

      <div style={modernStyles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h4 style={{ color: '#F1F5F9', fontSize: '13px', margin: 0, fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {activeSection === 'active' && `SECCIÓN ACTIVOS (${activeList.length})`}
            {activeSection === 'pending' && `SECCIÓN PENDIENTES (${pendingList.length})`}
            {activeSection === 'blocked' && `SECCIÓN BLOQUEADOS (${blockedList.length})`}
          </h4>
          <button
            type="button"
            onClick={fetchReferrals}
            disabled={loading}
            style={{
              background: '#090F17',
              border: kubaBorder,
              borderRadius: '9px',
              padding: '6px 8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {Icons.refresh}
          </button>
        </div>

        {loading && referralsList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0', color: '#38BDF8', fontSize: '12px', fontWeight: '800', letterSpacing: '0.8px' }}>
            {t?.('ref_syncing') || 'SINCRONIZANDO NODOS...'}
          </div>
        ) : visibleList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 16px', backgroundColor: '#090F17', borderRadius: '14px', border: kubaBorder }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>{Icons.empty}</div>
            <span style={{ color: '#94A3B8', fontSize: '12px', lineHeight: '1.5', fontWeight: '600' }}>
              {activeSection === 'active' && 'No tienes afiliados activos en esta sección todavía.'}
              {activeSection === 'pending' && 'No tienes afiliados pendientes en esta sección.'}
              {activeSection === 'blocked' && 'No tienes afiliados bloqueados en esta sección.'}
            </span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', maxHeight: '340px', overflowY: 'auto', paddingRight: '2px' }}>
            {visibleList.map((ref, idx) => {
              const avatarLetter = ref.username ? ref.username.charAt(0).toUpperCase() : 'K';

              return (
                <div key={ref.id || idx} style={{ ...modernStyles.refItem, background: '#1B1450', border: '2px solid #6D4AE0', borderRadius: 18, marginBottom: 12, flexShrink: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div style={{ flexShrink: 0 }}>
                      <Rabbit size={40} mood={ref.isActive ? 'party' : 'sleep'} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      {!ref.isActive && !ref.isBlocked && (
                        <div style={{ fontSize: 10, fontWeight: 800, color: '#FDE68A', marginBottom: 4 }}>
                          🎯 {Math.min(ref.missions || 0, goal.missions)}/{goal.missions} misiones · 🔥 {Math.min(ref.streak_days || 0, goal.days)}/{goal.days} días
                        </div>
                      )}
                      <div style={{ color: '#F1F5F9', fontSize: '13px', fontWeight: '800', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {ref.username || t?.('operator') || 'Miembro'}
                      </div>
                      <div style={{ color: '#94A3B8', fontSize: '11px', fontFamily: 'monospace', fontWeight: '600', marginTop: '2px' }}>
                        ID: {ref.id}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    {ref.isActive ? (
                      <span style={{ color: '#070C12', fontSize: '10px', fontWeight: '800', background: kubaGrad, padding: '4px 8px', borderRadius: '7px' }}>
                        ACTIVO
                      </span>
                    ) : ref.isBlocked ? (
                      <span style={{ color: '#F87171', fontSize: '10px', fontWeight: '800', background: '#0D1520', padding: '4px 8px', borderRadius: '7px', border: '1px solid rgba(248, 113, 113, 0.35)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        {Icons.shieldCross} BLOQUEADO
                      </span>
                    ) : (
                      <span style={{ color: '#38BDF8', fontSize: '10px', fontWeight: '800', background: '#0D1520', padding: '4px 8px', borderRadius: '7px', border: kubaBorder }}>
                        PENDIENTE
                      </span>
                    )}

                    {!ref.isActive && !ref.isBlocked && (
                      <div style={{ color: '#94A3B8', fontSize: '10px', marginTop: '6px' }}>
                        Misiones {Math.min(ref.missions || 0, 3)}/3 · Racha {Math.min(ref.streak_days || 0, 3)}/3
                      </div>
                    )}

                    {ref.isActive && (
                      <div style={{ color: '#38BDF8', fontSize: '12px', fontWeight: '900', marginTop: '6px' }}>
                        +{ref.generatedCup.toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {hasAnyConfigLine && (
          <div style={{ background: '#090F17', borderRadius: '14px', padding: '14px', marginTop: '14px', border: kubaBorder }}>
            <div style={{ textAlign: 'center', fontSize: '11px', color: '#94A3B8', lineHeight: '1.6', fontWeight: '600', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {sysPercent > 0 && (
                <div style={{ color: '#38BDF8', fontSize: '12px', fontWeight: '800' }}>
                  {sysPercent}% POR ACTIVIDAD
                </div>
              )}

              {sysBonusCup > 0 && (
                <div style={{ color: '#38BDF8', fontSize: '12px', fontWeight: '800' }}>
                  {sysBonusCup} $CUP BONO
                </div>
              )}

              {cupRate > 0 && (
                <div style={{ color: '#F1F5F9' }}>
                  TASA ACTIVA: 1 USD = {cupRate} $CUP
                </div>
              )}

              {minWithdrawCup > 0 && (
                <div style={{ color: '#F1F5F9' }}>
                  MÍNIMO DE RETIRO: {minWithdrawCup} $CUP
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ShareTab;
