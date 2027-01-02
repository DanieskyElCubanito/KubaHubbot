import React, { useEffect } from 'react';

const ICONS = {
  home: <><path d="M4 11v10h16V11" fill="#FDE68A" /><path d="M2 12L12 3l10 9z" fill="#F43F5E" /><path d="M10 21v-6h4v6z" fill="#92400E" /></>,
  tasks: <><circle cx="12" cy="12" r="10" fill="#F43F5E" /><circle cx="12" cy="12" r="6" fill="#fff" /><circle cx="12" cy="12" r="2.5" fill="#F43F5E" /></>,
  wallet: <><path d="M3 11V9q0-5 6-5h6q6 0 6 5v2z" fill="#D97706" /><path d="M3 11h18v9H3z" fill="#B45309" /><path d="M10 9h4v6h-4z" fill="#FDE047" /></>,
  leaderboard: <><path d="M7 5H3q0 6 5 7M17 5h4q0 6-5 7" fill="none" /><path d="M7 3h10v6a5 5 0 01-10 0z" fill="#FBBF24" /><path d="M10 14h4v4h3v3H7v-3h3z" fill="#F59E0B" /></>,
  referrals: <><ellipse cx="9" cy="7" rx="2.6" ry="6" fill="#fff" /><ellipse cx="15" cy="7" rx="2.6" ry="6" fill="#fff" /><circle cx="12" cy="15" r="7" fill="#fff" /><path d="M9.5 14v1M14.5 14v1M11 18h2" /></>
};

const TABS = [['home', 'INICIO'], ['tasks', 'MISIONES'], ['wallet', 'BÓVEDA'], ['leaderboard', 'RANKING'], ['referrals', 'RED']];

let audio;
const pop = () => {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  } catch {}
};

export default function BottomNav({ activeTab, setActiveTab }) {
  // Sonido en cualquier botón de la app
  useEffect(() => {
    const onClick = (e) => { if (e.target.closest?.('button')) pop(); };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return (
    <nav style={{
      position: 'fixed', bottom: 'calc(8px + env(safe-area-inset-bottom))', left: 8, right: 8,
      maxWidth: 500, margin: '0 auto', display: 'flex', gap: 4, padding: 6, zIndex: 99999,
      borderRadius: 24, background: '#1B1450', border: '3px solid #A78BFA', boxShadow: '0 7px 0 #0E0A2E'
    }}>
      {TABS.map(([id, label]) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => {
              window.Telegram?.WebApp?.HapticFeedback?.selectionChanged();
              setActiveTab(id);
            }}
            style={{
              flex: 1, minWidth: 0, height: 60, padding: 0, border: 0, borderRadius: 17, cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              background: active ? '#FBBF24' : 'transparent',
              boxShadow: active ? '0 4px 0 #B45309' : 'none',
              color: active ? '#3B1F00' : '#DDD3FF'
            }}
          >
            <svg width={active ? 34 : 28} height={active ? 34 : 28} viewBox="0 0 24 24" stroke="#1B1030" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" style={{ filter: 'drop-shadow(0 2px 0 rgba(0,0,0,.45))' }}>
              {ICONS[id]}
            </svg>
            <span style={{ fontSize: 10, fontWeight: 700 }}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}