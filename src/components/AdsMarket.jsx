import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';
import { TaskIcons } from './AdsStyles';

const DEFAULT_STREAK_REWARDS = [50, 75, 100, 150, 200, 300, 500];
const STREAK_CACHE_KEY = 'kubahub_streak_rewards_cache';

const parseStreakList = (raw) => {
  if (!raw) return null;
  let list = raw;
  if (typeof raw === 'string') {
    try {
      list = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!Array.isArray(list) || list.length === 0) return null;
  const cleaned = list
    .map((v) => Number(v))
    .filter((n) => Number.isFinite(n) && n >= 0);

  return cleaned.length > 0 ? cleaned : null;
};

const kubaBorder = '1px solid rgba(56, 189, 248, 0.28)';
const kubaGrad = 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)';
const hubCard = 'linear-gradient(145deg, #0D1520 0%, #132030 100%)';

const SvgIcon = {
  globe: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  ),
  check: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  plus: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
};

const cardPanel = {
  background: hubCard,
  border: kubaBorder,
  borderRadius: '18px',
  padding: '16px',
  marginBottom: '14px',
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
};

const darkActionBtn = {
  background: '#090F17',
  border: kubaBorder,
  borderRadius: '10px',
  color: '#F1F5F9',
  fontWeight: '700',
  cursor: 'pointer',
  boxShadow: 'inset 0 1px 0 rgba(56, 189, 248, 0.12)'
};

const kubaActionBtn = {
  background: kubaGrad,
  border: '1px solid rgba(56, 189, 248, 0.55)',
  borderRadius: '10px',
  color: '#070C12',
  fontWeight: '800',
  cursor: 'pointer',
  boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)'
};

export default function AdsMarket({ props }) {
  const {
    tasks,
    userData,
    setUserData,
    appConfig,
    streakRewards: propStreakRewards,
    taskStatus,
    verifyInputs,
    setVerifyInputs,
    handleStartTask,
    handleCheckTask,
    loadingTasks,
    setView,
    t,
    lang,
    setLang,
    gigaReady,
    playingAd,
    handlePlayGigaPub
  } = props;

  const [category, setCategory] = useState('all');
  const [promoCode, setPromoCode] = useState('');
  const [redeemingPromo, setRedeemingPromo] = useState(false);

  const cupRate = Number(
    appConfig?.cup_rate ??
      userData?.cup_rate ??
      userData?.cup_price ??
      300
  );

  const activeTasks = (tasks || [])
    .filter((item) => item.status === 'active')
    .map((item) => ({ ...item, type: item.type || 'promo' }))
    .sort((a, b) => (a.is_completed === b.is_completed ? 0 : a.is_completed ? 1 : -1));

  const dailyAndPartners = activeTasks.filter((item) => item.type.includes('daily') || item.type === 'partner');
  const channelsAndGroups = activeTasks.filter((item) => ['channel', 'group', 'publish_group', 'daily_channel'].includes(item.type));
  const websites = activeTasks.filter((item) => ['promo', 'daily_promo', 'web', 'website'].includes(item.type));
  const botsAndApps = activeTasks.filter((item) => ['bot', 'app', 'miniapp'].includes(item.type));

  const filteredTasks =
    category === 'all'
      ? activeTasks
      : category === 'daily_partners'
      ? dailyAndPartners
      : category === 'channels'
      ? channelsAndGroups
      : category === 'websites'
      ? websites
      : botsAndApps;

  const todayKey = userData?.id ? `kubapub_claimed_${new Date().toISOString().slice(0, 10)}_${userData.id}` : '';
  const localClaimed = todayKey ? localStorage.getItem(todayKey) === 'true' : false;
  const gigaClaimed = taskStatus['gigapub_daily'] === 'completed' || localClaimed;

  const directStreak =
    parseStreakList(appConfig?.streak_rewards) ||
    parseStreakList(propStreakRewards) ||
    parseStreakList(userData?.streak_rewards);

  useEffect(() => {
    if (directStreak) {
      try {
        localStorage.setItem(STREAK_CACHE_KEY, JSON.stringify(directStreak));
      } catch {}
    }
  }, [directStreak]);

  const cachedStreak = (() => {
    try {
      return parseStreakList(localStorage.getItem(STREAK_CACHE_KEY));
    } catch {
      return null;
    }
  })();

  const streakRewards = directStreak || cachedStreak || [...DEFAULT_STREAK_REWARDS];
  const maxStreakDays = streakRewards.length;

  const rawStreak = Number(userData?.streak_day ?? userData?.streak_count ?? 1);
  const streakCount =
    Number.isFinite(rawStreak) && rawStreak >= 1
      ? Math.min(maxStreakDays, Math.floor(rawStreak))
      : 1;

  const configuredDayCup = Number(streakRewards[streakCount - 1] ?? streakRewards[maxStreakDays - 1] ?? 0);
  const serverRewardCup = Number(userData?.streak_reward_cup ?? userData?.daily_reward_cup);
  const streakRewardCup =
    Number.isFinite(serverRewardCup) && serverRewardCup > 0
      ? Number(serverRewardCup.toFixed(2))
      : Number(configuredDayCup.toFixed(2));

  const displayName =
    userData?.username && userData.username !== 'Usuario'
      ? userData.username
      : WebApp.initDataUnsafe?.user?.first_name || 'KubaUser';
  const avatarLetter = String(displayName).charAt(0).toUpperCase() || 'K';
  const photoUrl = WebApp.initDataUnsafe?.user?.photo_url;
  const currentLang = String(lang || 'es').toUpperCase();

  const handleToggleLang = () => {
    if (typeof setLang === 'function') {
      const next = String(lang || 'es').toLowerCase() === 'es' ? 'en' : 'es';
      setLang(next);
      try { localStorage.setItem('kubacup_lang', next); } catch {}
    }
  };

  const handleRedeemPromo = async () => {
    const cleanCode = promoCode.trim();
    if (!cleanCode) return toast.error('Ingresa un código promocional.');
    setRedeemingPromo(true);
    const tid = toast.loading('Validando código en KubaHub...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Telegram-Init-Data': WebApp.initData || ''
        },
        body: JSON.stringify({ action: 'redeem-promo', code: cleanCode, userId: userData?.id })
      });
      const data = await res.json();
      if (data?.success) {
        toast.success(data.message || 'Código canjeado correctamente.', { id: tid });
        setPromoCode('');
        if (data.balance !== undefined) {
          setUserData((prev) => ({ ...prev, balance: data.balance }));
        }
      } else {
        toast.error(data?.error || 'Código no válido o expirado.', { id: tid });
      }
    } catch {
      toast.error('Error de conexión al canjear el código.', { id: tid });
    } finally {
      setRedeemingPromo(false);
    }
  };

  const getTaskMeta = (task) => {
    const type = task.type;
    if (type === 'channel' || type === 'group' || type === 'publish_group' || type === 'daily_channel') {
      return { label: 'Canal', iconKey: 'channel' };
    }
    if (type === 'bot') {
      return { label: 'Bot', iconKey: 'bot' };
    }
    if (type === 'app' || type === 'miniapp' || type === 'game') {
      return { label: 'Mini App', iconKey: 'game' };
    }
    return { label: 'Web', iconKey: 'web3' };
  };

  const renderTaskCard = (task) => {
    const status = taskStatus[task.id];
    const isCompleted = task.is_completed || status === 'completed';
    const isCreator = String(task.creator_id) === String(userData?.id);
    const rewardCup =
      task.reward_cup !== undefined
        ? Number(task.reward_cup || 0)
        : Number((Number(task.reward || 0) * cupRate).toFixed(2));

    const meta = getTaskMeta(task);
    const iconRenderer = TaskIcons[task.logo] || TaskIcons[meta.iconKey] || TaskIcons.promo;

    return (
      <div
        key={task.id}
        style={{
          ...cardPanel,
          padding: '14px',
          marginBottom: '16px',
          background: 'linear-gradient(160deg,#2A1B66,#17103F)',
          border: '3px solid #6D4AE0',
          borderRadius: '20px',
          boxShadow: '0 6px 0 #0E0A2E',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '16px',
              background: '#FDE68A',
              boxShadow: '0 4px 0 #B45309',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {iconRenderer ? iconRenderer('#3B1F00') : null}
          </div>

          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '700',
                color: '#F1F5F9',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {task.title}
            </div>
            <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: '600', marginTop: '1px' }}>
              {meta.label}
            </div>
            <div style={{ display: 'inline-block', fontSize: '14px', fontWeight: '900', color: '#3B1F00', background: '#FBBF24', borderRadius: '999px', padding: '2px 10px', marginTop: '5px' }}>
              🥕 +{rewardCup} CUP
            </div>
          </div>
        </div>

        <div style={{ flexShrink: 0 }}>
          {isCreator ? (
            <span style={{ fontSize: '11px', color: '#94A3B8', fontWeight: '700' }}>Propia</span>
          ) : isCompleted ? (
            <button
              type="button"
              disabled
              style={{ ...darkActionBtn, padding: '8px 16px', fontSize: '12px', color: '#94A3B8', opacity: 0.5, cursor: 'not-allowed' }}
            >
              Listo
            </button>
          ) : status === 'ready_to_claim' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
              {task.validation_code && (
                <input
                  style={{
                    background: '#090F17',
                    border: kubaBorder,
                    borderRadius: '8px',
                    padding: '4px 8px',
                    fontSize: '11px',
                    color: '#F1F5F9',
                    width: '96px'
                  }}
                  placeholder="Código"
                  value={verifyInputs[task.id] || ''}
                  onChange={(e) => setVerifyInputs({ ...verifyInputs, [task.id]: e.target.value })}
                />
              )}
              <button
                type="button"
                onClick={() => handleCheckTask(task)}
                style={{ ...kubaActionBtn, padding: '8px 18px', fontSize: '13px' }}
              >
                Cobrar
              </button>
            </div>
          ) : status === 'waiting_for_redirect' || status === 'away' || status === 'verifying' ? (
            <button
              type="button"
              disabled
              style={{ ...darkActionBtn, padding: '8px 14px', fontSize: '12px', color: '#94A3B8', cursor: 'wait' }}
            >
              ...
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleStartTask(task)}
              style={{ ...darkActionBtn, padding: '8px 22px', fontSize: '13px' }}
            >
              {t?.('ads_btn_go') || 'Ir'}
            </button>
          )}
        </div>
      </div>
    );
  };

  const filterOptions = [
    { id: 'all', label: 'Todas' },
    { id: 'daily_partners', label: 'Diarias & Partners' },
    { id: 'channels', label: 'Canales & Grupos' },
    { id: 'websites', label: 'Sitios Web' },
    { id: 'bots', label: 'Bots & Mini Apps' }
  ];

  return (
    <div className="fade-in" style={{ color: '#F1F5F9' }}>
      {/* Cabecera superior */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '4px 2px 14px 2px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {photoUrl ? (
            <img
              src={photoUrl}
              alt="Avatar"
              style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', border: kubaBorder }}
            />
          ) : (
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: hubCard,
                border: kubaBorder,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '800',
                fontSize: '13px',
                color: '#38BDF8'
              }}
            >
              {avatarLetter}
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '15px', fontWeight: '700', color: '#F1F5F9' }}>{displayName}</span>
            <span style={{ fontSize: '10px', fontWeight: '700', color: '#38BDF8', letterSpacing: '0.6px' }}>
              KUBAHUB • MISIONES
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleLang}
          style={{
            background: '#0D1520',
            border: kubaBorder,
            borderRadius: '10px',
            padding: '5px 10px',
            color: '#F1F5F9',
            fontSize: '12px',
            fontWeight: '700',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer'
          }}
        >
          {SvgIcon.globe}
          <span>{currentLang}</span>
        </button>
      </div>

      {/* Recompensa Diaria */}
      <div style={cardPanel}>
        <div style={{ textAlign: 'center', fontSize: '15px', fontWeight: '700', color: '#F1F5F9', marginBottom: '14px' }}>
          {t?.('ads_daily_reward_title') || 'Recompensa Diaria'}
        </div>

        <style>{`@keyframes chestShake{0%,70%,100%{transform:rotate(0)}76%,88%{transform:rotate(-8deg) scale(1.1)}82%,94%{transform:rotate(8deg) scale(1.1)}}`}</style>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
          {streakRewards.map((dayCup, idx) => {
            const day = idx + 1;
            const isCurrent = day === streakCount;
            const done = day < streakCount || (isCurrent && gigaClaimed);
            const active = isCurrent && !gigaClaimed;
            const big = day === streakRewards.length;

            return (
              <div
                key={day}
                style={{
                  gridColumn: big ? 'span 2' : 'auto', textAlign: 'center', padding: '6px 2px', borderRadius: 16,
                  background: active ? '#FBBF24' : big ? '#4C1D95' : '#1B1450',
                  border: active ? '3px solid #FDE68A' : '3px solid #6D4AE0',
                  boxShadow: '0 4px 0 #0E0A2E'
                }}
              >
                <svg width={big ? 48 : 36} height={big ? 44 : 33} viewBox="0 0 48 44" style={{ overflow: 'visible', animation: active ? 'chestShake 1.8s infinite' : 'none' }}>
                  {done ? (
                    <>
                      <path d="M6 10L10 1h28l4 9z" fill="#92400E" />
                      <circle cx="17" cy="19" r="6" fill="#FBBF24" /><circle cx="29" cy="18" r="7" fill="#FDE68A" />
                    </>
                  ) : (
                    <path d="M5 22V14Q5 5 16 5h16q11 0 11 9v8z" fill="#B45309" />
                  )}
                  <rect x="5" y="22" width="38" height="20" rx="4" fill="#92400E" />
                  <rect x="5" y="22" width="38" height="5" fill="#FBBF24" />
                  <rect x="20" y="21" width="8" height="11" rx="2" fill="#FDE68A" stroke="#78350F" />
                </svg>
                <div style={{ fontSize: 10, fontWeight: 800, color: active ? '#3B1F00' : '#C4B5FD' }}>Día {day}</div>
                <div style={{ fontSize: 12, fontWeight: 900, color: active ? '#3B1F00' : done ? '#4ADE80' : '#FDE68A' }}>
                  {done ? '✓' : '+'}{dayCup}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handlePlayGigaPub}
          disabled={loadingTasks || gigaClaimed || !gigaReady || playingAd}
          style={{
            ...darkActionBtn,
            width: '100%',
            padding: '11px 14px',
            fontSize: '14px',
            opacity: loadingTasks || gigaClaimed || !gigaReady || playingAd ? 0.6 : 1
          }}
        >
          {gigaClaimed
            ? t?.('ads_daily_come_back') || 'Racha Reclamada Hoy'
            : playingAd
            ? 'Validando...'
            : `Reclamar Racha Diaria (+${streakRewardCup} CUP)`}
        </button>
      </div>

      {/* Código promo + Canjear */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '14px', alignItems: 'center' }}>
        <input
          type="text"
          value={promoCode}
          onChange={(e) => setPromoCode(e.target.value)}
          placeholder="Código promo..."
          style={{
            flex: 1,
            background: '#090F17',
            border: kubaBorder,
            borderRadius: '12px',
            padding: '11px 14px',
            color: '#F1F5F9',
            fontSize: '14px',
            outline: 'none'
          }}
        />
        <button
          type="button"
          onClick={handleRedeemPromo}
          disabled={redeemingPromo}
          style={{
            ...kubaActionBtn,
            padding: '11px 22px',
            fontSize: '14px',
            whiteSpace: 'nowrap'
          }}
        >
          {redeemingPromo ? '...' : 'Canjear'}
        </button>
      </div>

      {/* Mis Campañas | + Crear Campaña */}
      <div
        style={{
          ...cardPanel,
          padding: '10px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '10px'
        }}
      >
        <button
          type="button"
          onClick={() => setView('activity')}
          style={{ ...darkActionBtn, padding: '10px 8px', fontSize: '13px' }}
        >
          {t?.('ads_tab_my_ads') || 'Mis Campañas'}
        </button>

        <button
          type="button"
          onClick={() => setView('wizard')}
          style={{
            ...darkActionBtn,
            padding: '10px 8px',
            fontSize: '13px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px'
          }}
        >
          {SvgIcon.plus}
          <span>{t?.('ads_btn_create') || 'Crear Campaña'}</span>
        </button>
      </div>

      {/* Filtros de categoría */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
        {filterOptions.map((opt) => {
          const active = category === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setCategory(opt.id)}
              style={{
                padding: '7px 14px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer',
                color: active ? '#070C12' : '#94A3B8',
                background: active ? kubaGrad : '#090F17',
                border: active ? '1px solid rgba(56, 189, 248, 0.55)' : kubaBorder
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Lista de misiones */}
      {loadingTasks ? (
        <div style={{ ...cardPanel, textAlign: 'center', color: '#94A3B8', fontSize: '13px', padding: '24px' }}>
          {t?.('ads_btn_loading') || 'Sincronizando...'}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div style={{ ...cardPanel, textAlign: 'center', color: '#94A3B8', fontSize: '13px', padding: '24px' }}>
          {t?.('ads_empty_category') || 'No hay misiones disponibles en este filtro.'}
        </div>
      ) : (
        <div>{filteredTasks.map(renderTaskCard)}</div>
      )}
    </div>
  );
}
