import { supabase } from '../utils/supabase.js';

// Supabase devuelve máximo 1000 filas por consulta: se leen todas por páginas
// Lee todas las filas por páginas. Si una consulta falla, no tumba las demás estadísticas
async function fetchAll(buildQuery) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await buildQuery().range(from, from + 999);
    if (error) {
      console.error('Error en estadísticas:', error.message);
      return rows;
    }
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

let statsCache = { at: 0, value: null };

export async function getGlobalStats() {
  if (statsCache.value && Date.now() - statsCache.at < 60000) return statsCache.value;
    const [{ count: totalUsers, error: usersError }, withdrawals, deposits, { data: statsRow }, { data: config }] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      fetchAll(() => supabase.from('withdrawals').select('*').eq('status', 'completed')),
      fetchAll(() => supabase.from('users').select('deposit_balance')),
      supabase.from('platform_stats').select('total_global_clicks').eq('id', 1).maybeSingle(),
      supabase.from('system_settings').select('cup_rate').eq('id', 1).maybeSingle()
    ]);

    if (usersError) throw new Error(`No se pudieron contar usuarios: ${usersError.message}`);

    const cupRate = Number(config?.cup_rate) > 0 ? Number(config.cup_rate) : 300;

    const totalWithdrawnCup = Array.isArray(withdrawals)
      ? withdrawals.reduce((sum, w) => {
          if (w.net_cup != null && Number(w.net_cup) > 0) return sum + Number(w.net_cup);
          return sum + Number(w.amount || 0) * cupRate;
        }, 0)
      : 0;

    const totalDepositedUsd = Array.isArray(deposits)
      ? deposits.reduce((sum, u) => sum + Number(u.deposit_balance || 0), 0)
      : 0;

    const daysOnline = Math.max(
      1,
      Math.floor((Date.now() - new Date('2026-10-25T00:00:00Z').getTime()) / 86400000)
    );

    const value = {
          users: totalUsers || 0,
          withdrawn: Math.round(totalWithdrawnCup),
          deposited: Number(totalDepositedUsd.toFixed(2)),
          globalClicks: statsRow?.total_global_clicks || 0,
          daysOnline
        };
    statsCache = { at: Date.now(), value };
    return value;
}

export async function handlePublicDataActions(action, targetId, reqBody) {
  if (action === 'partner-status') {
    const { data } = await supabase.from('partners').select('channel, status, expires_at, pending_post').eq('user_id', String(targetId)).maybeSingle();
    return { status: 200, body: { success: true, partner: data } };
  }

  if (action === 'partner-renew') {
    const fail = (error) => ({ status: 400, body: { success: false, error } });
    const { data: partner } = await supabase.from('partners').select('channel, status, last_post')
      .eq('user_id', String(targetId)).maybeSingle();
    if (!['approved', 'paused'].includes(partner?.status)) return fail('No tienes un estatus de partner para renovar.');

    // Solo enlaces a una publicación nueva del propio canal
    const match = String(reqBody?.link || '').trim().match(/^(?:https?:\/\/)?t\.me\/([A-Za-z0-9_]+)\/(\d+)(?:\?.*)?$/);
    if (!match || `@${match[1]}`.toLowerCase() !== partner.channel.toLowerCase()) return fail(`Pega el enlace de una publicación de ${partner.channel}.`);
    if (Number(match[2]) <= Number(partner.last_post || 0)) return fail('Esa publicación ya se usó. Envía una nueva.');

    const link = `https://t.me/${match[1]}/${match[2]}`;
    const { error } = await supabase.from('partners').update({ pending_post: link }).eq('user_id', String(targetId));
    if (error) return fail('No se pudo enviar.');
    const { notifyAdmin } = await import('../utils/telegram.js');
    await notifyAdmin(`🤝 Publicación de partner por revisar: ${link}`).catch(() => {});
    return { status: 200, body: { success: true } };
  }

  if (action === 'partner-apply') {
    const fail = (error) => ({ status: 400, body: { success: false, error } });
    const name = String(reqBody?.channel || '').trim().replace(/^(https?:\/\/)?t\.me\/|^@/i, '');
    if (!/^[A-Za-z0-9_]{5,32}$/.test(name)) return fail('Escribe el @usuario de un canal público.');
    const channel = `@${name}`;
    const { BOT_TOKEN, BOT_ID, fetchWithTimeout } = await import('../utils/telegram.js');
    const ask = async (method, extra = '') => {
      const r = await fetchWithTimeout(`https://api.telegram.org/bot${BOT_TOKEN}/${method}?chat_id=${channel}${extra}`);
      return r.json();
    };
    const isAdmin = (r) => r.ok && ['administrator', 'creator'].includes(r.result.status);
    if (!isAdmin(await ask('getChatMember', `&user_id=${BOT_ID}`))) return fail('Primero añade el bot como administrador de tu canal.');
    if (!isAdmin(await ask('getChatMember', `&user_id=${targetId}`))) return fail('Solo un administrador del canal puede solicitarlo.');
    const members = await ask('getChatMemberCount');
    if (!members.ok || members.result < 1000) return fail('El canal necesita al menos 1.000 suscriptores.');

    const { data: current } = await supabase.from('partners').select('status').eq('user_id', String(targetId)).maybeSingle();
    if (['approved', 'paused'].includes(current?.status)) return fail('Ya eres partner. Usa «Verificar publicación».');
    const { error } = await supabase.from('partners')
      .upsert({ user_id: String(targetId), channel, subscribers: members.result, status: 'pending' });
    if (error) return fail('No se pudo enviar. ¿Ese canal ya está registrado?');
    return { status: 200, body: { success: true, partner: { channel, status: 'pending' } } };
  }

  if (action === 'wheel-status' || action === 'wheel-spin') {
    const { data, error } = await supabase.rpc('spin_wheel', { p_user: String(targetId), p_spin: action === 'wheel-spin' });
    if (error || !data?.ok) return { status: 400, body: { success: false, error: data?.error || 'La ruleta no está disponible.' } };
    return { status: 200, body: { success: true, wheel: data } };
  }

  if (action === 'get-rules') {
    const { getUserRules } = await import('../utils/rules.js');
    return { status: 200, body: { success: true, rules: await getUserRules(targetId) } };
  }

  if (action === 'get-gram-price') {
    try {
      const { getTonPrice } = await import('../utils/blockchain.js');
      return { status: 200, body: { success: true, price: await getTonPrice() } };
    } catch (e) {
      return { status: 502, body: { success: false, error: e.message } };
    }
  }
  
    if (action === 'get-recent-payouts') {
    const [{ data: rows }, { data: config }] = await Promise.all([
      supabase.from('withdrawals').select('*').eq('status', 'completed').order('created_at', { ascending: false }).limit(5),
      supabase.from('system_settings').select('cup_rate').eq('id', 1).maybeSingle()
    ]);
    const rate = Number(config?.cup_rate) > 0 ? Number(config.cup_rate) : 300;
    const payouts = (rows || []).map((w) => ({ date: w.created_at, cup: Math.round(Number(w.net_cup) > 0 ? Number(w.net_cup) : Number(w.amount || 0) * rate) }));
    return { status: 200, body: { success: true, payouts } };
  }

  if (action === 'get-global-stats') {
    const stats = await getGlobalStats();
    return { status: 200, body: { success: true, stats } };
  }

  if (action === 'get-leaderboard') {
    const { data: config } = await supabase
      .from('system_settings')
      .select('cup_rate, min_withdraw_cup')
      .eq('id', 1)
      .maybeSingle();

    const cupRate = Number(config?.cup_rate) > 0 ? Number(config.cup_rate) : 300;
    const minWithdrawCup = Number(config?.min_withdraw_cup ?? 500);
    const minReferralUsd = cupRate > 0 && minWithdrawCup > 0 ? Math.min(0.05, minWithdrawCup / cupRate) : 0;

    // Top Referidos reales ordenados por cantidad de referidos activos
    let topReferrers = [];
    const { getRules, activeIds, fetchAll } = await import('../utils/rules.js');
    const invited = await fetchAll(() => supabase.from('users').select('id, referred_by, is_human, is_banned').not('referred_by', 'is', null).order('id'));
    const valid = invited.filter((u) => u.is_human !== false && u.is_banned !== true);
    const active = await activeIds(valid.map((u) => u.id), await getRules());
    const totals = {};
    valid.filter((u) => active.has(String(u.id))).forEach((u) => { totals[u.referred_by] = (totals[u.referred_by] || 0) + 1; });
    const best = Object.entries(totals).sort((x, y) => y[1] - x[1]).slice(0, 10);
    if (best.length) {
      const { data: names } = await supabase.from('users').select('id, username').in('id', best.map(([id]) => id));
      topReferrers = best.map(([id, score]) => ({
        id, score, username: names?.find((n) => String(n.id) === id)?.username || 'Usuario'
      }));
    }

    // Top Histórico / Salón de la Fama
    let pastEventsPublic = [];
    const { data: allEventsData } = await supabase
      .from('events')
      .select('*')
      .order('end_date', { ascending: false });

    const pastEventsData = (allEventsData || [])
      .filter(
        (ev) =>
          ev.status === 'completed' ||
          (ev.status === 'active' && new Date(ev.end_date).getTime() <= Date.now())
      )
      .slice(0, 5);

    for (const ev of pastEventsData) {
      const { data: participants } = await supabase
        .from('event_participants')
        .select('user_id, score')
        .eq('event_id', ev.id)
        .order('score', { ascending: false })
        .limit(3);

      const winners = [];
      if (Array.isArray(participants) && participants.length > 0) {
        const pUserIds = participants.map((p) => p.user_id);
        const { data: pUsers } = await supabase
          .from('users')
          .select('id, username')
          .in('id', pUserIds);
        const pMap = new Map((pUsers || []).map((u) => [String(u.id), u.username]));

        for (const p of participants) {
          winners.push({
            userId: p.user_id,
            username: pMap.get(String(p.user_id)) || 'Usuario',
            score: p.score
          });
        }
      }
      pastEventsPublic.push({ ...ev, winners });
    }

    return {
      status: 200,
      body: {
        success: true,
        topReferrals: topReferrers,
        pastEvents: pastEventsPublic
      }
    };
  }

  if (action === 'get-active-event') {
    const { data: activeRows, error: evErr } = await supabase
      .from('events')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1);

    if (evErr) {
      console.error('Error consultando evento activo:', evErr.message);
      return { status: 200, body: { success: true, activeEvent: null, leaderboard: [] } };
    }

    const activeEvent = activeRows?.[0] || null;
    if (!activeEvent) return { status: 200, body: { success: true, activeEvent: null, leaderboard: [] } };

    if (Date.now() >= new Date(activeEvent.end_date).getTime()) {
      await supabase.from('events').update({ status: 'completed' }).eq('id', activeEvent.id);
      return { status: 200, body: { success: true, activeEvent: null, leaderboard: [] } };
    }

    const { data: participants } = await supabase
      .from('event_participants')
      .select('user_id, score')
      .eq('event_id', activeEvent.id)
      .order('score', { ascending: false })
      .limit(10);

    const leaderboard = [];
    if (Array.isArray(participants) && participants.length > 0) {
      const pIds = participants.map((p) => p.user_id);
      const { data: pUsrs } = await supabase.from('users').select('id, username').in('id', pIds);
      const usMap = new Map((pUsrs || []).map((u) => [String(u.id), u.username]));

      for (const p of participants) {
        leaderboard.push({
          userId: p.user_id,
          username: usMap.get(String(p.user_id)) || 'Usuario',
          score: p.score
        });
      }
    }

    return { status: 200, body: { success: true, activeEvent, leaderboard } };
  }

  if (action === 'get-history') {
    const { data: history } = await supabase
      .from('history_logs')
      .select('*')
      .eq('user_id', targetId)
      .order('created_at', { ascending: false })
      .limit(100);

    return { status: 200, body: { success: true, history: history || [] } };
  }

  if (action === 'get-referrals') {
    const [{ data: lv1 }, { data: dbUser }, { data: config }] = await Promise.all([
      supabase.from('users').select('*').eq('referred_by', targetId),
      supabase.from('users').select('referral_earnings').eq('id', targetId).maybeSingle(),
      supabase
        .from('system_settings')
        .select('ref_percent, ref_bonus_gemas, cup_rate, min_withdraw_cup')
        .eq('id', 1)
        .maybeSingle()
    ]);

    // Progreso de cada invitado hacia "activo" (3 misiones y 3 días de racha)
    const ids = (lv1 || []).map((r) => r.id);
    const [{ data: done }, { data: streaks }] = await Promise.all([
      supabase.from('user_completed_tasks').select('user_id').in('user_id', ids).limit(1000),
      supabase.from('history_logs').select('user_id').in('user_id', ids).like('title', '%Racha Diaria%').limit(1000)
    ]);
    const count = (rows, id) => (rows || []).filter((r) => String(r.user_id) === String(id)).length;
    const { getRules, activeIds } = await import('../utils/rules.js');
    const activeRefs = await activeIds(ids, await getRules());

    const sysPercent =
      config?.ref_percent !== null && config?.ref_percent !== undefined
        ? Number(config.ref_percent)
        : 0;

    const sysBonusCup =
      config?.ref_bonus_gemas !== null && config?.ref_bonus_gemas !== undefined
        ? Number(config.ref_bonus_gemas)
        : 0;

    const cupRate =
      config?.cup_rate !== null && config?.cup_rate !== undefined
        ? Number(config.cup_rate)
        : 0;

    const minWithdrawCup =
      config?.min_withdraw_cup !== null && config?.min_withdraw_cup !== undefined
        ? Number(config.min_withdraw_cup)
        : 0;

    return {
      status: 200,
      body: {
        success: true,
        // No se envían datos privados de los referidos
        referrals: (lv1 || []).map(({ device_id, last_ip, ...ref }) => {
          const missions = count(done, ref.id);
          const streakDays = count(streaks, ref.id);
          return { ...ref, missions, streak_days: streakDays, is_active: activeRefs.has(String(ref.id)) };
        }),
        earnings: Number(dbUser?.referral_earnings ?? 0),
        sys_percent: sysPercent,
        sys_bonus_cup: sysBonusCup,
        cup_rate: cupRate,
        min_withdraw_cup: minWithdrawCup
      }
    };
  }

  return null;
}
