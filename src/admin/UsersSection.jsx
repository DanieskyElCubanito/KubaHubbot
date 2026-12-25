import { useState } from 'react';
import toast from 'react-hot-toast';
import { ui, Icons } from './adminStyles';
import UserFicha from './UserFicha.jsx';

export default function UsersSection({ apiHeaders, cupRate = 300 }) {
  const [searchId, setSearchId] = useState('');
  const [foundUser, setFoundUser] = useState(null);
  const [newBalance, setNewBalance] = useState('');
  const [newDepositBalance, setNewDepositBalance] = useState('');
  const [sorteoAmount, setSorteoAmount] = useState('');

  const handleSearchUser = async () => {
    if (!searchId) return toast.error('Introduce un ID o @usuario');
    const tid = toast.loading('Rastreando jugador...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-search-user', targetId: searchId })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setFoundUser(data.user);
        setNewBalance(data.user.balance ?? 0);
        setNewDepositBalance(data.user.deposit_balance ?? 0);
        toast.success('Jugador localizado en la base de datos', { id: tid });
      } else {
        toast.error('Jugador no encontrado', { id: tid });
        setFoundUser(null);
      }
    } catch {
      toast.error('Error en la red de búsqueda', { id: tid });
    }
  };

  const handleUpdateBalance = async () => {
    if (!foundUser) return;
    const tid = toast.loading('Alterando balance del saco...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-update-user', targetId: foundUser.id, update: { balance: Number(newBalance) } })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Saldo actualizado', { id: tid });
        setFoundUser((prev) => ({ ...prev, balance: Number(newBalance) }));
      } else throw new Error();
    } catch {
      toast.error('Error en la alteración', { id: tid });
    }
  };

  const handleUpdateDepositBalance = async () => {
    if (!foundUser) return;
    const tid = toast.loading('Actualizando Bóveda Táctica...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-update-user', targetId: foundUser.id, update: { deposit_balance: Number(newDepositBalance) } })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Bóveda de Campañas actualizada', { id: tid });
        setFoundUser((prev) => ({ ...prev, deposit_balance: Number(newDepositBalance) }));
      } else throw new Error();
    } catch {
      toast.error('Error al inyectar fondos', { id: tid });
    }
  };

  const handleSendSorteo = async () => {
    if (!foundUser) return;
    if (!sorteoAmount || Number(sorteoAmount) <= 0) return toast.error('Ingresa una cantidad válida en $CUP.');

    const rate = Number(cupRate || 300);
    const amountCup = Number(sorteoAmount);
    const amountUsdt = rate > 0 ? amountCup / rate : amountCup / 1000;

    const tid = toast.loading('Acreditando premio y guardando en el historial...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-send-sorteo',
          targetId: foundUser.id,
          amount: amountUsdt,
          amount_cup: amountCup
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('¡Premio enviado exitosamente!', { id: tid });
        setFoundUser((prev) => ({ ...prev, balance: Number(prev.balance) + amountUsdt }));
        setNewBalance((prev) => Number(prev) + amountUsdt);
        setSorteoAmount('');
      } else {
        throw new Error(data.error);
      }
    } catch (e) {
      toast.error(e.message || 'Error al procesar el sorteo', { id: tid });
    }
  };

  const handleToggleBan = async () => {
    if (!foundUser) return;
    const isBanning = !foundUser.is_banned;
    const tid = toast.loading(isBanning ? 'Aplicando sanción disciplinaria...' : 'Levantando sanción...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-update-user', targetId: foundUser.id, update: { is_banned: isBanning } })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(isBanning ? 'Jugador expulsado de la red' : 'Jugador restaurado en el sistema', { id: tid });
        setFoundUser((prev) => ({ ...prev, is_banned: isBanning }));
      } else throw new Error();
    } catch {
      toast.error('Fallo de comando', { id: tid });
    }
  };

  return (
    <div style={ui.card}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: '800', color: '#F1F5F9' }}>Control de Jugadores & Premios</h3>
      <span style={ui.label}>ID de Usuario</span>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
        <input type="text" placeholder="ID o @usuario" style={{ ...ui.input, marginBottom: 0, flex: 1 }} value={searchId} onChange={(e) => setSearchId(e.target.value)} />
        <button type="button" onClick={handleSearchUser} style={{ ...ui.btn, width: 'auto', padding: '0 16px' }}>{Icons.search}</button>
      </div>

      {foundUser && (
        <div style={ui.subBox}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ fontSize: '13px', fontWeight: '800', color: '#F1F5F9' }}>@{foundUser.username} (ID: {foundUser.id})</span>
            <span style={{ fontSize: '10px', color: foundUser.is_banned ? '#F87171' : '#38BDF8', fontWeight: '800' }}>
              {foundUser.is_banned ? 'EXPULSADO' : 'OPERATIVO'}
            </span>
          </div>

          <span style={ui.label}>Bóveda de Campañas (USDT Interno)</span>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
            <input type="number" step="0.01" style={{ ...ui.input, marginBottom: 0, flex: 1 }} value={newDepositBalance} onChange={(e) => setNewDepositBalance(e.target.value)} />
            <button type="button" onClick={handleUpdateDepositBalance} style={{ ...ui.btn, width: 'auto', padding: '0 14px' }}>Guardar</button>
          </div>

          <span style={ui.label}>Saldo Retirable (USDT Interno)</span>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
            <input type="number" step="0.001" style={{ ...ui.input, marginBottom: 0, flex: 1 }} value={newBalance} onChange={(e) => setNewBalance(e.target.value)} />
            <button type="button" onClick={handleUpdateBalance} style={{ ...ui.btn, width: 'auto', padding: '0 14px' }}>Guardar</button>
          </div>

          <span style={ui.label}>Enviar Premio ($CUP)</span>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input type="number" placeholder="Ej: 500" style={{ ...ui.input, marginBottom: 0, flex: 1 }} value={sorteoAmount} onChange={(e) => setSorteoAmount(e.target.value)} />
            <button type="button" onClick={handleSendSorteo} style={{ ...ui.btn, width: 'auto', padding: '0 14px' }}>Enviar</button>
          </div>

          <button type="button" onClick={handleToggleBan} style={ui.btnDark}>
            {foundUser.is_banned ? <>{Icons.restore} RESTAURAR JUGADOR</> : <>{Icons.ban} EXPULSAR JUGADOR</>}
          </button>
        </div>
      )}
      {foundUser?.ficha && <UserFicha user={foundUser} cupRate={cupRate} />}
    </div>
  );
}
