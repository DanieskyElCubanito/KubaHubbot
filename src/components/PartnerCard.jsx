import { useEffect, useState } from 'react';

const box = { background: '#0D1520', border: '1px solid #27547a', borderRadius: 16, padding: 16, marginBottom: 14, fontSize: 12, color: '#94A3B8' };

const call = async (body) => {
  const res = await fetch('/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Telegram-Init-Data': window.Telegram?.WebApp?.initData || '' },
    body: JSON.stringify(body)
  });
  return res.json();
};

export default function PartnerCard() {
  const [partner, setPartner] = useState(null);
  const [channel, setChannel] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    call({ action: 'partner-status' }).then((d) => { setPartner(d.partner || null); setFeatured(d.featured || []); }).catch(() => {});
  }, []);

  const renew = async () => {
    setBusy(true);
    setMessage('');
    try {
      const d = await call({ action: 'partner-renew' });
      if (d.success) { setPartner(d.partner); setMessage('✅ Renovado por 7 días.'); }
      else setMessage(d.error);
    } catch {
      setMessage('Sin conexión. Inténtalo de nuevo.');
    }
    setBusy(false);
  };
  const daysLeft = Math.max(0, Math.ceil((Date.parse(partner?.expires_at) - Date.now()) / 86400000)) || 0;
  const member = ['approved', 'paused'].includes(partner?.status);

  const apply = async () => {
    setBusy(true);
    setMessage('');
    try {
      const d = await call({ action: 'partner-apply', channel });
      if (d.success) setPartner(d.partner);
      else setMessage(d.error);
    } catch {
      setMessage('Sin conexión. Inténtalo de nuevo.');
    }
    setBusy(false);
  };

  return (
    <div style={box}>
      <strong style={{ color: '#F1F5F9', fontSize: 14 }}>🤝 Programa Partners</strong>
      {member ? (
        <>
          {partner.status === 'approved'
            ? <p>✔️ Partner con {partner.channel}. Te quedan <strong style={{ color: '#38BDF8' }}>{daysLeft} día(s)</strong>.</p>
            : <p style={{ color: '#FBBF24' }}>⏸️ En pausa: publica sobre la app en {partner.channel} y verifica para reactivar.</p>}
          <button type="button" onClick={renew} disabled={busy}
            style={{ width: '100%', padding: 11, borderRadius: 10, border: 0, background: '#38BDF8', color: '#070C12', fontWeight: 800 }}>
            {busy ? 'Revisando tu canal…' : '✅ Verificar publicación'}
          </button>
        </>
      ) : partner?.status === 'pending' ? (
        <p>⏳ Solicitud de {partner.channel} en revisión.</p>
      ) : (
        <>
          <p>Comisión doble y hasta 1.000 CUP al día. Requisitos: 1.000 suscriptores, el bot como administrador, una publicación semanal y usuarios activos cada 7 días.</p>
          <input value={channel} onChange={(e) => setChannel(e.target.value)} placeholder="@tucanal"
            style={{ width: '100%', boxSizing: 'border-box', padding: 11, borderRadius: 10, border: '1px solid #27547a', background: '#090F17', color: '#F1F5F9', marginBottom: 8 }} />
          <button type="button" onClick={apply} disabled={busy || !channel.trim()}
            style={{ width: '100%', padding: 11, borderRadius: 10, border: 0, background: '#38BDF8', color: '#070C12', fontWeight: 800 }}>
            {busy ? 'Comprobando…' : 'Solicitar ser Partner'}
          </button>
        </>
      )}
      {featured.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <strong style={{ color: '#F1F5F9' }}>⭐ Canales destacados</strong>
          {featured.map((name) => (
            <button key={name} type="button"
              onClick={() => window.Telegram?.WebApp?.openTelegramLink(`https://t.me/${name.slice(1)}`)}
              style={{ display: 'flex', width: '100%', justifyContent: 'space-between', marginTop: 8, padding: 11, borderRadius: 10, border: '1px solid #27547a', background: '#090F17', color: '#F1F5F9' }}>
              <span>{name}</span><span style={{ color: '#38BDF8', fontWeight: 800 }}>Unirme</span>
            </button>
          ))}
        </div>
      )}
      {message && <p style={{ color: '#FBBF24' }}>{message}</p>}
    </div>
  );
}
