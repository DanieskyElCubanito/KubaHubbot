import WebApp from '@twa-dev/sdk';
import toast, { Toaster } from 'react-hot-toast';

const kubaBorder = '1px solid rgba(56, 189, 248, 0.28)';
const kubaGrad = 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)';
const hubCard = 'linear-gradient(145deg, #0D1520 0%, #132030 100%)';

const formatChannelLabel = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const cleaned = rawUrl
    .trim()
    .replace(/^https?:\/\/(t\.me|telegram\.me)\//i, '')
    .replace(/^@/, '')
    .split('?')[0];
  return cleaned ? `@${cleaned}` : rawUrl;
};

const Icons = {
  shield: (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
  channel: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2L11 13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  diamond: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="6 3 18 3 22 9 12 21 2 9 6 3" />
      <path d="M11 3 8 9l4 12 4-12-3-6" />
      <path d="M2 9h20" />
    </svg>
  ),
  refresh: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  )
};

const modernJoin = {
  wrapper: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#070C12',
    backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.12) 0%, #070C12 72%)',
    padding: '22px',
    boxSizing: 'border-box',
    color: '#F1F5F9',
    textAlign: 'center'
  },
  iconBadge: {
    width: '64px',
    height: '64px',
    borderRadius: '18px',
    background: hubCard,
    border: kubaBorder,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '14px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
  },
  title: {
    fontSize: '21px',
    fontWeight: '800',
    color: '#F1F5F9',
    textTransform: 'uppercase',
    margin: '0 0 8px 0',
    letterSpacing: '0.8px'
  },
  subtitle: {
    fontSize: '13px',
    color: '#94A3B8',
    lineHeight: '1.55',
    marginBottom: '20px',
    fontWeight: '500',
    maxWidth: '350px'
  },
  card: {
    background: hubCard,
    border: kubaBorder,
    borderRadius: '18px',
    padding: '16px',
    width: '100%',
    maxWidth: '360px',
    marginBottom: '12px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)',
    boxSizing: 'border-box'
  },
  channelTag: {
    display: 'inline-block',
    background: '#090F17',
    border: kubaBorder,
    borderRadius: '8px',
    padding: '5px 10px',
    fontSize: '12px',
    fontWeight: '700',
    color: '#38BDF8',
    fontFamily: 'monospace',
    marginBottom: '12px',
    wordBreak: 'break-all'
  },
  btnJoin: {
    width: '100%',
    background: '#090F17',
    color: '#F1F5F9',
    border: kubaBorder,
    borderRadius: '12px',
    padding: '12px 14px',
    fontSize: '12px',
    fontWeight: '800',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    transition: 'all 0.2s ease'
  },
  btnVerify: {
    width: '100%',
    maxWidth: '360px',
    background: kubaGrad,
    color: '#070C12',
    border: '1px solid rgba(56, 189, 248, 0.55)',
    borderRadius: '14px',
    padding: '14px 16px',
    fontSize: '13px',
    fontWeight: '900',
    marginTop: '12px',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '0.6px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    boxSizing: 'border-box',
    boxShadow: '0 6px 20px rgba(2, 132, 199, 0.35)'
  }
};

export default function ChannelJoin({ channelStatus, setChannelStatus, setMustJoin }) {
  const handleOpenChannel = (url) => {
    if (!url) return;
    const cleanUrl = url.startsWith('@')
      ? `https://t.me/${url.slice(1)}`
      : url.startsWith('http')
      ? url
      : `https://${url}`;
    try {
      WebApp.openTelegramLink(cleanUrl);
    } catch {
      window.open(cleanUrl, '_blank');
    }
  };

  const handleCheckChannels = async () => {
    const tid = toast.loading('Verificando suscripciones en KubaHub...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Telegram-Init-Data': WebApp.initData || ''
        },
        body: JSON.stringify({ action: 'verify-channels' })
      });
      const data = await res.json();

      if (data.allJoined) {
        setMustJoin(false);
        toast.success('¡Acceso Concedido! Bienvenido a KubaHub.', { id: tid });
      } else {
        setChannelStatus({
          c1: data.channel1,
          c2: data.channel2,
          c1_url: data.c1_url,
          c2_url: data.c2_url
        });
        toast.error('Aún falta unirte a uno de los canales indicados.', { id: tid });
      }
    } catch {
      toast.error('Error de conexión. Intenta de nuevo.', { id: tid });
    }
  };

  return (
    <div className="fade-in" style={modernJoin.wrapper}>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#0D1520',
            color: '#F1F5F9',
            border: kubaBorder,
            fontWeight: '600',
            fontSize: '13px'
          }
        }}
      />

      <div style={modernJoin.iconBadge}>{Icons.shield}</div>
      <h2 style={modernJoin.title}>Únete a KubaHub</h2>
      <p style={modernJoin.subtitle}>
        1. Toca el botón de cada canal y únete en Telegram.
        <br />
        2. Vuelve aquí y pulsa <strong style={{ color: '#38BDF8' }}>"Ya me uní, continuar"</strong>.
      </p>

      {channelStatus.c1_url && !channelStatus.c1 && (
        <div style={modernJoin.card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
            {Icons.channel}
            <p style={{ margin: 0, fontWeight: '800', fontSize: '14px', color: '#F1F5F9', letterSpacing: '0.4px' }}>
              Canal Oficial KubaHub
            </p>
          </div>
          <div style={modernJoin.channelTag}>{formatChannelLabel(channelStatus.c1_url)}</div>
          <button
            type="button"
            style={modernJoin.btnJoin}
            onClick={() => handleOpenChannel(channelStatus.c1_url)}
          >
            ABRIR CANAL Y UNIRME
          </button>
        </div>
      )}

      {channelStatus.c2_url && !channelStatus.c2 && (
        <div style={modernJoin.card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
            {Icons.diamond}
            <p style={{ margin: 0, fontWeight: '800', fontSize: '14px', color: '#F1F5F9', letterSpacing: '0.4px' }}>
              Canal Aliado Requerido
            </p>
          </div>
          <div style={modernJoin.channelTag}>{formatChannelLabel(channelStatus.c2_url)}</div>
          <button
            type="button"
            style={modernJoin.btnJoin}
            onClick={() => handleOpenChannel(channelStatus.c2_url)}
          >
            ABRIR CANAL Y UNIRME
          </button>
        </div>
      )}

      <button type="button" style={modernJoin.btnVerify} onClick={handleCheckChannels}>
        {Icons.refresh}
        <span>YA ME UNÍ, CONTINUAR</span>
      </button>
    </div>
  );
}
