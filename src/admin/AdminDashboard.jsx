import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';
import { kubaBorder, kubaGrad, hubCard } from './adminStyles.jsx';
import WithdrawalsSection from './WithdrawalsSection.jsx';
import ConfigSection from './ConfigSection.jsx';
import UsersSection from './UsersSection.jsx';
import TasksBroadcastSection from './TasksBroadcastSection.jsx';
import WalletSection from './WalletSection.jsx';
import PartnersSection from './PartnersSection.jsx';
import RulesSection from './RulesSection.jsx';
import SummarySection from './SummarySection.jsx';
import PromoSection from './PromoSection.jsx';
import EventsSection from './EventsSection.jsx';

const shieldIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const wrapperStyle = {
  minHeight: '100dvh',
  width: '100%',
  background: '#070C12',
  color: '#F1F5F9',
  padding: '16px 14px 80px 14px',
  boxSizing: 'border-box',
  maxWidth: '540px',
  margin: '0 auto',
  touchAction: 'pan-y'
};

const statCardStyle = {
  flex: 1,
  textAlign: 'center',
  padding: '12px 8px',
  borderRadius: '18px',
  background: hubCard,
  border: kubaBorder,
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
};

const exitBtnStyle = {
  background: '#090F17',
  color: '#38BDF8',
  fontWeight: '800',
  padding: '7px 11px',
  border: kubaBorder,
  borderRadius: '12px',
  cursor: 'pointer',
  textTransform: 'uppercase',
  fontSize: '10px',
  letterSpacing: '0.4px'
};

const TABS = [
  ['summary', '📊', 'Resumen'],
  ['withdrawals', '💸', 'Retiros'],
  ['users', '👥', 'Usuarios'],
  ['tasks', '🎯', 'Misiones'],
  ['events', '🏆', 'Eventos'],
  ['promos', '🎟️', 'Códigos'],
  ['partners', '🤝', 'Partners'],
  ['rules', '📏', 'Reglas'],
  ['config', '⚙️', 'Sistema']
];

export default function AdminDashboard({ onExitAdmin }) {
  const [adminTab, setAdminTab] = useState('summary');
  const [stats, setStats] = useState({ users: 0, tasks: 0 });
  const [cupRate, setCupRate] = useState(300);

  const apiHeaders = {
    'Content-Type': 'application/json',
    'X-Telegram-Init-Data': WebApp.initData || ''
  };

  const loadStats = async () => {
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-stats' })
      });
      const data = await res.json();
      if (data.success) setStats(data.stats || { users: 0, tasks: 0 });
    } catch {}
  };

  const loadRate = async () => {
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-get-config' })
      });
      const data = await res.json();
      if (data.success && Number(data.config?.cup_rate) > 0) {
        setCupRate(Number(data.config.cup_rate));
      }
    } catch {}
  };

  useEffect(() => {
    try {
      WebApp.ready();
      WebApp.expand();
    } catch {}

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevHtmlHeight = document.documentElement.style.height;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyHeight = document.body.style.height;

    document.documentElement.style.overflow = 'auto';
    document.documentElement.style.height = 'auto';
    document.body.style.overflow = 'auto';
    document.body.style.height = 'auto';

    loadStats();
    loadRate();

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.height = prevHtmlHeight;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.height = prevBodyHeight;
    };
  }, []);

  const navBtnStyle = (active) => ({
    flex: 1,
    minWidth: '62px',
    padding: '9px 6px',
    borderRadius: '10px',
    border: active ? '1px solid rgba(56, 189, 248, 0.55)' : '1px solid transparent',
    background: active ? kubaGrad : 'transparent',
    color: active ? '#070C12' : '#94A3B8',
    fontWeight: '800',
    fontSize: '10px',
    textTransform: 'uppercase',
    cursor: 'pointer'
  });

  return (
    <div className="fade-in" style={wrapperStyle}>
      <Toaster
        containerStyle={{ zIndex: 9999999 }}
        toastOptions={{ style: { background: '#0D1520', color: '#F1F5F9', border: kubaBorder } }}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h2 style={{ color: '#F1F5F9', fontWeight: '800', margin: 0, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '17px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          {shieldIcon} KubaHub Admin
        </h2>
        {typeof onExitAdmin === 'function' ? (
          <button type="button" onClick={onExitAdmin} style={exitBtnStyle}>
            Mini App
          </button>
        ) : (
          <div style={{ width: '0px' }} />
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        <div style={statCardStyle}>
          <div style={{ fontSize: '20px', fontWeight: '900', color: '#38BDF8' }}>{stats.users}</div>
          <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '800', marginTop: '2px' }}>JUGADORES</div>
        </div>
        <div style={statCardStyle}>
          <div style={{ fontSize: '20px', fontWeight: '900', color: '#F1F5F9' }}>{stats.tasks}</div>
          <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '800', marginTop: '2px' }}>MISIONES</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, background: '#090F17', padding: 5, borderRadius: 14, border: kubaBorder, marginBottom: 14 }}>
        {TABS.map(([id, icon, label]) => (
          <button key={id} type="button" onClick={() => setAdminTab(id)} style={{ ...navBtnStyle(adminTab === id), minWidth: 0 }}>
            <div style={{ fontSize: 18, marginBottom: 3 }}>{icon}</div>
            {label}
          </button>
        ))}
      </div>

      {adminTab === 'partners' && <PartnersSection apiHeaders={apiHeaders} />}
      {adminTab === 'rules' && <RulesSection apiHeaders={apiHeaders} />}
      {adminTab === 'summary' && <SummarySection apiHeaders={apiHeaders} cupRate={cupRate} />}
      {adminTab === 'withdrawals' && <WithdrawalsSection apiHeaders={apiHeaders} />}
      {adminTab === 'config' && <WalletSection apiHeaders={apiHeaders} />}
      {adminTab === 'config' && <ConfigSection apiHeaders={apiHeaders} />}
      {adminTab === 'users' && <UsersSection apiHeaders={apiHeaders} cupRate={cupRate} />}
      {adminTab === 'tasks' && <TasksBroadcastSection apiHeaders={apiHeaders} onRefreshStats={loadStats} />}
      {adminTab === 'promos' && <PromoSection apiHeaders={apiHeaders} />}
      {adminTab === 'events' && <EventsSection apiHeaders={apiHeaders} />}
    </div>
  );
}
