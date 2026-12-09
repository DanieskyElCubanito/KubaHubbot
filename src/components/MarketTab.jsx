import React, { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';

const kubaBorder = '1px solid rgba(56, 189, 248, 0.28)';
const kubaGrad = 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)';
const hubCard = 'linear-gradient(145deg, #0D1520 0%, #132030 100%)';

const Icons = {
  refresh: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
  inbox: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  ),
  lock: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
};

const modernStyles = {
  container: { color: '#F1F5F9', paddingBottom: '24px' },
  title: {
    fontSize: '20px',
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    margin: '10px 0 12px 0',
    color: '#F1F5F9'
  },
  card: {
    background: hubCard,
    border: kubaBorder,
    borderRadius: '18px',
    padding: '18px',
    marginBottom: '14px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
  },
  btnPrimary: {
    flex: 1,
    padding: '13px',
    background: kubaGrad,
    color: '#070C12',
    border: '1px solid rgba(56, 189, 248, 0.55)',
    borderRadius: '12px',
    fontWeight: '800',
    fontSize: '12px',
    cursor: 'pointer',
    boxShadow: '0 6px 18px rgba(2, 132, 199, 0.3)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    transition: 'all 0.2s'
  },
  btnDanger: {
    flex: 1,
    padding: '13px',
    background: '#090F17',
    color: '#F87171',
    border: '1px solid rgba(248, 113, 113, 0.35)',
    borderRadius: '12px',
    fontWeight: '800',
    fontSize: '12px',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    transition: 'all 0.2s'
  }
};

export default function MarketTab({ t, appConfig, userData }) {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(null);

  const cupRate = Number(
    appConfig?.cup_rate ??
      userData?.cup_rate ??
      userData?.cup_price ??
      300
  );

  const apiHeaders = {
    'Content-Type': 'application/json',
    'X-Telegram-Init-Data': WebApp.initData || ''
  };

  const fetchContracts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'get-market-contracts' })
      });
      const data = await res.json();
      if (data?.success) setContracts(data.contracts || []);
    } catch {
      toast.error('Error al sincronizar contratos en KubaHub.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  const handleApprove = async (contractId, text) => {
    setProcessing(contractId);
    const tid = toast.loading('Autorizando y ejecutando contrato...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'approve-marketplace-ad',
          contract_id: contractId,
          text,
          duration_hours: 24
        })
      });
      const data = await res.json();
      if (data?.success) {
        toast.success(data.message || 'Ejecución exitosa', { id: tid });
        fetchContracts();
      } else {
        toast.error(data?.error || 'Fallo en ejecución', { id: tid });
      }
    } catch {
      toast.error('Error de conexión a la red', { id: tid });
    } finally {
      setProcessing(null);
    }
  };

  const pendingContracts = contracts.filter((c) => c.status === 'pending');
  const activeContracts = contracts.filter((c) => c.status === 'active');

  return (
    <div style={modernStyles.container} className="fade-in">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#0D1520',
            color: '#F1F5F9',
            border: kubaBorder
          }
        }}
      />

      <h2 style={modernStyles.title}>{t?.('market_title') || 'Escrow • KubaHub'}</h2>
      <p
        style={{
          textAlign: 'center',
          fontSize: '13px',
          color: '#94A3B8',
          marginBottom: '22px',
          fontWeight: '500',
          lineHeight: '1.5'
        }}
      >
        Autoriza las campañas publicitarias para tu canal. Los fondos se mantienen seguros en Escrow y se liberan automáticamente en 24 horas.
      </p>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px',
          padding: '0 6px'
        }}
      >
        <h3
          style={{
            fontSize: '13px',
            fontWeight: '800',
            color: '#38BDF8',
            margin: 0,
            textTransform: 'uppercase',
            letterSpacing: '0.6px'
          }}
        >
          Solicitudes Pendientes
        </h3>
        <button
          type="button"
          onClick={fetchContracts}
          style={{
            background: '#090F17',
            border: kubaBorder,
            borderRadius: '9px',
            color: '#38BDF8',
            cursor: 'pointer',
            padding: '6px 9px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {Icons.refresh}
        </button>
      </div>

      {loading ? (
        <div
          style={{
            textAlign: 'center',
            color: '#38BDF8',
            fontWeight: '800',
            padding: '36px',
            fontSize: '13px',
            letterSpacing: '1px'
          }}
        >
          Sincronizando red...
        </div>
      ) : pendingContracts.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '36px 20px',
            background: '#090F17',
            borderRadius: '18px',
            border: kubaBorder,
            marginBottom: '22px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
            {Icons.inbox}
          </div>
          <p style={{ color: '#94A3B8', fontSize: '13px', margin: 0, fontWeight: '600' }}>
            Sin solicitudes en cola.
          </p>
        </div>
      ) : (
        pendingContracts.map((contract) => {
          const usdPrice = Number(contract.price || 0);
          const rewardCup =
            contract.price_cup !== undefined
              ? Number(contract.price_cup || 0)
              : Number((usdPrice * cupRate).toFixed(2));

          return (
            <div key={contract.id} style={modernStyles.card}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '12px',
                  borderBottom: '1px solid rgba(56, 189, 248, 0.16)',
                  paddingBottom: '10px'
                }}
              >
                <div style={{ fontWeight: '800', color: '#F1F5F9', fontSize: '13px', letterSpacing: '0.5px' }}>
                  ID: {String(contract.id || '').split('-')[0].toUpperCase()}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '900', color: '#38BDF8', fontSize: '17px' }}>
                    +{rewardCup.toLocaleString('en-US', { maximumFractionDigits: 2 })}{' '}
                    <span style={{ fontSize: '11px' }}>$CUP</span>
                  </div>
                  <div style={{ fontWeight: '600', color: '#94A3B8', fontSize: '11px' }}>
                    ~ ${usdPrice.toFixed(2)} USD
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: '#090F17',
                  padding: '12px',
                  borderRadius: '12px',
                  fontSize: '13px',
                  color: '#94A3B8',
                  marginBottom: '16px',
                  wordBreak: 'break-word',
                  border: kubaBorder
                }}
              >
                Destino: <strong style={{ color: '#F1F5F9' }}>{contract.chat_id}</strong>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" style={modernStyles.btnDanger}>
                  RECHAZAR
                </button>
                <button
                  type="button"
                  onClick={() => handleApprove(contract.id, 'Publicación verificada en KubaHub Escrow')}
                  disabled={processing === contract.id}
                  style={modernStyles.btnPrimary}
                >
                  {processing === contract.id ? 'AUTORIZANDO...' : 'APROBAR (24H)'}
                </button>
              </div>
            </div>
          );
        })
      )}

      <h3
        style={{
          fontSize: '13px',
          fontWeight: '800',
          color: '#38BDF8',
          margin: '28px 0 14px 0',
          padding: '0 6px',
          textTransform: 'uppercase',
          letterSpacing: '0.6px'
        }}
      >
        Contratos Activos (Locked)
      </h3>

      {activeContracts.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '24px 20px',
            background: '#090F17',
            borderRadius: '18px',
            border: kubaBorder
          }}
        >
          <p style={{ fontSize: '13px', color: '#94A3B8', margin: 0, fontWeight: '600' }}>
            Sin fondos retenidos actualmente.
          </p>
        </div>
      ) : (
        activeContracts.map((contract) => {
          const usdPrice = Number(contract.price || 0);
          const lockedCup =
            contract.price_cup !== undefined
              ? Number(contract.price_cup || 0)
              : Number((usdPrice * cupRate).toFixed(2));

          return (
            <div key={contract.id} style={modernStyles.card}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px'
                }}
              >
                <div style={{ fontWeight: '800', color: '#F1F5F9', fontSize: '14px' }}>
                  {contract.chat_id}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '900', color: '#38BDF8', fontSize: '16px' }}>
                    {lockedCup.toLocaleString('en-US', { maximumFractionDigits: 2 })}{' '}
                    <span style={{ fontSize: '11px' }}>$CUP</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {Icons.lock}
                <div style={{ fontSize: '12px', color: '#94A3B8', fontWeight: '600' }}>
                  Fondo retenido en Escrow
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
