import { askConfirm } from './dialog.js';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { ui, Icons, kubaBorder } from './adminStyles';

export default function EventsSection({ apiHeaders }) {
  const [activeEvent, setActiveEvent] = useState(null);
  const [loadingEvent, setLoadingEvent] = useState(false);
  const [eventTitle, setEventTitle] = useState('Temporada Clasificatoria KubaHub');
  const [eventType, setEventType] = useState('referral');
  const [eventDays, setEventDays] = useState(7);
  const [prizes, setPrizes] = useState(['500', '300', '200']);
  const [pastEvents, setPastEvents] = useState([]);
  const [loadingPast, setLoadingPast] = useState(false);

  const loadActiveEvent = async () => {
    setLoadingEvent(true);
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'get-active-event' }) });
      const data = await res.json();
      if (data.success && data.activeEvent) setActiveEvent(data.activeEvent);
      else setActiveEvent(null);
    } catch {} finally {
      setLoadingEvent(false);
    }
  };

  const loadPastEvents = async () => {
    setLoadingPast(true);
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-get-past-events' }) });
      const data = await res.json();
      if (data.success) setPastEvents(data.pastEvents || []);
    } catch {} finally {
      setLoadingPast(false);
    }
  };

  useEffect(() => {
    loadActiveEvent();
    loadPastEvents();
  }, []);

  const handleCreateEvent = async () => {
    if (!eventTitle.trim()) return toast.error('Requiere un título de Temporada.');
    if (prizes.some((p) => !(Number(p) > 0))) return toast.error('Cada ganador necesita un premio mayor que 0.');
    const daysNum = Math.max(1, Number(eventDays) || 7);
    const tid = toast.loading('Iniciando despliegue de temporada...');
    try {
      const startDate = new Date().toISOString();
      const endDate = new Date(Date.now() + daysNum * 86400000).toISOString();

      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-create-event',
          title: eventTitle.trim(),
          event_type: eventType,
          start_date: startDate,
          end_date: endDate,
          prizes: prizes.map(Number)
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('¡Temporada clasificatoria activada!', { id: tid });
        await loadActiveEvent();
      } else {
        throw new Error(data.error);
      }
    } catch (e) {
      toast.error(e.message || 'Error de inicialización', { id: tid });
    }
  };

  const handleManageEvent = async (newStatus) => {
    if (!activeEvent) return;
    const confirmMsg = newStatus === 'deleted'
      ? '¿Purgar la temporada actual sin dejar rastro?'
      : '¿Cerrar el ciclo de temporada y registrar a los campeones?';
    if (!await askConfirm(confirmMsg)) return;

    const tid = toast.loading('Sobreescribiendo protocolos de temporada...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-manage-event', eventId: String(activeEvent.id), newStatus })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Temporada actualizada con éxito', { id: tid });
        loadActiveEvent();
        loadPastEvents();
      } else {
        throw new Error(data.error);
      }
    } catch (e) {
      toast.error(e.message || 'Fallo en sobreescritura', { id: tid });
    }
  };

  return (
    <div style={ui.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#F1F5F9', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {Icons.trophy} Control de Temporadas
        </h3>
        <button type="button" onClick={loadActiveEvent} style={{ background: '#090F17', border: kubaBorder, borderRadius: '9px', padding: '6px', cursor: 'pointer', display: 'inline-flex' }}>
          {Icons.refresh}
        </button>
      </div>

      {loadingEvent ? (
        <div style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>Escaneando radar de eventos...</div>
      ) : activeEvent ? (
        <div style={ui.subBox}>
          <div style={{ textAlign: 'center', marginBottom: '12px' }}>
            <div style={{ color: '#38BDF8', fontSize: '10px', fontWeight: '800', letterSpacing: '0.8px' }}>TEMPORADA EN CURSO</div>
            <div style={{ fontSize: '18px', fontWeight: '900', color: '#F1F5F9', marginTop: '4px' }}>{activeEvent.title}</div>
            <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>
              Modo: <strong style={{ color: '#F1F5F9' }}>{activeEvent.event_type === 'referral' ? 'Reclutar Aliados' : 'Cazar Misiones'}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14, background: '#0D1520', padding: 10, borderRadius: 12, border: kubaBorder }}>
            {(activeEvent.prizes || []).map((p, i) => (
              <div key={i} style={{ fontSize: 11, fontWeight: 800, color: '#38BDF8' }}>{i + 1}º · {p} CUP</div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={() => handleManageEvent('completed')} style={{ ...ui.btn, flex: 1 }}>
              FINALIZAR
            </button>
            <button type="button" onClick={() => handleManageEvent('deleted')} style={{ ...ui.btnDark, flex: 1, color: '#94A3B8' }}>
              {Icons.trash} ELIMINAR
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div>
            <span style={ui.label}>Nombre de la Temporada</span>
            <input type="text" style={{ ...ui.input, marginBottom: 0 }} value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} />
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ flex: 2 }}>
              <span style={ui.label}>Modo de Competencia</span>
              <select style={{ ...ui.input, marginBottom: 0 }} value={eventType} onChange={(e) => setEventType(e.target.value)}>
                <option value="referral">Reclutamiento Masivo</option>
                <option value="task_completion">Completar Misiones</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <span style={ui.label}>Días</span>
              <input type="number" style={{ ...ui.input, marginBottom: 0, textAlign: 'center' }} value={eventDays} onChange={(e) => setEventDays(e.target.value)} />
            </div>
          </div>

          <div>
            <span style={ui.label}>Premios en CUP ({prizes.length} ganador{prizes.length > 1 ? 'es' : ''})</span>
            {prizes.map((value, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span style={{ width: 28, fontSize: 12, color: '#94A3B8' }}>{i + 1}º</span>
                <input type="number" min="1" style={{ ...ui.input, marginBottom: 0 }} value={value}
                  onChange={(e) => setPrizes(prizes.map((p, j) => (j === i ? e.target.value : p)))} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" style={ui.btnDark} disabled={prizes.length <= 1} onClick={() => setPrizes(prizes.slice(0, -1))}>− Quitar</button>
              <button type="button" style={ui.btnDark} disabled={prizes.length >= 10} onClick={() => setPrizes([...prizes, ''])}>+ Ganador</button>
            </div>
          </div>

          <button type="button" onClick={handleCreateEvent} style={{ ...ui.btn, marginTop: '4px' }}>
            LANZAR TEMPORADA AHORA
          </button>
        </div>
      )}

      <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid rgba(56, 189, 248, 0.18)' }}>
        <div style={{ ...ui.label, marginBottom: '10px' }}>Temporadas Finalizadas</div>
        {loadingPast ? (
          <div style={{ textAlign: 'center', fontSize: '11px', color: '#94A3B8' }}>Cargando historial...</div>
        ) : pastEvents.length === 0 ? (
          <div style={{ textAlign: 'center', fontSize: '11px', color: '#94A3B8' }}>Sin temporadas cerradas aún.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
            {pastEvents.map((ev) => (
              <div key={ev.id} style={ui.subBox}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '800', color: '#F1F5F9' }}>{ev.title}</span>
                  <span style={{ fontSize: '10px', color: '#94A3B8' }}>{new Date(ev.end_date).toLocaleDateString()}</span>
                </div>
                {(ev.winners || []).map((w, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94A3B8' }}>
                    <span>@{w.username} (ID: {w.userId})</span>
                    <strong style={{ color: '#38BDF8' }}>{w.score} pts</strong>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
