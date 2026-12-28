import { useEffect, useState } from 'react';
import { ui } from './adminStyles.jsx';
import { askConfirm } from './dialog.js';

export default function PartnersSection({ apiHeaders }) {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');

  const call = async (body) => {
    const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify(body) });
    const json = await res.json();
    if (!json.success) throw new Error(json.error);
    return json;
  };
  const load = () => call({ action: 'admin-get-partners' }).then((j) => setList(j.partners)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const set = async (p, status, label) => {
    if (!await askConfirm(`¿${label} a ${p.channel}?`)) return;
    await call({ action: 'admin-set-partner', targetId: p.user_id, reason: status }).catch((e) => setError(e.message));
    load();
  };

  return (
    <div style={ui.card}>
      <strong>Partners</strong>
      {error && <p style={{ color: '#FBBF24', fontSize: 12 }}>{error}</p>}
      {list.length === 0 && <p style={{ color: '#94A3B8', fontSize: 12 }}>No hay solicitudes.</p>}
      {list.map((p) => (
        <div key={p.user_id} style={{ borderTop: '1px solid #1e2f44', padding: '10px 0', fontSize: 12 }}>
          <a href={`https://t.me/${p.channel.slice(1)}`} target="_blank" rel="noreferrer" style={{ color: '#38BDF8' }}>{p.channel}</a>
          <div style={{ color: '#94A3B8' }}>ID {p.user_id} · {p.subscribers} subs · {p.status}</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {p.status !== 'approved' && <button type="button" style={ui.btn} onClick={() => set(p, 'approved', 'Aprobar')}>Aprobar</button>}
            {p.status === 'pending' && <button type="button" style={ui.btnDark} onClick={() => set(p, 'rejected', 'Rechazar')}>Rechazar</button>}
            {p.status === 'approved' && <button type="button" style={ui.btnDark} onClick={() => set(p, 'revoked', 'Quitar')}>Quitar</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
