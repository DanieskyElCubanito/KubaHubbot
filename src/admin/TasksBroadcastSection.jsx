import { askConfirm } from './dialog.js';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { ui, Icons, kubaBorder } from './adminStyles';

export default function TasksBroadcastSection({ apiHeaders, onRefreshStats }) {
  const [allTasks, setAllTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const [masterTaskTitle, setMasterTaskTitle] = useState('');
  const [masterTaskUrl, setMasterTaskUrl] = useState('');
  const [masterTaskType, setMasterTaskType] = useState('daily_promo');
  const [masterTaskReward, setMasterTaskReward] = useState('0.01');
  const [isDeployingMaster, setIsDeployingMaster] = useState(false);

  const [bcText, setBcText] = useState('');
  const [bcPhoto, setBcPhoto] = useState('');
  const [bcParse, setBcParse] = useState('');
  const [bcButtons, setBcButtons] = useState([]);
  const [bcSending, setBcSending] = useState(false);
  const [bcProgress, setBcProgress] = useState('');

  const loadAllTasks = async () => {
    setLoadingTasks(true);
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-get-all-tasks' })
      });
      const data = await res.json();
      if (data.success) setAllTasks(data.tasks || []);
    } catch {} finally {
      setLoadingTasks(false);
    }
  };

  useEffect(() => {
    loadAllTasks();
  }, []);

  const handleDeleteTask = async (taskId) => {
    if (!await askConfirm('¿Seguro que deseas purgar esta misión del radar? El capital restante volverá a la bóveda del creador.')) return;
    const tid = toast.loading('Ejecutando eliminación táctica...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'delete-task', taskId, isAdminAction: true })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Misión eliminada permanentemente', { id: tid });
        loadAllTasks();
        onRefreshStats?.();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error(err.message || 'Error al purgar misión.', { id: tid });
    }
  };

  const handleDeployMasterTask = async () => {
    if (!masterTaskTitle.trim() || !masterTaskUrl.trim()) return toast.error('Completa el título y la URL objetivo.');
    if (!masterTaskReward || Number(masterTaskReward) <= 0) return toast.error('Asigna una recompensa válida en USDT.');

    if (masterTaskType === 'partner' || masterTaskType === 'daily_channel') {
      if (!masterTaskUrl.includes('t.me/') && !masterTaskUrl.startsWith('@')) {
        return toast.error('Enlace inválido. Debe ser un canal de Telegram (ej. @MiCanal o https://t.me/MiCanal).');
      }
    }

    const tid = toast.loading('Desplegando misión maestra global...');
    setIsDeployingMaster(true);
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-create-master-task',
          title: masterTaskTitle,
          url: masterTaskUrl,
          type: masterTaskType,
          reward: masterTaskReward
        })
      });
      const data = await res.json();

      if (data.success) {
        toast.success(`¡Misión ${masterTaskType.toUpperCase()} activada!`, { id: tid });
        setMasterTaskTitle('');
        setMasterTaskUrl('');
        loadAllTasks();
        onRefreshStats?.();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error(err.message || 'Error al desplegar la misión.', { id: tid });
    } finally {
      setIsDeployingMaster(false);
    }
  };

  const addBcButton = () => setBcButtons((prev) => (prev.length >= 3 ? prev : [...prev, { text: '', url: '', style: '' }]));
  const updateBcButton = (i, field, value) => setBcButtons((prev) => prev.map((b, idx) => (idx === i ? { ...b, [field]: value } : b)));
  const removeBcButton = (i) => setBcButtons((prev) => prev.filter((_, idx) => idx !== i));

  const handleBroadcast = async () => {
    const text = bcText.trim();
    const photo = bcPhoto.trim();
    if (!text && !photo) return toast.error('Escribe un mensaje o pon una foto.');
    if (photo && !/^https:\/\//.test(photo)) return toast.error('La foto debe ser una URL que empiece por https://');
    const buttons = bcButtons
      .map((b) => ({ text: b.text.trim(), url: b.url.trim(), style: b.style || '' }))
      .filter((b) => b.text || b.url);
    if (buttons.some((b) => !b.text || !/^https:\/\//.test(b.url))) return toast.error('Cada botón necesita texto y una URL que empiece por https://');
    if (!await askConfirm('¿Enviar este mensaje a TODOS los jugadores? No se puede deshacer.')) return;

    setBcSending(true);
    let offset = 0, sent = 0, failed = 0, done = false, guard = 0;
    try {
      while (!done && guard++ < 1000) {
        setBcProgress(`Enviando... ${sent + failed} procesados`);
        const res = await fetch('/api', {
          method: 'POST',
          headers: apiHeaders,
          body: JSON.stringify({ action: 'admin-broadcast', text, photo: photo || null, parseMode: bcParse || null, buttons, offset })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || 'Error en el envío masivo');
        sent += Number(data.sent || 0);
        failed += Number(data.failed || 0);
        offset = Number(data.nextOffset ?? offset);
        done = !!data.done;
      }
      toast.success(`Envío terminado: ${sent} enviados, ${failed} fallidos`);
    } catch (e) {
      toast.error(e.message || 'Error en el envío masivo');
    } finally {
      setBcSending(false);
      setBcProgress('');
    }
  };

  return (
    <>
      <div style={ui.card}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: '800', color: '#F1F5F9', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {Icons.rocket} Despliegue de Misiones Maestras
        </h3>

        <span style={ui.label}>Categoría</span>
        <select style={ui.input} value={masterTaskType} onChange={(e) => setMasterTaskType(e.target.value)}>
          <option value="daily_promo">Diaria (Web / YouTube / App)</option>
          <option value="daily_channel">Diaria (Unirse a Canal)</option>
          <option value="partner">Alianza Estratégica</option>
        </select>

        <span style={ui.label}>Título Público</span>
        <input type="text" placeholder="Ej. Check-in Diario" style={ui.input} value={masterTaskTitle} onChange={(e) => setMasterTaskTitle(e.target.value)} />

        <span style={ui.label}>URL Objetivo</span>
        <input type="text" placeholder="https://..." style={ui.input} value={masterTaskUrl} onChange={(e) => setMasterTaskUrl(e.target.value)} />

        <span style={ui.label}>Recompensa en USDT</span>
        <input type="number" step="0.001" style={ui.input} value={masterTaskReward} onChange={(e) => setMasterTaskReward(e.target.value)} />

        <button type="button" onClick={handleDeployMasterTask} disabled={isDeployingMaster} style={ui.btn}>
          {isDeployingMaster ? 'PROCESANDO...' : 'LANZAR MISIÓN GLOBAL'}
        </button>
      </div>

      <div style={ui.card}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: '800', color: '#F1F5F9' }}>Envío Masivo a Jugadores</h3>
        <span style={ui.label}>Mensaje</span>
        <textarea rows={3} style={{ ...ui.input, resize: 'vertical', fontFamily: 'inherit' }} value={bcText} onChange={(e) => setBcText(e.target.value)} />

        <span style={ui.label}>Foto (opcional, https://)</span>
        <input type="text" placeholder="https://..." style={ui.input} value={bcPhoto} onChange={(e) => setBcPhoto(e.target.value)} />

        <span style={ui.label}>Formato</span>
        <select style={ui.input} value={bcParse} onChange={(e) => setBcParse(e.target.value)}>
          <option value="">Texto normal</option>
          <option value="HTML">HTML</option>
        </select>

        {bcButtons.map((b, i) => (
          <div key={i} style={ui.subBox}>
            <input type="text" placeholder="Texto del botón" style={ui.input} value={b.text} onChange={(e) => updateBcButton(i, 'text', e.target.value)} />
            <input type="text" placeholder="https://..." style={ui.input} value={b.url} onChange={(e) => updateBcButton(i, 'url', e.target.value)} />
            <button type="button" onClick={() => removeBcButton(i)} style={{ ...ui.btnDark, padding: '8px', fontSize: '11px', color: '#94A3B8' }}>
              Quitar botón
            </button>
          </div>
        ))}

        {bcButtons.length < 3 && (
          <button type="button" onClick={addBcButton} style={{ ...ui.btnDark, marginBottom: '10px' }}>
            + Añadir botón
          </button>
        )}

        {bcProgress && <p style={{ fontSize: '11px', color: '#38BDF8', textAlign: 'center', margin: '0 0 8px 0' }}>{bcProgress}</p>}
        <button type="button" onClick={handleBroadcast} disabled={bcSending} style={ui.btn}>
          {bcSending ? 'ENVIANDO...' : 'ENVIAR A TODOS'}
        </button>
      </div>

      <div style={ui.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#F1F5F9' }}>Auditoría Global de Misiones</h3>
          <button type="button" onClick={loadAllTasks} style={{ background: '#090F17', border: kubaBorder, borderRadius: '9px', padding: '6px', cursor: 'pointer', display: 'inline-flex' }}>
            {Icons.refresh}
          </button>
        </div>

        {loadingTasks ? (
          <div style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>Sincronizando radares...</div>
        ) : allTasks.length === 0 ? (
          <div style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>No hay misiones activas.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '320px', overflowY: 'auto' }}>
            {allTasks.map((task) => (
              <div key={task.id} style={ui.subBox}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <strong style={{ fontSize: '12px', color: '#F1F5F9' }}>{task.title}</strong>
                  <span style={{ fontSize: '10px', color: '#38BDF8', fontWeight: '800' }}>{String(task.status || '').toUpperCase()}</span>
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8', marginBottom: '6px', wordBreak: 'break-all' }}>{task.url}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', color: '#94A3B8' }}>
                  <span>Creador: {task.creator_id}</span>
                  <span>{task.completions_done}/{task.completions_total}</span>
                </div>
                <div style={{ marginTop: '8px', textAlign: 'right' }}>
                  <button type="button" onClick={() => handleDeleteTask(task.id)} style={{ ...ui.btnDark, width: 'auto', display: 'inline-flex', padding: '6px 10px', fontSize: '11px', color: '#38BDF8' }}>
                    {Icons.trash} Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
