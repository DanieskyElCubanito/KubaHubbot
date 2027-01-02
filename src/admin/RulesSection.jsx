import { useEffect, useState } from 'react';
import { ui } from './adminStyles.jsx';

const GROUPS = [
  ['Comisiones de retiro (%)', [['fee_mitransfer_pct', 'CUP MiTransfer'], ['fee_card_pct', 'CUP tarjeta'], ['fee_gram_pct', 'GRAM']]],
  ['Requisitos para retirar', [['min_withdraw_cup', 'Mínimo en CUP'], ['req_missions', 'Misiones completadas'], ['req_ads', 'Anuncios vistos (0 = no pedir)'], ['req_refs', 'Referidos activos (0 = no pedir)']]],
  ['Creación de tareas', [['task_min_reward_cup', 'Precio mínimo (CUP)'], ['task_max_reward_cup', 'Precio máximo (CUP)'], ['task_min_slots', 'Cupos mínimos'], ['task_commission_pct', 'Tu comisión (%)']]],
  ['Referido activo', [['ref_active_missions', 'Misiones que debe completar'], ['ref_active_days', 'Días de racha diaria']]],
  ['Minijuego (premio semanal)', [['game_prize1', 'Premio 1º (CUP)'], ['game_prize2', 'Premio 2º (CUP)'], ['game_prize3', 'Premio 3º (CUP)'], ['game_daily_plays', 'Partidas por día']]],
  ['Premios por nivel', [['lvl_spin_missions', 'Misiones para giro extra'], ['lvl_spin_extra', 'Giros extra (0 = apagado)'], ['lvl_min_missions', 'Misiones para mínimo rebajado'], ['lvl_min_withdraw_cup', 'Mínimo rebajado (0 = apagado)']]],
  ['Ruleta', [['wheel_budget_cup', 'Máximo a pagar al día (CUP)'], ['wheel_max_extra', 'Giros extra por misiones']]],
  ['Ruleta: premios en CUP', [1, 2, 3, 4, 5, 6].map((n) => [`wheel_prize${n}`, `Premio ${n}`])],
  ['Ruleta: peso de cada premio (más = sale más)', [1, 2, 3, 4, 5, 6].map((n) => [`wheel_weight${n}`, `Peso ${n}`])],
  ['Canales de partners', [['partner_task_reward_cup', 'Recompensa (CUP)'], ['partner_task_slots', 'Cupos']]]
];

export default function RulesSection({ apiHeaders }) {
  const [rules, setRules] = useState(null);
  const [message, setMessage] = useState('');

  const call = async (body) => {
    const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify(body) });
    const json = await res.json();
    if (!json.success) throw new Error(json.error);
    return json;
  };

  useEffect(() => { call({ action: 'admin-get-rules' }).then((j) => setRules(j.rules)).catch((e) => setMessage(e.message)); }, []);

  const save = () => {
    setMessage('Guardando…');
    call({ action: 'admin-set-rules', update: rules }).then(() => setMessage('✅ Reglas guardadas.')).catch((e) => setMessage(e.message));
  };

  if (!rules) return <div style={ui.card}>{message || 'Cargando…'}</div>;

  return (
    <div style={ui.card}>
      {GROUPS.map(([title, fields]) => (
        <div key={title} style={{ marginBottom: 16 }}>
          <strong>{title}</strong>
          {fields.map(([key, label]) => (
            <label key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 8, fontSize: 12 }}>
              <span>{label}</span>
              <input type="number" min="0" step="any" value={rules[key]} style={{ ...ui.input, width: 100, marginBottom: 0 }}
                onChange={(e) => setRules({ ...rules, [key]: e.target.value })} />
            </label>
          ))}
        </div>
      ))}
      <button type="button" onClick={save} style={ui.btn}>Guardar reglas</button>
      {message && <p style={{ fontSize: 12, color: '#94A3B8' }}>{message}</p>}
    </div>
  );
}