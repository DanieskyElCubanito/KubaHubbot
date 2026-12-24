import { supabase } from './supabase.js';

const SKIP = /get|search|stats|summary|verify/;
const FIELDS = ['targetId', 'update', 'withdrawalId', 'reason', 'code', 'reward_cup', 'max_uses', 'promoId', 'is_active', 'eventId', 'taskId'];

// Anota quién hizo qué. Nunca bloquea la acción si el registro falla
export async function logAdmin(action, adminId, body, result, before) {
  if (!action.startsWith('admin-') || SKIP.test(action) || !result?.body?.success) return;
  const details = {};
  for (const f of FIELDS) if (body?.[f] !== undefined) details[f] = body[f];
  if (before) details.before = before;
  if (action === 'admin-approve-withdrawal') {
    const { data } = await supabase.from('withdrawals').select('amount, user_id').eq('id', body.withdrawalId).maybeSingle();
    Object.assign(details, data);
  }
  const { error } = await supabase.from('admin_logs').insert({ admin_id: String(adminId), action, details });
  if (error) console.error('No se guardó el registro admin:', error.message);
}
