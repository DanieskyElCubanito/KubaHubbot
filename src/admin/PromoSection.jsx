import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { ui, Icons, kubaBorder, kubaGrad } from './adminStyles.jsx';

export default function PromoSection({ apiHeaders }) {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [code, setCode] = useState('');
  const [rewardCup, setRewardCup] = useState('100');
  const [maxUses, setMaxUses] = useState('50');
  const [expiresAt, setExpiresAt] = useState('');

  const loadPromos = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-get-promos' })
      });
      const data = await res.json();
      if (data.success) setPromos(data.promos || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    loadPromos();
  }, []);

  const handleCreatePromo = async (e) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const rewardNum = Number(rewardCup);
    const usesNum = Number(maxUses);

    if (!cleanCode || cleanCode.length < 3) {
      return toast.error('Escribe un código de al menos 3 caracteres.');
    }
    if (!Number.isFinite(rewardNum) || rewardNum <= 0) {
      return toast.error('Ingresa una recompensa válida en $CUP.');
    }
    if (!Number.isInteger(usesNum) || usesNum <= 0) {
      return toast.error('Ingresa un límite de usos válido (entero mayor a 0).');
    }

    setCreating(true);
    const tid = toast.loading('Creando código promocional...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-create-promo',
          code: cleanCode,
          reward_cup: rewardNum,
          max_uses: usesNum,
          expires_at: expiresAt ? new Date(expiresAt).toISOString() : null
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'No se pudo crear el código.');
      }
      toast.success(`Código ${cleanCode} creado`, { id: tid });
      setCode('');
      setExpiresAt('');
      await loadPromos();
    } catch (err) {
      toast.error(err?.message || 'Error al crear código', { id: tid });
    } finally {
      setCreating(false);
    }
  };

  const handleTogglePromo = async (promo) => {
    const nextActive = promo.is_active === false;
    const tid = toast.loading(nextActive ? 'Activando código...' : 'Pausando código...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-toggle-promo',
          promoId: promo.code,
          is_active: nextActive
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error al actualizar código.');
      }
      toast.success(nextActive ? 'Código activado' : 'Código pausado', { id: tid });
      await loadPromos();
    } catch (err) {
      toast.error(err?.message || 'Error de sincronización', { id: tid });
    }
  };

  const handleDeletePromo = async (promoId) => {
    const tid = toast.loading('Eliminando código...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-delete-promo',
          promoId
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error al eliminar código.');
      }
      toast.success('Código eliminado', { id: tid });
      await loadPromos();
    } catch (err) {
      toast.error(err?.message || 'Error de sincronización', { id: tid });
    }
  };

  return (
    <div style={ui.card}>
      <h3 style={{ margin: '0 0 14px 0', fontSize: '15px', fontWeight: '800', color: '#F1F5F9', display: 'flex', alignItems: 'center', gap: '6px' }}>
        {Icons.gift} Códigos Promocionales
      </h3>

      <form onSubmit={handleCreatePromo} style={ui.subBox}>
        <span style={ui.label}>CÓDIGO (SE GUARDA EN MAYÚSCULAS)</span>
        <input
          type="text"
          placeholder="Ej: KUBA100"
          style={{ ...ui.input, textTransform: 'uppercase' }}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <div style={{ flex: 1 }}>
            <span style={ui.label}>PREMIO ($CUP)</span>
            <input
              type="number"
              min="1"
              step="1"
              style={{ ...ui.input, textAlign: 'center', marginBottom: 0, color: '#38BDF8' }}
              value={rewardCup}
              onChange={(e) => setRewardCup(e.target.value)}
            />
          </div>
          <div style={{ flex: 1 }}>
            <span style={ui.label}>MÁXIMO DE USOS</span>
            <input
              type="number"
              min="1"
              step="1"
              style={{ ...ui.input, textAlign: 'center', marginBottom: 0 }}
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
            />
          </div>
        </div>

        <span style={ui.label}>EXPIRA (OPCIONAL)</span>
        <input
          type="datetime-local"
          style={ui.input}
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
        />

        <button type="submit" disabled={creating} style={ui.btn}>
          {creating ? 'Creando...' : 'CREAR CÓDIGO PROMO'}
        </button>
      </form>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <span style={{ ...ui.label, marginBottom: 0 }}>CÓDIGOS ACTIVOS Y REGISTROS</span>
        <button type="button" onClick={loadPromos} style={{ ...ui.btnDark, padding: '6px 10px', fontSize: '10px', color: '#38BDF8' }}>
          Actualizar
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '12px', padding: '16px' }}>Cargando códigos...</div>
      ) : promos.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '12px', padding: '16px' }}>No hay códigos creados todavía.</div>
      ) : (
        promos.map((p) => {
          const active = p.is_active !== false;
          const used = Number(p.uses_count || 0);
          const limit = Number(p.max_uses || 0);
          return (
            <div
              key={p.code}
              style={{
                background: '#0D1520',
                border: kubaBorder,
                borderRadius: '12px',
                padding: '10px 12px',
                marginBottom: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '900', color: '#F1F5F9' }}>{p.code}</span>
                  <span
                    style={{
                      fontSize: '9px',
                      fontWeight: '800',
                      padding: '2px 6px',
                      borderRadius: '6px',
                      background: active ? kubaGrad : '#090F17',
                      color: active ? '#070C12' : '#F87171',
                      border: active ? 'none' : '1px solid rgba(248, 113, 113, 0.4)'
                    }}
                  >
                    {active ? 'ACTIVO' : 'PAUSADO'}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#38BDF8', fontWeight: '800', marginTop: '2px' }}>
                  +{Number(p.reward_cup || 0)} $CUP • Usos: {used}/{limit}
                </div>
                {p.expires_at && (
                  <div style={{ fontSize: '10px', color: '#94A3B8', marginTop: '2px' }}>
                    Vence: {new Date(p.expires_at).toLocaleString()}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => handleTogglePromo(p)}
                  style={{ ...ui.btnDark, padding: '6px 9px', fontSize: '10px', color: '#38BDF8' }}
                >
                  {active ? 'Pausar' : 'Activar'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeletePromo(p.code)}
                  style={{ ...ui.btnDark, padding: '6px 9px', fontSize: '10px', color: '#F87171', borderColor: 'rgba(248, 113, 113, 0.35)' }}
                >
                  Borrar
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
