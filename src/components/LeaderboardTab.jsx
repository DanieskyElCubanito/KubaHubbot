import React, { useState, useEffect, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';
import { Rabbit } from './RabbitHome.jsx';

const kubaBorder = '1px solid rgba(56, 189, 248, 0.28)';
const kubaGrad = 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)';
const hubCard = 'linear-gradient(145deg, #0D1520 0%, #132030 100%)';

const modernStyles = {
  container: { color: '#F1F5F9', paddingBottom: '24px' },
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    margin: '6px 0 18px 0'
  },
  title: {
    fontSize: '18px',
    fontWeight: '800',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    margin: 0,
    color: '#F1F5F9'
  },
  refreshBtn: {
    background: '#090F17',
    border: kubaBorder,
    borderRadius: '10px',
    padding: '7px 12px',
    color: '#38BDF8',
    fontSize: '12px',
    fontWeight: '800',
    cursor: 'pointer'
  },
  eventCard: {
    background: hubCard,
    border: kubaBorder,
    borderRadius: '18px',
    padding: '20px',
    marginBottom: '18px',
    textAlign: 'center',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
  },
  tabContainer: {
    display: 'flex',
    gap: '6px',
    marginBottom: '18px',
    background: '#090F17',
    padding: '5px',
    borderRadius: '14px',
    border: kubaBorder,
    overflowX: 'auto'
  },
  tabBtn: (active) => ({
    flexShrink: 0,
    flex: 1,
    minWidth: '92px',
    padding: '9px 8px',
    borderRadius: '10px',
    fontWeight: '800',
    fontSize: '10px',
    border: active ? '1px solid rgba(56, 189, 248, 0.55)' : '1px solid transparent',
    cursor: 'pointer',
    background: active ? kubaGrad : 'transparent',
    color: active ? '#070C12' : '#94A3B8',
    textTransform: 'uppercase',
    textAlign: 'center',
    letterSpacing: '0.4px'
  }),
  rowCard: (isTop3) => ({
    background: hubCard,
    border: isTop3 ? '1px solid rgba(56, 189, 248, 0.6)' : kubaBorder,
    borderRadius: '16px',
    padding: '14px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '10px',
    boxShadow: isTop3
      ? '0 8px 22px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(56, 189, 248, 0.22)'
      : '0 6px 18px rgba(0, 0, 0, 0.4)'
  }),
  prizeBox: {
    background: '#090F17',
    border: kubaBorder,
    borderRadius: '14px',
    padding: '12px',
    marginTop: '14px',
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center'
  }
};

// Podio de los 3 primeros: 2º a la izquierda, 1º en el centro, 3º a la derecha
function Podium({ items, unit, prizes, myId }) {
  const places = [[1, 74, '#CBD5E1', '🥈'], [0, 104, '#FBBF24', '👑'], [2, 56, '#FB923C', '🥉']];
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, marginBottom: 20 }}>
      <style>{`@keyframes crownHop{50%{transform:translateY(-7px) rotate(-6deg)}}`}</style>
      {places.map(([i, height, color, icon]) => {
        const item = items[i];
        const id = item?.userId ?? item?.user_id ?? item?.id;
        const name = !item ? 'Libre' : item.username && item.username !== 'Usuario' ? `@${item.username}` : `ID: ${id}`;
        const mine = item && String(id) === String(myId);
        return (
          <div key={i} style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
            <div style={{ fontSize: i === 0 ? 34 : 26, animation: i === 0 ? 'crownHop 1.6s ease-in-out infinite' : 'none' }}>{icon}</div>
            <div style={{ display: 'flex', justifyContent: 'center', opacity: item ? 1 : 0.25 }}><Rabbit size={i === 0 ? 62 : 48} /></div>
            <div style={{ fontSize: 11, fontWeight: 800, color: mine ? '#4ADE80' : '#F1F5F9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: '4px 0' }}>{name}</div>
            <div style={{ height, borderRadius: '14px 14px 4px 4px', background: color, color: '#3B1F00', boxShadow: '0 5px 0 rgba(0,0,0,.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>
              <span style={{ fontSize: 22 }}>{i + 1}</span>
              {item && <span style={{ fontSize: 11 }}>{item.score ?? 0} {unit}</span>}
              {prizes?.[i] && <span style={{ fontSize: 10 }}>{prizes[i]}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function LeaderboardTab({ userData, t }) {
  const [tab, setTab] = useState('referrals');
  const [loading, setLoading] = useState(true);

  const [topReferrals, setTopReferrals] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);

  const [activeEvent, setActiveEvent] = useState(null);
  const [eventLeaderboard, setEventLeaderboard] = useState([]);
  const [timeLeft, setTimeLeft] = useState('');

  const apiHeaders = {
    'Content-Type': 'application/json',
    'X-Telegram-Init-Data': WebApp.initData || ''
  };

  const fetchAllData = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const [resEvent, resGlobal] = await Promise.all([
        fetch('/api', {
          method: 'POST',
          headers: apiHeaders,
          body: JSON.stringify({ action: 'get-active-event' })
        }),
        fetch('/api', {
          method: 'POST',
          headers: apiHeaders,
          body: JSON.stringify({ action: 'get-leaderboard' })
        })
      ]);

      const [dataEvent, dataGlobal] = await Promise.all([
        resEvent.json().catch(() => ({})),
        resGlobal.json().catch(() => ({}))
      ]);

      const hasEvent = Boolean(dataEvent?.success && dataEvent?.activeEvent);
      if (hasEvent) {
        setActiveEvent(dataEvent.activeEvent);
        setEventLeaderboard(Array.isArray(dataEvent.leaderboard) ? dataEvent.leaderboard : []);
        setTab((prev) => (prev === 'past' || prev === 'referrals' ? 'event' : prev));
      } else {
        setActiveEvent(null);
        setEventLeaderboard([]);
        setTab((prev) => (prev === 'event' ? 'referrals' : prev));
      }

      if (dataGlobal?.success) {
        const rawRefs =
          dataGlobal.topReferrals ||
          dataGlobal.top_referrals ||
          dataGlobal.referrals ||
          [];

        const normalizedRefs = Array.isArray(rawRefs)
          ? rawRefs
              .map((item, idx) => ({
                id: item.id ?? item.userId ?? item.user_id ?? idx,
                username: item.username || 'Usuario',
                score: Number(
                  item.score ??
                    item.referrals_count ??
                    item.referrals ??
                    item.count ??
                    0
                )
              }))
              .sort((a, b) => b.score - a.score)
          : [];

        const rawPast =
          dataGlobal.pastEvents ||
          dataGlobal.past_events ||
          dataGlobal.history ||
          dataGlobal.hallOfFame ||
          [];

        const normalizedPast = Array.isArray(rawPast)
          ? rawPast.map((ev, idx) => ({
              id: ev.id ?? idx,
              title: ev.title || `Temporada #${idx + 1}`,
              end_date: ev.end_date || ev.ended_at || ev.created_at || null,
              winners: Array.isArray(ev.winners)
                ? ev.winners.map((w, wIdx) => ({
                    id: w.id ?? w.userId ?? w.user_id ?? wIdx,
                    username: w.username || 'Usuario',
                    score: Number(w.score ?? w.points ?? w.referrals ?? 0)
                  }))
                : []
            }))
          : [];

        setTopReferrals(normalizedRefs);
        setPastEvents(normalizedPast);
      }
    } catch (e) {
      console.error('Error al cargar ranking en KubaHub:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData(true);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchAllData(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [fetchAllData]);

  useEffect(() => {
    if (!activeEvent || !activeEvent.end_date) return;

    const calculateTimeLeft = () => {
      const diff = new Date(activeEvent.end_date).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('FINALIZADO');
        setActiveEvent(null);
        setTab('past');
        return false;
      }
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      setTimeLeft(`${d}d ${h}h ${m}m`);
      return true;
    };

    if (calculateTimeLeft()) {
      const timer = setInterval(calculateTimeLeft, 60000);
      return () => clearInterval(timer);
    }
  }, [activeEvent]);

  const handleCopyRefLink = () => {
    const botHandle = WebApp.initDataUnsafe?.bot?.username || 'KubaHubBot';
    const refLink = `https://t.me/${botHandle}/app?startapp=${userData?.id || ''}`;
    try {
      navigator.clipboard?.writeText(refLink);
    } catch {}
    toast.success(t?.('ref_toast_copy_ok') || '¡Enlace copiado! Empieza a sumar referidos.');
  };

  const getMedal = (index) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return <span style={{ fontSize: '13px', color: '#94A3B8', fontWeight: '700' }}>#{index + 1}</span>;
  };

  const defaultPrizes = ['1er Lugar', '2do Lugar', '3er Lugar'];
  const prizeList = Array.isArray(activeEvent?.prizes) && activeEvent.prizes.length > 0
    ? activeEvent.prizes.map((p) => (Number(p) > 0 ? `${p} CUP` : p))
    : defaultPrizes;

  return (
    <div style={modernStyles.container} className="fade-in">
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

      <div style={modernStyles.headerRow}>
        <div style={{ width: '48px' }} />
        <h2 style={modernStyles.title}>{t?.('lb_title') || 'Ranking • KubaHub'}</h2>
        <button type="button" onClick={() => fetchAllData(true)} style={modernStyles.refreshBtn}>
          ↻
        </button>
      </div>

      {activeEvent && (
        <div style={modernStyles.eventCard} className="fade-in">
          <div
            style={{
              background: '#090F17',
              color: '#38BDF8',
              padding: '5px 12px',
              borderRadius: '10px',
              fontSize: '11px',
              fontWeight: '800',
              display: 'inline-block',
              marginBottom: '12px',
              textTransform: 'uppercase',
              border: kubaBorder
            }}
          >
            {(t?.('lb_tourney_ends') || 'Finaliza en:')} {timeLeft}
          </div>

          <div style={{ fontSize: '20px', fontWeight: '900', color: '#F1F5F9', marginBottom: '8px', lineHeight: '1.2' }}>
            {activeEvent.title || t?.('lb_tourney_default_title') || 'Torneo KubaHub'}
          </div>

          <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '14px', lineHeight: '1.5', fontWeight: '500' }}>
            {activeEvent.event_type === 'referral'
              ? t?.('lb_tourney_desc_ref') || '¡Invita amigos y sube en el top de referidos para ganar premios!'
              : t?.('lb_tourney_desc_task') || '¡Participa activamente y domina la tabla para asegurar tu premio!'}
          </div>

          <div style={modernStyles.prizeBox}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '22px' }}>🥇</div>
              <div style={{ fontSize: '12px', color: '#38BDF8', fontWeight: '800', marginTop: '4px' }}>{prizeList[0]}</div>
            </div>
            <div style={{ textAlign: 'center', borderLeft: kubaBorder, borderRight: kubaBorder, padding: '0 18px' }}>
              <div style={{ fontSize: '22px' }}>🥈</div>
              <div style={{ fontSize: '12px', color: '#F1F5F9', fontWeight: '800', marginTop: '4px' }}>{prizeList[1] || '—'}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '22px' }}>🥉</div>
              <div style={{ fontSize: '12px', color: '#94A3B8', fontWeight: '800', marginTop: '4px' }}>{prizeList[2] || '—'}</div>
            </div>
          </div>
          {prizeList.length > 3 && (
            <div style={{ fontSize: 11, color: '#94A3B8', textAlign: 'center', marginTop: 8 }}>
              {prizeList.slice(3).map((p, i) => `${i + 4}º: ${p}`).join(' · ')}
            </div>
          )}

          {activeEvent.event_type === 'referral' && (
            <button
              type="button"
              onClick={handleCopyRefLink}
              style={{
                width: '100%',
                marginTop: '16px',
                background: kubaGrad,
                color: '#070C12',
                border: '1px solid rgba(56, 189, 248, 0.55)',
                borderRadius: '12px',
                padding: '13px',
                fontWeight: '800',
                fontSize: '12px',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '0.4px',
                boxShadow: '0 6px 18px rgba(2, 132, 199, 0.3)'
              }}
            >
              {t?.('lb_btn_copy') || 'Copiar Enlace de Invitación'}
            </button>
          )}
        </div>
      )}

      <div style={modernStyles.tabContainer}>
        {activeEvent && (
          <button type="button" onClick={() => setTab('event')} style={modernStyles.tabBtn(tab === 'event')}>
            {t?.('lb_tab_tourney') || 'TORNEO'}
          </button>
        )}
        <button type="button" onClick={() => setTab('referrals')} style={modernStyles.tabBtn(tab === 'referrals')}>
          {t?.('lb_tab_ref') || 'TOP REFERIDOS'}
        </button>
        <button type="button" onClick={() => setTab('past')} style={modernStyles.tabBtn(tab === 'past')}>
          {t?.('lb_tab_hall_of_fame') || 'TOP HISTÓRICO'}
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '36px', color: '#38BDF8', fontWeight: '800', fontSize: '12px', letterSpacing: '0.8px' }}>
          <style>{`@keyframes pulseRank { 0% { opacity: 0.35; } 50% { opacity: 1; } 100% { opacity: 0.35; } }`}</style>
          <div style={{ animation: 'pulseRank 1.5s infinite' }}>{t?.('lb_loading') || 'Cargando Rankings...'}</div>
        </div>
      ) : (
        <div>
          {tab === 'event' && activeEvent && (
            <div className="fade-in">
              {eventLeaderboard.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#94A3B8', padding: '24px', background: '#090F17', borderRadius: '16px', border: kubaBorder }}>
                  {t?.('lb_empty_tourney') || 'No hay participantes aún.'}
                </div>
              ) : (
                <>
                <Podium items={eventLeaderboard} unit="pts" prizes={prizeList} myId={userData?.id} />
                {eventLeaderboard.slice(3).map((item, i) => {
                  const index = i + 3;
                  const isTop3 = false;
                  const itemId = item.userId ?? item.user_id ?? item.id;
                  return (
                    <div key={itemId ?? index} style={modernStyles.rowCard(isTop3)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ fontSize: '20px', width: '28px', textAlign: 'center' }}>{getMedal(index)}</div>
                        <div>
                          <div style={{ fontWeight: '800', color: '#F1F5F9', fontSize: '13px' }}>
                            {item.username && item.username !== 'Usuario' ? `@${item.username}` : `ID: ${itemId}`}
                            {String(userData?.id) === String(itemId) && (
                              <span style={{ color: '#38BDF8', fontSize: '10px', marginLeft: '6px' }}>
                                {t?.('lb_you') || '(TÚ)'}
                              </span>
                            )}
                          </div>
                          {activeEvent && index < prizeList.length && (
                            <div style={{ color: '#38BDF8', fontSize: '10px', fontWeight: '700', marginTop: '3px', textTransform: 'uppercase' }}>
                              {(t?.('lb_securing') || 'Asegurando')} {prizeList[index]}
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ color: isTop3 ? '#38BDF8' : '#F1F5F9', fontWeight: '900', fontSize: '15px' }}>
                        {item.score ?? 0} <span style={{ fontSize: '10px', color: '#94A3B8' }}>{t?.('lb_pts') || 'pts'}</span>
                      </div>
                    </div>
                  );
                })}
                </>
              )}
            </div>
          )}

          {tab === 'referrals' && (
            <div className="fade-in">
              <div style={{ textAlign: 'center', marginBottom: '14px', fontSize: '11px', color: '#38BDF8', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Top por cantidad de referidos activos
              </div>
              {topReferrals.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#94A3B8', padding: '24px', background: '#090F17', borderRadius: '16px', border: kubaBorder }}>
                  {t?.('lb_empty_history') || 'Aún no hay referidos registrados en el ranking.'}
                </div>
              ) : (
                <>
                <Podium items={topReferrals} unit="ref." myId={userData?.id} />
                {topReferrals.slice(3).map((item, i) => {
                  const index = i + 3;
                  const isTop3 = false;
                  return (
                    <div key={item.id ?? index} style={modernStyles.rowCard(isTop3)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ fontSize: '18px', width: '28px', textAlign: 'center' }}>{getMedal(index)}</div>
                        <div style={{ fontWeight: '800', color: '#F1F5F9', fontSize: '13px' }}>
                          {item.username && item.username !== 'Usuario' ? `@${item.username}` : `ID: ${item.id}`}
                          {String(userData?.id) === String(item.id) && (
                            <span style={{ color: '#38BDF8', fontSize: '10px', marginLeft: '6px' }}>
                              {t?.('lb_you') || '(TÚ)'}
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ color: isTop3 ? '#38BDF8' : '#F1F5F9', fontWeight: '900', fontSize: '14px', textAlign: 'right' }}>
                        {item.score}
                        <span style={{ display: 'block', fontSize: '10px', color: '#94A3B8', fontWeight: '700', textTransform: 'uppercase' }}>
                          Referidos
                        </span>
                      </div>
                    </div>
                  );
                })}
                </>
              )}
            </div>
          )}

          {tab === 'past' && (
            <div className="fade-in">
              <div style={{ textAlign: 'center', marginBottom: '14px', fontSize: '11px', color: '#38BDF8', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Top Histórico • Campeones Anteriores
              </div>

              {pastEvents.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#94A3B8', padding: '24px', background: '#090F17', borderRadius: '16px', border: kubaBorder }}>
                  Aún no hay registros históricos en la clasificación.
                </div>
              ) : (
                pastEvents.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      ...modernStyles.rowCard(false),
                      flexDirection: 'column',
                      alignItems: 'stretch',
                      marginBottom: '14px'
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '12px',
                        borderBottom: '1px solid rgba(56, 189, 248, 0.18)',
                        paddingBottom: '8px'
                      }}
                    >
                      <span style={{ fontWeight: '800', color: '#38BDF8', fontSize: '13px', textTransform: 'uppercase' }}>{ev.title}</span>
                      <span style={{ fontSize: '11px', color: '#94A3B8', fontWeight: '600' }}>
                        {ev.end_date ? new Date(ev.end_date).toLocaleDateString() : 'Histórico'}
                      </span>
                    </div>

                    {ev.winners && ev.winners.length > 0 ? (
                      ev.winners.map((w, i) => (
                        <div key={w.id ?? i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '18px' }}>{getMedal(i)}</span>
                            <span style={{ color: '#F1F5F9', fontWeight: '700', fontSize: '13px' }}>
                              {w.username && w.username !== 'Usuario' ? `@${w.username}` : `ID: ${w.id || 'Desconocido'}`}
                            </span>
                          </div>
                          <div style={{ color: '#38BDF8', fontWeight: '800', fontSize: '13px' }}>
                            {w.score} <span style={{ fontSize: '10px', color: '#94A3B8' }}>{t?.('lb_pts') || 'pts'}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8', padding: '8px 0' }}>
                        Ningún jugador clasificó en este registro histórico.
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
