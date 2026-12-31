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
  const [link, setLink] = useState('');

  useEffect(() => {
    call({ action: 'partner-status' }).then((d) => setPartner(d.partner || null)).catch(() => {});
  }, []);

  const renew = async () => {
    setBusy(true);
    setMessage('');
    try {
      const d = await call({ action: 'partner-renew', link });
      if (d.success) { setPartner((p) => ({ ...p, pending_post: link })); setLink(''); }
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
            : <p style={{ color: '#FBBF24' }}>⏸️ En pausa: publica sobre la app en {partner.channel} y envía el enlace para reactivar.</p>}
          {partner.pending_post ? (
            <p>⏳ Publicación enviada, en revisión.</p>
          ) : (
            <>
              <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://t.me/tucanal/123"
                style={{ width: '100%', boxSizing: 'border-box', padding: 11, borderRadius: 10, border: '1px solid #27547a', background: '#090F17', color: '#F1F5F9', marginBottom: 8 }} />
              <button type="button" onClick={renew} disabled={busy || !link.trim()}
                style={{ width: '100%', padding: 11, borderRadius: 10, border: 0, background: '#38BDF8', color: '#070C12', fontWeight: 800 }}>
                {busy ? 'Enviando…' : '📨 Enviar publicación'}
              </button>
            </>
          )}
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
      {message && <p style={{ color: '#FBBF24' }}>{message}</p>}
    </div>
  );
}
