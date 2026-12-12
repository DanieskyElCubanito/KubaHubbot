import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { ui, Icons, kubaBorder, isCupWithdrawal } from './adminStyles';

export default function WithdrawalsSection({ apiHeaders }) {
  const [pendingWithdrawals, setPendingWithdrawals] = useState([]);
  const [loadingWithdrawals, setLoadingWithdrawals] = useState(false);
  const [approvingId, setApprovingId] = useState(null);
  const [cupProof, setCupProof] = useState({ base64: '', fileName: '', preview: '' });
  const proofInputRef = useRef(null);

  const loadPendingWithdrawals = async () => {
    setLoadingWithdrawals(true);
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-get-withdrawals' })
      });
      const data = await res.json();
      if (data.success) setPendingWithdrawals(data.withdrawals || []);
    } catch {} finally {
      setLoadingWithdrawals(false);
    }
  };

  useEffect(() => {
    loadPendingWithdrawals();
  }, []);

  const handleProofFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Selecciona una imagen válida (captura del SMS).');
    if (file.size > 6 * 1024 * 1024) return toast.error('La captura no debe superar los 6 MB.');

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      setCupProof({ base64, fileName: file.name, preview: result });
    };
    reader.readAsDataURL(file);
  };

  const submitWithdrawalApproval = async (withdrawalId, proofData = null) => {
    const tid = toast.loading('Autorizando extracción...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-approve-withdrawal',
          withdrawalId,
          proofImageBase64: proofData?.base64 || null,
          proofFileName: proofData?.fileName || 'comprobante_pagosmovil.jpg'
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Extracción autorizada y notificada', { id: tid });
        setApprovingId(null);
        setCupProof({ base64: '', fileName: '', preview: '' });
        loadPendingWithdrawals();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error(err.message || 'Error al procesar la extracción.', { id: tid });
    }
  };

  const handleApproveWithdrawal = async (w) => {
    if (isCupWithdrawal(w)) {
      setApprovingId(w.id);
      setCupProof({ base64: '', fileName: '', preview: '' });
      return;
    }
    if (!window.confirm('¿Confirmas la liquidación de estos activos hacia la billetera del usuario?')) return;
    await submitWithdrawalApproval(w.id, null);
  };

  const handleConfirmCupApproval = async (withdrawalId) => {
    if (!cupProof.base64) {
      return toast.error('Adjunta la captura de pantalla del SMS de Pagos Móvil para aprobar.');
    }
    await submitWithdrawalApproval(withdrawalId, cupProof);
  };

  const handleRejectWithdrawal = async (withdrawalId) => {
    const reason = window.prompt('Motivo de la retención (visible para el jugador):');
    if (reason === null) return;
    const tid = toast.loading('Aplicando retención...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-reject-withdrawal', withdrawalId, reason })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Extracción denegada. Fondos reembolsados.', { id: tid });
        if (approvingId === withdrawalId) setApprovingId(null);
        loadPendingWithdrawals();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error(err.message || 'Error al denegar.', { id: tid });
    }
  };

  return (
    <div style={ui.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#F1F5F9' }}>Extracciones en Cola</h3>
        <button
          type="button"
          onClick={loadPendingWithdrawals}
          style={{ background: '#090F17', border: kubaBorder, borderRadius: '9px', padding: '6px', cursor: 'pointer', display: 'inline-flex' }}
        >
          {Icons.refresh}
        </button>
      </div>

      <input ref={proofInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleProofFileChange} />

      {loadingWithdrawals ? (
        <div style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>Rastreando peticiones...</div>
      ) : pendingWithdrawals.length === 0 ? (
        <div style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>No hay solicitudes pendientes.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '460px', overflowY: 'auto' }}>
          {pendingWithdrawals.map((w) => {
            const isCup = isCupWithdrawal(w);
            const isApprovingThis = approvingId === w.id;
            return (
              <div key={w.id} style={ui.subBox}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#F1F5F9', fontWeight: '800' }}>
                    ID: {w.user_id} · <span style={{ color: '#38BDF8' }}>{isCup ? 'CUP' : (w.method || 'TON').toUpperCase()}</span>
                  </span>
                  <span style={{ fontSize: '13px', color: '#38BDF8', fontWeight: '900' }}>
                    {isCup && w.net_cup != null ? `${Number(w.net_cup).toFixed(2)} $CUP` : `${w.amount} USDT`}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8', marginBottom: '10px', wordBreak: 'break-all' }}>
                  Destino: <strong style={{ color: '#F1F5F9' }}>{w.wallet_address}</strong>
                  {w.confirm_mobile && (
                    <div style={{ marginTop: '3px', color: '#38BDF8' }}>Móvil a confirmar: {w.confirm_mobile}</div>
                  )}
                </div>

                {isApprovingThis && isCup ? (
                  <div style={{ background: '#0D1520', border: kubaBorder, borderRadius: '12px', padding: '10px', marginBottom: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '800', color: '#38BDF8', marginBottom: '8px' }}>
                      CAPTURA SMS PAGOS MÓVIL
                    </div>
                    {cupProof.preview && (
                      <img
                        src={cupProof.preview}
                        alt="Comprobante"
                        style={{ width: '100%', maxHeight: '160px', objectFit: 'contain', borderRadius: '8px', marginBottom: '8px', border: kubaBorder }}
                      />
                    )}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                      <button type="button" onClick={() => proofInputRef.current?.click()} style={{ ...ui.btnDark, flex: 1, padding: '8px', fontSize: '11px' }}>
                        {cupProof.base64 ? 'Cambiar Captura' : 'Adjuntar Captura'}
                      </button>
                      <button type="button" onClick={() => setApprovingId(null)} style={{ ...ui.btnDark, width: 'auto', padding: '8px 12px', fontSize: '11px', color: '#94A3B8' }}>
                        Cancelar
                      </button>
                    </div>
                    <button type="button" onClick={() => handleConfirmCupApproval(w.id)} style={{ ...ui.btn, padding: '10px' }}>
                      Enviar Comprobante y Aprobar
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" onClick={() => handleApproveWithdrawal(w)} style={{ ...ui.btn, flex: 1, padding: '9px' }}>
                      {Icons.check} AUTORIZAR
                    </button>
                    <button type="button" onClick={() => handleRejectWithdrawal(w.id)} style={{ ...ui.btnDark, flex: 1, padding: '9px', color: '#94A3B8' }}>
                      {Icons.cross} DENEGAR
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
