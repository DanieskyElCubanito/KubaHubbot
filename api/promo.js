import { logAdmin } from '../utils/adminLog.js';
import { supabase } from '../utils/supabase.js';
import { ADMIN_IDS } from '../utils/telegram.js';

const DEFAULT_CUP_RATE = 300;

export async function handlePromoActions(action, targetId, reqBody, verifiedUserId) {
  const result = await runPromoAction(action, targetId, reqBody, verifiedUserId);
  await logAdmin(action, verifiedUserId || targetId, reqBody, result);
  return result;
}

async function runPromoAction(action, targetId, reqBody, verifiedUserId) {
  const uid = String(verifiedUserId || targetId || '').trim();

  // 1. Acciones de administración de códigos promocionales
  if (
    action === 'admin-get-promos' ||
    action === 'admin-create-promo' ||
    action === 'admin-toggle-promo' ||
    action === 'admin-delete-promo'
  ) {
    if (!uid || !ADMIN_IDS.includes(uid)) {
      return { status: 403, body: { success: false, error: 'Comando denegado.' } };
    }

    if (action === 'admin-get-promos') {
      const { data, error } = await supabase
        .from('promo_codes')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) return { status: 500, body: { success: false, error: error.message } };
      return { status: 200, body: { success: true, promos: data || [] } };
    }

    if (action === 'admin-create-promo') {
      const code = String(reqBody?.code || '').trim().toUpperCase().slice(0, 40);
      const rewardCup = Number(reqBody?.reward_cup);
      const maxUses = Number(reqBody?.max_uses ?? 100);
      const expiresAt = reqBody?.expires_at ? String(reqBody.expires_at) : null;

      if (!code || code.length < 3) {
        return { status: 400, body: { success: false, error: 'El código debe tener al menos 3 caracteres.' } };
      }
      if (!Number.isFinite(rewardCup) || rewardCup <= 0) {
        return { status: 400, body: { success: false, error: 'La recompensa en $CUP debe ser mayor que 0.' } };
      }
      if (!Number.isInteger(maxUses) || maxUses <= 0) {
        return { status: 400, body: { success: false, error: 'El límite de usos debe ser un entero mayor que 0.' } };
      }

      const { data, error } = await supabase
        .from('promo_codes')
        .insert([{
          code,
          reward_cup: rewardCup,
          max_uses: maxUses,
          uses_count: 0,
          is_active: true,
          expires_at: expiresAt
        }])
        .select()
        .single();

      if (error) {
        const msg = error.code === '23505' ? 'Ese código promocional ya existe.' : error.message;
        return { status: 400, body: { success: false, error: msg } };
      }
      return { status: 200, body: { success: true, promo: data } };
    }

    if (action === 'admin-toggle-promo') {
      const promoId = reqBody?.promoId;
      const isActive = Boolean(reqBody?.is_active);
      if (!promoId) return { status: 400, body: { success: false, error: 'ID de código requerido.' } };

      const { error } = await supabase
        .from('promo_codes')
        .update({ is_active: isActive })
        .eq('code', promoId);

      if (error) return { status: 500, body: { success: false, error: error.message } };
      return { status: 200, body: { success: true, is_active: isActive } };
    }

    if (action === 'admin-delete-promo') {
      const promoId = reqBody?.promoId;
      if (!promoId) return { status: 400, body: { success: false, error: 'ID de código requerido.' } };

      const { error } = await supabase
        .from('promo_codes')
        .delete()
        .eq('code', promoId);

      if (error) return { status: 500, body: { success: false, error: error.message } };
      return { status: 200, body: { success: true } };
    }
  }

  // 2. Canje de códigos promo (RPC atómico en SQL)
  if (action !== 'redeem-promo') return null;
  if (!uid) return { status: 401, body: { success: false, error: 'Identidad no verificada.' } };

  const code = String(reqBody?.code || '').trim().toUpperCase().slice(0, 40);
  if (!code) return { status: 400, body: { success: false, error: 'Escribe un código.' } };

  const { data, error } = await supabase.rpc('redeem_promo_code', { p_user_id: uid, p_code: code });
  if (error) return { status: 500, body: { success: false, error: `Fallo BD: ${error.message}` } };
  if (!data || data.ok !== true) {
    return { status: 400, body: { success: false, error: (data && data.error) || 'No se pudo canjear el código.' } };
  }

  const rewardUsdt = Number(data.reward || 0);
  const { data: sysRow } = await supabase
    .from('system_settings')
    .select('cup_rate')
    .eq('id', 1)
    .maybeSingle();
  const cupRate = Number(sysRow?.cup_rate || DEFAULT_CUP_RATE);
  const rewardCup =
    data.reward_cup !== undefined
      ? Number(data.reward_cup)
      : Number((rewardUsdt * cupRate).toFixed(2));

  const { data: uRow } = await supabase
    .from('users')
    .select('balance')
    .eq('id', uid)
    .maybeSingle();

  return {
    status: 200,
    body: {
      success: true,
      reward: rewardUsdt,
      reward_cup: rewardCup,
      balance: uRow?.balance ?? data.balance,
      message: `Código ${code} canjeado (+${rewardCup.toFixed(2)} $CUP).`
    }
  };
}
