import { useEffect, useState } from 'react';
import { ui } from './adminStyles.jsx';

const NAMES = {
  'admin-approve-withdrawal': '✅ Aprobó retiro',
  'admin-reject-withdrawal': '❌ Rechazó retiro',
  'admin-update-user': '👤 Editó usuario',
  'admin-update-config': '⚙️ Cambió configuración',
  'admin-create-promo': '🎟️ Creó código',
  'admin-toggle-promo': '⏯️ Pausó/activó código',
  'admin-delete-promo': '🗑️ Borró código',
  'admin-broadcast': '📣 Envió difusión'
};

export default function SummarySection({ apiHeaders, cupRate }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-summary' }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setData(json.summary);
    } catch (e) {
      setError(e.message || 'No se pudo cargar');
    }
  };

  useEffect(() => { load(); }, []);

  if (error) return <div style={ui.card}>{error} <button type="button" onClick={load}>Reintentar</button></div>;
  if (!data) return <div style={ui.card}>Cargando resumen…</div>;

  const cup = (v) => `${(v * (cupRate || 300)).toFixed(2)} CUP`;
  const cards = [
    ['Saldo que debes', cup(data.owed)],
    ['En bóveda', cup(data.vault)],
    [`Retiros pendientes (${data.pendingCount})`, cup(data.pendingSum)],
    ['Aprobado hoy', cup(data.paidToday)],
    ['Usuarios', data.users],
    ['Nuevos hoy', data.newToday ?? '—']
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {cards.map(([label, value]) => (
          <div key={label} style={{ ...ui.card, margin: 0, padding: 14 }}>
            <div style={{ fontSize: 11, color: '#94A3B8' }}>{label}</div>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#38BDF8', marginTop: 6 }}>{value}</div>
          </div>
        ))}
      </div>
      <div style={ui.card}>
        <strong>Registro de acciones</strong>
        {data.logs.length === 0 && <p style={{ fontSize: 12, color: '#94A3B8' }}>Aún no hay acciones.</p>}
        {data.logs.map((l) => (
          <div key={l.id} style={{ borderTop: '1px solid #1e2f44', padding: '8px 0', fontSize: 12 }}>
            <div>{NAMES[l.action] || l.action}</div>
            <div style={{ color: '#94A3B8', wordBreak: 'break-word' }}>
              {new Date(l.created_at).toLocaleString()} · admin {l.admin_id}<br />{JSON.stringify(l.details)}
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={load} style={ui.btnDark}>Actualizar</button>
    </div>
  );
}
