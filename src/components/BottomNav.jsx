import React from 'react';

const TABS = [
  ['home', '🏠', 'nav_home', 'INICIO'],
  ['tasks', '🎯', 'nav_tasks', 'MISIONES'],
  ['wallet', '💰', 'nav_wallet', 'BÓVEDA'],
  ['leaderboard', '🏆', 'nav_leaderboard', 'RANKING'],
  ['referrals', '🐰', 'nav_referrals', 'RED']
];

export default function BottomNav({ activeTab, setActiveTab, t }) {
  const label = (id, key, fallback) => {
    if (id === 'tasks') return t?.('nav_tasks') === 'TAREAS' ? fallback : t?.('nav_tasks') || fallback;
    const value = t?.(key);
    return !value || value === key ? fallback : value;
  };

  return (
    <nav style={{
      position: 'fixed', bottom: 'calc(8px + env(safe-area-inset-bottom))', left: 8, right: 8,
      maxWidth: 500, margin: '0 auto', display: 'flex', gap: 4, padding: 6, zIndex: 99999,
      borderRadius: 24, background: '#1B1450', border: '3px solid #6D4AE0', boxShadow: '0 6px 0 #0E0A2E'
    }}>
      {TABS.map(([id, icon, key, fallback]) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            className="nav-btn"
            onClick={() => {
              window.Telegram?.WebApp?.HapticFeedback?.selectionChanged();
              setActiveTab(id);
            }}
            style={{
              flex: 1, minWidth: 0, height: 58, padding: 0, border: 0, borderRadius: 17, cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              background: active ? '#FBBF24' : 'transparent',
              boxShadow: active ? '0 4px 0 #B45309' : 'none',
              color: active ? '#3B1F00' : '#C4B5FD'
            }}
          >
            <span style={{ fontSize: active ? 27 : 22, lineHeight: 1.1 }}>{icon}</span>
            <span style={{ fontSize: 10, fontWeight: 900, whiteSpace: 'nowrap' }}>{label(id, key, fallback)}</span>
          </button>
        );
      })}
    </nav>
  );
}