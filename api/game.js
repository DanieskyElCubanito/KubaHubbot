import { createClient } from '@supabase/supabase-js';
import { verifyTelegramUser } from '../utils/security.js';
import { ADMIN_IDS } from '../utils/telegram.js';
import { getRules } from '../utils/rules.js';

const db = createClient(
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);
const MAX_SCORE = 50;

const monday = (weeksAgo = 0) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) - weeksAgo * 7);
  return d.toISOString().slice(0, 10);
};

const top = async (week, limit) => {
  const { data, error } = await db.from('game_plays').select('user_id, score').eq('week', week)
    .not('score', 'is', null).order('score', { ascending: false }).order('finished_at').limit(1000);
  if (error) throw error;
  const best = [...new Map([...data].reverse().map((r) => [r.user_id, r])).values()].reverse().slice(0, limit);
  const { data: users } = await db.from('users').select('id, username').in('id', best.map((b) => b.user_id));
  return best.map((b) => ({ ...b, name: users?.find((u) => String(u.id) === b.user_id)?.username || 'Usuario' }));
};

export default async function handler(req, res) {
  try {
    const me = verifyTelegramUser(req.headers['x-telegram-init-data']);
    if (req.method !== 'POST' || !me) return res.status(401).json({ success: false, error: 'No autorizado' });
    const { action, playId, score } = req.body || {};
    const { data: user } = await db.from('users').select('is_banned').eq('id', me.id).maybeSingle();
    if (!user || user.is_banned) return res.status(403).json({ success: false, error: 'Cuenta no disponible' });
    const rules = await getRules();
    const prizes = [rules.game_prize1, rules.game_prize2, rules.game_prize3].map(Number);
    const isAdmin = ADMIN_IDS.map(String).includes(me.id);

    if (action === 'start') {
      const { count } = await db.from('game_plays').select('*', { count: 'exact', head: true })
        .eq('user_id', me.id).gte('started_at', new Date().toISOString().slice(0, 10));
      if ((count || 0) >= rules.game_daily_plays) return res.json({ success: false, error: 'Ya jugaste todas tus partidas de hoy.' });
      const { data, error } = await db.from('game_plays').insert({ user_id: me.id, week: monday() }).select('id').single();
      if (error) throw error;
      return res.json({ success: true, playId: data.id });
    }

    if (action === 'finish') {
      const { data: play } = await db.from('game_plays').select('started_at').eq('id', playId).eq('user_id', me.id).is('score', null).maybeSingle();
      const seconds = play ? (Date.now() - new Date(play.started_at).getTime()) / 1000 : 0;
      if (!play || seconds < 28 || seconds > 120 || !Number.isInteger(score) || score < 0 || score > MAX_SCORE) {
        return res.json({ success: false, error: 'Partida no válida.' });
      }
      const { error } = await db.from('game_plays').update({ score, finished_at: new Date().toISOString() }).eq('id', playId).is('score', null);
      if (error) throw error;
      return res.json({ success: true });
    }

    if (action === 'pay') {
      if (!isAdmin) return res.status(403).json({ success: false, error: 'Solo el admin' });
      const week = monday(1);
      const winners = await top(week, 3);
      for (let i = 0; i < winners.length; i++) {
        if (!(prizes[i] > 0)) continue;
        const { error } = await db.rpc('pay_game_winner', { p_week: week, p_place: i + 1, p_user: winners[i].user_id, p_cup: prizes[i] });
        if (error) throw error;
      }
      return res.json({ success: true });
    }

    const last = isAdmin ? await top(monday(1), 3) : [];
    const { count: paid } = await db.from('game_winners').select('*', { count: 'exact', head: true }).eq('week', monday(1));
    return res.json({ success: true, prizes, top: await top(monday(), 5), last: paid ? [] : last });
  } catch (e) {
    console.error('game:', e.message);
    return res.status(500).json({ success: false, error: 'Error del juego' });
  }
}
