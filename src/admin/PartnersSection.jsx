import { useEffect, useState } from 'react';
import { ui } from './adminStyles.jsx';
import { askConfirm } from './dialog.js';

export default function PartnersSection({ apiHeaders }) {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  const [checks, setChecks] = useState({});

  const call = async (body) => {
    const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify(body) });
    const json = await res.json();
    if (!json.success) throw new Error(json.error);
    return json;
  };
  const load = () => call({ action: 'admin-get-partners' }).then((j) => setList(j.partners)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const verify = async (p) => {
    setError('');
    setChecks((c) => ({ ...c, [p.user_id]: 'loading' }));
    try {
      const j = await call({ action: 'admin-verify-partner', targetId: p.user_id });
      setChecks((c) => ({ ...c, [p.user_id]: j.check }));
    } catch (e) {
      setError(e.message);
      setChecks((c) => ({ ...c, [p.user_id]: null }));
    }
  };

  const report = (c) => {
    const line = (ok, text) => <div>{ok ? '✅' : '❌'} {text}</div>;
    return (
      <div style={{ background: '#090F17', borderRadius: 10, padding: 10, marginTop: 8, lineHeight: 1.8 }}>
        {line(c.subscribers >= 1000, `${c.subscribers ?? '?'} suscriptores (mínimo 1.000)`)}
        {line(c.botIsAdmin, 'El bot es administrador')}
        {line(c.posts.length > 0, `${c.posts.length} publicación(es) sobre la app en 7 días`)}
        {line(c.activeInvitees > 0, `${c.activeInvitees} invitado(s) activo(s) en 7 días`)}
        {c.posts.map((post) => (
          <a key={post.url} href={post.url} target="_blank" rel="noreferrer" style={{ display: 'block', color: '#38BDF8' }}>
            Ver publicación del {new Date(post.date).toLocaleDateString()}
          </a>
        ))}
      </div>
    );
  };

  const review = async (p, result) => {
    setError('');
    await call({ action: 'admin-review-post', targetId: p.user_id, reason: result }).catch((e) => setError(e.message));
    load();
  };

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
          {p.pending_post && (
            <div style={{ background: '#090F17', borderRadius: 10, padding: 10, marginTop: 8 }}>
              <a href={p.pending_post} target="_blank" rel="noreferrer" style={{ color: '#FBBF24' }}>📨 Ver publicación por revisar</a>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button type="button" style={ui.btn} onClick={() => review(p, 'approved')}>Aprobar</button>
                <button type="button" style={ui.btnDark} onClick={() => review(p, 'rejected')}>Rechazar</button>
              </div>
            </div>
          )}
          <button type="button" style={{ ...ui.btnDark, marginTop: 8 }} onClick={() => verify(p)}>
            {checks[p.user_id] === 'loading' ? 'Verificando…' : '🔍 Verificar canal'}
          </button>
          {checks[p.user_id] && checks[p.user_id] !== 'loading' && report(checks[p.user_id])}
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
