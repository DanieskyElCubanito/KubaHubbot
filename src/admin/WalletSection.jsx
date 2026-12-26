import { useEffect, useState } from 'react';
import { ui } from './adminStyles.jsx';
import { askConfirm } from './dialog.js';

const muted = { fontSize: 12, color: '#94A3B8', lineHeight: 1.5 };

export default function WalletSection({ apiHeaders }) {
  const [info, setInfo] = useState(null);
  const [words, setWords] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const call = async (body) => {
    const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify(body) });
    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'Error');
    return json;
  };

  const load = () => call({ action: 'admin-get-wallet' }).then((j) => setInfo(j.wallet)).catch((e) => setMessage(e.message));
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!await askConfirm('¿Reemplazar la billetera de retiros? Los próximos pagos saldrán de la nueva.')) return;
    setBusy(true);
    setMessage('');
    try {
      await call({ action: 'admin-set-ton-wallet', words });
      setWords('');
      setMessage('✅ Billetera guardada. Comprueba que la dirección sea la tuya.');
      await load();
    } catch (e) {
      setMessage(e.message);
    }
    setBusy(false);
  };

  return (
    <div style={ui.card}>
      <strong>Billetera de retiros TON</strong>
      {info?.address ? (
        <div style={{ ...muted, margin: '10px 0', wordBreak: 'break-all' }}>
          {info.address}<br />
          Saldo: {info.balance ?? '—'} TON · Retiros pendientes: ${info.pendingUsd.toFixed(2)}
        </div>
      ) : <div style={{ ...muted, margin: '10px 0' }}>{info ? 'Sin billetera configurada.' : 'Cargando…'}</div>}

      {info?.isOwner && (
        <>
          <div style={{ ...muted, marginBottom: 8 }}>
            ⚠️ Usa una billetera solo para pagos y con poco saldo. Las palabras se guardan cifradas y no se vuelven a mostrar.
          </div>
          <input type="password" autoComplete="off" autoCapitalize="none" placeholder="12 o 24 palabras separadas por espacios"
            value={words} onChange={(e) => setWords(e.target.value)} style={{ ...ui.input, marginBottom: 8 }} />
          <button type="button" onClick={save} disabled={busy || !words.trim()} style={ui.btn}>
            {busy ? 'Guardando…' : 'Guardar billetera'}
          </button>
        </>
      )}
      {message && <div style={{ ...muted, marginTop: 8 }}>{message}</div>}
    </div>
  );
}
