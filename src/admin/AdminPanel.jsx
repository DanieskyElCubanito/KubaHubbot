import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';
import { ui, Icons, kubaBorder, kubaGrad } from './adminStyles';
import WithdrawalsSection from './WithdrawalsSection';
import ConfigSection from './ConfigSection';
import EventsSection from './EventsSection';
import UsersSection from './UsersSection';
import TasksBroadcastSection from './TasksBroadcastSection';

export default function AdminPanel({ onExitAdmin }) {
  const [section, setSection] = useState('withdrawals'); // withdrawals | config | users | tasks | events
  const [stats, setStats] = useState({ users: 0, tasks: 0 });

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
      if (data.success) setStats(data.stats);
    } catch {}
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleOpenMiniAppLink = () => {
    const appUrl = `${window.location.origin}/`;
    if (typeof onExitAdmin === 'function') {
      onExitAdmin();
    } else {
      window.location.href = appUrl;
    }
  };

  const navItems = [
    { id: 'withdrawals', label: 'Retiros' },
    { id: 'config', label: 'Sistema' },
    { id: 'users', label: 'Usuarios' },
    { id: 'tasks', label: 'Misiones' },
    { id: 'events', label: 'Eventos' }
  ];

  return (
    <div className="fade-in" style={ui.wrapper}>
      <Toaster
        containerStyle={{ zIndex: 9999999 }}
        toastOptions={{ style: { background: '#0D1520', color: '#F1F5F9', border: kubaBorder } }}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h2 style={{ color: '#F1F5F9', fontWeight: '800', margin: 0, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '17px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          {Icons.shield} KubaHub Admin
        </h2>
        <button
          type="button"
          onClick={handleOpenMiniAppLink}
          style={{ ...ui.btnDark, width: 'auto', padding: '7px 12px', fontSize: '10px', color: '#38BDF8' }}
        >
          Mini App
        </button>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
        <div style={{ ...ui.card, flex: 1, textAlign: 'center', marginBottom: 0, padding: '12px 10px' }}>
          <div style={{ fontSize: '20px', fontWeight: '900', color: '#38BDF8' }}>{stats.users}</div>
          <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '800', marginTop: '2px' }}>JUGADORES</div>
        </div>
        <div style={{ ...ui.card, flex: 1, textAlign: 'center', marginBottom: 0, padding: '12px 10px' }}>
          <div style={{ fontSize: '20px', fontWeight: '900', color: '#F1F5F9' }}>{stats.tasks}</div>
          <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '800', marginTop: '2px' }}>MISIONES</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', background: '#090F17', padding: '5px', borderRadius: '14px', border: kubaBorder, marginBottom: '14px' }}>
        {navItems.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              style={{
                flex: 1,
                minWidth: '64px',
                padding: '9px 6px',
                borderRadius: '10px',
                border: active ? '1px solid rgba(56, 189, 248, 0.55)' : '1px solid transparent',
                background: active ? kubaGrad : 'transparent',
                color: active ? '#070C12' : '#94A3B8',
                fontWeight: '800',
                fontSize: '10px',
                textTransform: 'uppercase',
                cursor: 'pointer'
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {section === 'withdrawals' && <WithdrawalsSection apiHeaders={apiHeaders} />}
      {section === 'config' && <ConfigSection apiHeaders={apiHeaders} />}
      {section === 'users' && <UsersSection apiHeaders={apiHeaders} />}
      {section === 'tasks' && <TasksBroadcastSection apiHeaders={apiHeaders} onRefreshStats={loadStats} />}
      {section === 'events' && <EventsSection apiHeaders={apiHeaders} />}
    </div>
  );
}
