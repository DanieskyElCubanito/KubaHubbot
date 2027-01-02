import { supabase } from './supabase.js';

export const DEFAULT_RULES = {
  fee_mitransfer_pct: 0, fee_card_pct: 0, fee_gram_pct: 10,
  min_withdraw_cup: 150, req_ads: 5, req_refs: 5, req_missions: 0,
  task_min_reward_cup: 0.3, task_max_reward_cup: 100, task_min_slots: 10, task_commission_pct: 30,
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