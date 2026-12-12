import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';
import { ui, Icons, kubaBorder, kubaGrad } from './admin/adminStyles';
import WithdrawalsSection from './admin/WithdrawalsSection';
import ConfigSection from './admin/ConfigSection';
import UsersSection from './admin/UsersSection';
import TasksBroadcastSection from './admin/TasksBroadcastSection';
import EventsSection from './admin/EventsSection';

export default function AdminDashboard({ onExitAdmin }) {
  const [adminTab, setAdminTab] = useState('withdrawals'); // withdrawals | config | users | tasks | events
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
    loadStats();
    loadRate();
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
    <div className="fade-in" style={ui.wrapper}>
      <Toaster
        containerStyle={{ zIndex: 9999999 }}
        toastOptions={{ style: { background: '#0D1520', color: '#F1F5F9', border: kubaBorder } }}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h2 style={{ color: '#F1F5F9', fontWeight: '800', margin: 0, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '17px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          {Icons.shield} KubaHub Admin
        </h2>
        {typeof onExitAdmin === 'function' ? (
          <button type="button" onClick={onExitAdmin} style={{ ...ui.btnDark, width: 'auto', padding: '7px 11px', fontSize: '10px', color: '#38BDF8' }}>
            Mini App
          </button>
        ) : (
          <div style={{ width: '0px' }} />
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        <div style={{ ...ui.card, flex: 1, textAlign: 'center', marginBottom: 0, padding: '12px 8px' }}>
          <div style={{ fontSize: '20px', fontWeight: '900', color: '#38BDF8' }}>{stats.users}</div>
          <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '800', marginTop: '2px' }}>JUGADORES</div>
        </div>
        <div style={{ ...ui.card, flex: 1, textAlign: 'center', marginBottom: 0, padding: '12px 8px' }}>
          <div style={{ fontSize: '20px', fontWeight: '900', color: '#F1F5F9' }}>{stats.tasks}</div>
          <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '800', marginTop: '2px' }}>MISIONES</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', background: '#090F17', padding: '5px', borderRadius: '14px', border: kubaBorder, marginBottom: '14px' }}>
        <button type="button" onClick={() => setAdminTab('withdrawals')} style={navBtnStyle(adminTab === 'withdrawals')}>Retiros</button>
        <button type="button" onClick={() => setAdminTab('config')} style={navBtnStyle(adminTab === 'config')}>Sistema</button>
        <button type="button" onClick={() => setAdminTab('users')} style={navBtnStyle(adminTab === 'users')}>Usuarios</button>
        <button type="button" onClick={() => setAdminTab('tasks')} style={navBtnStyle(adminTab === 'tasks')}>Misiones</button>
        <button type="button" onClick={() => setAdminTab('events')} style={navBtnStyle(adminTab === 'events')}>Eventos</button>
      </div>

      {adminTab === 'withdrawals' && <WithdrawalsSection apiHeaders={apiHeaders} />}
      {adminTab === 'config' && <ConfigSection apiHeaders={apiHeaders} />}
      {adminTab === 'users' && <UsersSection apiHeaders={apiHeaders} cupRate={cupRate} />}
      {adminTab === 'tasks' && <TasksBroadcastSection apiHeaders={apiHeaders} onRefreshStats={loadStats} />}
      {adminTab === 'events' && <EventsSection apiHeaders={apiHeaders} />}
    </div>
  );
}
