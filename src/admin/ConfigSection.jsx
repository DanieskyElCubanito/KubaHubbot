import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { ui, Icons, kubaBorder, kubaGrad } from './adminStyles.jsx';

export default function ConfigSection({ apiHeaders }) {
  const [sysConfig, setSysConfig] = useState({
    master_wallet_gram: '',
    master_wallet_usdt_bep20: '',
    min_withdrawal: 1.67,
    min_withdraw_cup: 500,
    min_deposit_usdt: 5,
    cup_rate: 300,
    ref_percent: 20,
    ref_bonus_gemas: 0,
    mandatory_channel_1: '',
    mandatory_channel_2: '',
    payment_channel_id: '',
    withdrawals_enabled: true,
    deposits_enabled: true,
    tasks_enabled: true
  });

  const [minWithdrawalCupInput, setMinWithdrawalCupInput] = useState('500');
  const [minDepositUsdtInput, setMinDepositUsdtInput] = useState('5');
  const [cupRateInput, setCupRateInput] = useState('300');
  const [refPercent, setRefPercent] = useState('20');
  const [refBonusCup, setRefBonusCup] = useState('0');
  const [savingConfig, setSavingConfig] = useState(false);

  const loadSysConfig = async () => {
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-get-config' })
      });
      const data = await res.json();
      if (data.success && data.config) {
        setSysConfig((prev) => ({
          ...prev,
          ...data.config,
          withdrawals_enabled: data.config.withdrawals_enabled !== false,
          deposits_enabled: data.config.deposits_enabled !== false,
          tasks_enabled: data.config.tasks_enabled !== false
        }));
        const rate = Number(data.config.cup_rate || 300);
        setCupRateInput(String(rate));
        const minCup =
          data.config.min_withdraw_cup != null
            ? Number(data.config.min_withdraw_cup)
            : Number((Number(data.config.min_withdrawal ?? 1.67) * rate).toFixed(0));
        setMinWithdrawalCupInput(String(minCup));
        setMinDepositUsdtInput(String(Number(data.config.min_deposit_usdt ?? 5)));
        setRefPercent(String(data.config.ref_percent ?? 20));
        setRefBonusCup(String(data.config.ref_bonus_gemas ?? 0));
      }
    } catch {}
  };

  useEffect(() => {
    loadSysConfig();
  }, []);

  const buildConfigPayload = (baseConfig) => {
    const rateNum = Number(cupRateInput || baseConfig.cup_rate || 300);
    const minCupNum = Number(minWithdrawalCupInput || baseConfig.min_withdraw_cup || 500);
    const minDepNum = Number(minDepositUsdtInput || baseConfig.min_deposit_usdt || 5);
    const usdtMin = rateNum > 0 ? Number((minCupNum / rateNum).toFixed(6)) : Number(baseConfig.min_withdrawal ?? 1.67);

    return {
      ...baseConfig,
      min_withdrawal: usdtMin,
      min_withdraw_cup: minCupNum,
      min_deposit_usdt: minDepNum,
      cup_rate: rateNum,
      ref_percent: Number(refPercent || 0),
      ref_bonus_gemas: Number(refBonusCup || 0),
      withdrawals_enabled: Boolean(baseConfig.withdrawals_enabled),
      deposits_enabled: Boolean(baseConfig.deposits_enabled),
      tasks_enabled: Boolean(baseConfig.tasks_enabled)
    };
  };

  const toggleFlag = async (key) => {
    const nextValue = !Boolean(sysConfig[key]);
    const updatedConfig = { ...sysConfig, [key]: nextValue };
    setSysConfig(updatedConfig);

    const tid = toast.loading('Guardando estado en Supabase...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-update-config',
          config: buildConfigPayload(updatedConfig)
        })
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(`HTTP ${res.status}: ${rawText.slice(0, 120)}`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      toast.success('Estado guardado en Supabase', { id: tid });
      await loadSysConfig();
    } catch (err) {
      setSysConfig((prev) => ({ ...prev, [key]: !nextValue }));
      toast.error(err?.message || 'No se pudo guardar el cambio', { id: tid, duration: 5000 });
    }
  };

  const handleSaveConfig = async () => {
    const minCupNum = Number(minWithdrawalCupInput);
    const minDepNum = Number(minDepositUsdtInput);
    const rateNum = Number(cupRateInput);

    if (!Number.isFinite(minCupNum) || minCupNum <= 0) {
      return toast.error('Ingresa un mínimo de retiro válido en $CUP.');
    }
    if (!Number.isFinite(minDepNum) || minDepNum <= 0) {
      return toast.error('Ingresa un mínimo de depósito válido en USDT.');
    }
    if (!Number.isFinite(rateNum) || rateNum <= 0) {
      return toast.error('Ingresa una tasa $CUP válida.');
    }

    const tid = toast.loading('Guardando configuración de KubaHub...');
    setSavingConfig(true);
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-update-config',
          config: buildConfigPayload(sysConfig)
        })
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(`HTTP ${res.status}: ${rawText.slice(0, 120)}`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      toast.success('Configuración de KubaHub actualizada', { id: tid });
      await loadSysConfig();
    } catch (err) {
      toast.error(err?.message || 'Error de sincronización', { id: tid, duration: 5000 });
    } finally {
      setSavingConfig(false);
    }
  };

  const renderSwitchRow = (label, desc, enabled, onToggle) => (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 12px',
        borderRadius: '12px',
        background: '#0D1520',
        border: kubaBorder,
        marginBottom: '8px'
      }}
    >
      <div style={{ paddingRight: '10px' }}>
        <div style={{ fontSize: '12px', fontWeight: '800', color: '#F1F5F9' }}>{label}</div>
        <div style={{ fontSize: '10px', color: '#94A3B8', marginTop: '2px' }}>{desc}</div>
      </div>
      <button
        type="button"
        onClick={onToggle}
        style={{
          minWidth: '64px',
          padding: '7px 10px',
          borderRadius: '10px',
          border: enabled ? '1px solid rgba(56, 189, 248, 0.55)' : '1px solid rgba(248, 113, 113, 0.45)',
          background: enabled ? kubaGrad : '#090F17',
          color: enabled ? '#070C12' : '#F87171',
          fontWeight: '900',
          fontSize: '10px',
          cursor: 'pointer',
          textTransform: 'uppercase'
        }}
      >
        {enabled ? 'ON' : 'OFF'}
      </button>
    </div>
  );

  return (
    <div style={ui.card}>
      <h3 style={{ margin: '0 0 14px 0', fontSize: '15px', fontWeight: '800', color: '#F1F5F9', display: 'flex', alignItems: 'center', gap: '6px' }}>
        {Icons.wallet} Configuración del Sistema
      </h3>

      <div style={ui.subBox}>
        <span style={ui.label}>Mantenimiento de Módulos</span>
        {renderSwitchRow(
          'Retiros ($CUP / Cripto)',
          sysConfig.withdrawals_enabled ? 'Activos para usuarios' : 'En mantenimiento (desactivados)',
          Boolean(sysConfig.withdrawals_enabled),
          () => toggleFlag('withdrawals_enabled')
        )}
        {renderSwitchRow(
          'Depósitos (Bóveda)',
          sysConfig.deposits_enabled ? 'Activos para usuarios' : 'En mantenimiento (desactivados)',
          Boolean(sysConfig.deposits_enabled),
          () => toggleFlag('deposits_enabled')
        )}
        {renderSwitchRow(
          'Nuevas Misiones',
          sysConfig.tasks_enabled ? 'Activas para crear/lanzar' : 'En mantenimiento (desactivadas)',
          Boolean(sysConfig.tasks_enabled),
          () => toggleFlag('tasks_enabled')
        )}
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
        <div style={{ flex: 1 }}>
          <span style={ui.label}>MÍNIMO RETIRO ($CUP)</span>
          <input
            type="number"
            placeholder="Ej: 500"
            style={{ ...ui.input, textAlign: 'center', marginBottom: 0 }}
            value={minWithdrawalCupInput}
            onChange={(e) => setMinWithdrawalCupInput(e.target.value)}
          />
        </div>
        <div style={{ flex: 1 }}>
          <span style={ui.label}>MÍNIMO DEPÓSITO (USDT)</span>
          <input
            type="number"
            step="0.5"
            placeholder="Ej: 5"
            style={{ ...ui.input, textAlign: 'center', marginBottom: 0, color: '#38BDF8' }}
            value={minDepositUsdtInput}
            onChange={(e) => setMinDepositUsdtInput(e.target.value)}
          />
        </div>
      </div>

      <div style={{ marginBottom: '12px' }}>
        <span style={ui.label}>TASA $CUP (1 USD = $CUP)</span>
        <input
          type="number"
          placeholder="300"
          style={{ ...ui.input, textAlign: 'center', marginBottom: 0, color: '#38BDF8' }}
          value={cupRateInput}
          onChange={(e) => setCupRateInput(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
        <div style={{ flex: 1 }}>
          <span style={ui.label}>% COMISIÓN REFERIDOS</span>
          <input
            type="number"
            style={{ ...ui.input, textAlign: 'center', marginBottom: 0 }}
            value={refPercent}
            onChange={(e) => setRefPercent(e.target.value)}
          />
        </div>
        <div style={{ flex: 1 }}>
          <span style={ui.label}>BONO ÚNICO ($CUP)</span>
          <input
            type="number"
            style={{ ...ui.input, textAlign: 'center', marginBottom: 0 }}
            value={refBonusCup}
            onChange={(e) => setRefBonusCup(e.target.value)}
          />
        </div>
      </div>

      <div style={ui.subBox}>
        <span style={ui.label}>Canal Obligatorio 1 (URL)</span>
        <input
          type="text"
          placeholder="https://t.me/..."
          style={ui.input}
          value={sysConfig.mandatory_channel_1 || ''}
          onChange={(e) => setSysConfig({ ...sysConfig, mandatory_channel_1: e.target.value })}
        />

        <span style={ui.label}>Canal Obligatorio 2 (URL)</span>
        <input
          type="text"
          placeholder="https://t.me/..."
          style={{ ...ui.input, marginBottom: 0 }}
          value={sysConfig.mandatory_channel_2 || ''}
          onChange={(e) => setSysConfig({ ...sysConfig, mandatory_channel_2: e.target.value })}
        />
      </div>

      <span style={ui.label}>Canal de Notificaciones de Pago (ID o @Username)</span>
      <input
        type="text"
        placeholder="-100... o @CanalPagos"
        style={ui.input}
        value={sysConfig.payment_channel_id || ''}
        onChange={(e) => setSysConfig({ ...sysConfig, payment_channel_id: e.target.value })}
      />

      <span style={ui.label}>Billetera Pública GRAM (Red TON)</span>
      <input
        type="text"
        style={ui.input}
        value={sysConfig.master_wallet_gram || ''}
        onChange={(e) => setSysConfig({ ...sysConfig, master_wallet_gram: e.target.value })}
      />

      <span style={ui.label}>Billetera Pública USDT (Red BEP20)</span>
      <input
        type="text"
        style={ui.input}
        value={sysConfig.master_wallet_usdt_bep20 || ''}
        onChange={(e) => setSysConfig({ ...sysConfig, master_wallet_usdt_bep20: e.target.value })}
      />

      <div style={{ ...ui.subBox, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#94A3B8' }}>
        {Icons.lock} <span>Las llaves privadas de retiro y gas están protegidas en el entorno.</span>
      </div>

      <button type="button" onClick={handleSaveConfig} disabled={savingConfig} style={ui.btn}>
        {savingConfig ? 'Sincronizando...' : 'GUARDAR CONFIGURACIÓN'}
      </button>
    </div>
  );
}
