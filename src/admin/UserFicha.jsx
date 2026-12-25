import { ui } from './adminStyles.jsx';

const muted = { color: '#94A3B8', fontSize: 12 };
const row = { display: 'flex', justifyContent: 'space-between', gap: 10, padding: '7px 0', borderTop: '1px solid #1e2f44', fontSize: 12 };
const day = (d) => (d ? new Date(d).toLocaleDateString() : '—');

function Block({ title, items, children }) {
  return (
    <div style={ui.card}>
      <strong>{title}</strong>
      {items.length === 0 ? <div style={muted}>Sin registros.</div> : items.map(children)}
    </div>
  );
}

export default function UserFicha({ user, cupRate }) {
  const f = user.ficha;
  const cup = (v) => `${(Number(v || 0) * (cupRate || 300)).toFixed(2)} CUP`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
      <div style={ui.card}>
        <strong>{user.username ? `@${user.username}` : 'Sin @usuario'}</strong>
        <div style={muted}>ID {user.id} · Alta {day(user.created_at)}</div>
        <div style={muted}>Ganado en total: {cup(user.total_earnings)} · Racha: día {user.streak_day || 0}</div>
        <div style={muted}>{user.is_banned ? '⛔ Baneado' : '✅ Activo'}</div>
      </div>
      <Block title="Retiros" items={f.withdrawals}>
        {(w) => <div key={w.id} style={row}><span>{day(w.created_at)} · {w.method} · {w.status}</span><span>{cup(w.amount)}</span></div>}
      </Block>
      <Block title={`Referidos (${f.referralCount})`} items={f.referrals}>
        {(r) => <div key={r.id} style={row}><span>{r.username ? `@${r.username}` : 'Sin @usuario'}</span><span style={muted}>{r.id}</span></div>}
      </Block>
      <Block title="Códigos canjeados" items={f.codes}>
        {(c) => <div key={c.code} style={row}>{c.code}</div>}
      </Block>
      <Block title="Últimos movimientos" items={f.history}>
        {(h) => <div key={h.id} style={row}><span>{day(h.created_at)} · {h.title}</span><span style={{ whiteSpace: 'nowrap' }}>{cup(h.amount)}</span></div>}
      </Block>
    </div>
  );
}
