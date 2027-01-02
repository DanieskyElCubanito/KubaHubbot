import { supabase } from './supabase.js';

export const DEFAULT_RULES = {
  fee_mitransfer_pct: 0, fee_card_pct: 0, fee_gram_pct: 10,
  min_withdraw_cup: 150, req_ads: 5, req_refs: 5, req_missions: 0,
  task_min_reward_cup: 0.3, task_max_reward_cup: 100, task_min_slots: 10, task_commission_pct: 30,
  ref_active_missions: 3, ref_active_days: 3,
  game_prize1: 0, game_prize2: 0, game_prize3: 0, game_daily_plays: 5,
  wheel_budget_cup: 500, wheel_max_extra: 3,
  lvl_spin_missions: 5, lvl_spin_extra: 1, lvl_min_missions: 60, lvl_min_withdraw_cup: 100,
  wheel_prize1: 0, wheel_prize2: 1, wheel_prize3: 2, wheel_prize4: 5, wheel_prize5: 10, wheel_prize6: 50,
  wheel_weight1: 30, wheel_weight2: 30, wheel_weight3: 20, wheel_weight4: 12, wheel_weight5: 7, wheel_weight6: 1
};

export async function getRules() {
  const { data } = await supabase.from('system_settings')
    .select('rules, cup_rate, partner_task_reward_cup, partner_task_slots').eq('id', 1).maybeSingle();
  return {
    ...DEFAULT_RULES, ...(data?.rules || {}),
    partner_task_reward_cup: Number(data?.partner_task_reward_cup ?? 5),
    partner_task_slots: Number(data?.partner_task_slots ?? 500),
    cupRate: Number(data?.cup_rate) || 300
  };
}

export async function saveRules(input) {
  const current = await getRules();
  const next = {};
  for (const key of [...Object.keys(DEFAULT_RULES), 'partner_task_reward_cup', 'partner_task_slots']) {
    const n = Number(input?.[key] ?? current[key]);
    if (!Number.isFinite(n) || n < 0 || (key.endsWith('_pct') && n > 90)) throw new Error(`Valor no válido: ${key}`);
    next[key] = n;
  }
  if (next.task_min_reward_cup > next.task_max_reward_cup) throw new Error('El precio mínimo supera al máximo.');
  const { partner_task_reward_cup, partner_task_slots, ...rules } = next;
  const { error } = await supabase.from('system_settings')
    .update({ rules, partner_task_reward_cup, partner_task_slots: Math.round(partner_task_slots) }).eq('id', 1);
  if (error) throw new Error(error.message);
}

// Reglas de un usuario concreto, con la rebaja de su nivel ya aplicada
export async function getUserRules(userId) {
  const rules = await getRules();
  const { count } = await supabase.from('user_completed_tasks')
    .select('*', { count: 'exact', head: true }).eq('user_id', userId);
  if (rules.lvl_min_withdraw_cup > 0 && (count || 0) >= rules.lvl_min_missions) {
    rules.min_withdraw_cup = Math.min(rules.min_withdraw_cup, rules.lvl_min_withdraw_cup);
  }
  return rules;
}
// Lee todas las filas de una consulta, de mil en mil
export async function fetchAll(query) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query().range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

// Única regla de "referido activo": misiones y días de racha del panel
export async function activeIds(ids, rules) {
  const done = {}, days = {};
  for (let i = 0; i < ids.length; i += 200) {
    const part = ids.slice(i, i + 200);
    const [tasks, streaks] = await Promise.all([
      fetchAll(() => supabase.from('user_completed_tasks').select('user_id').in('user_id', part).order('user_id')),
      fetchAll(() => supabase.from('history_logs').select('user_id').in('user_id', part).like('title', '%Racha Diaria%').order('created_at'))
    ]);
    tasks.forEach((r) => { done[r.user_id] = (done[r.user_id] || 0) + 1; });
    streaks.forEach((r) => { days[r.user_id] = (days[r.user_id] || 0) + 1; });
  }
  return new Set(ids.map(String).filter((id) => (done[id] || 0) >= rules.ref_active_missions && (days[id] || 0) >= rules.ref_active_days));
}

export async function countActiveReferrals(sponsorId, rules) {
  const refs = await fetchAll(() => supabase.from('users').select('id, is_human, is_banned').eq('referred_by', sponsorId).order('id'));
  const ids = refs.filter((r) => r.is_human !== false && r.is_banned !== true).map((r) => r.id);
  return (await activeIds(ids, rules)).size;
}
