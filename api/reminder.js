import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { BOT_TOKEN } from '../utils/telegram.js';

const supabase = createClient(
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

const sign = (id) => crypto.createHmac('sha256', process.env.CRON_SECRET).update(`off:${id}`).digest('hex');

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return res.status(500).send('Falta CRON_SECRET');

  // Enlace para desactivar los avisos
  const { off, sig } = req.query || {};
  if (off) {
    if (sig !== sign(off)) return res.status(403).send('Enlace no válido');
    const { error } = await supabase.from('users').update({ reminders_off: true }).eq('id', off);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.status(error ? 500 : 200).send(error ? 'No se pudo. Intenta luego.' : 'Listo, no recibirás más avisos.');
  }

  if (req.headers.authorization !== `Bearer ${secret}`) return res.status(401).send('No autorizado');

  const today = new Date().toISOString().slice(0, 10);
  const { data: users, error } = await supabase.from('users').select('id')
    .eq('reminders_off', false)
    .or(`reminder_date.is.null,reminder_date.lt.${today}`)
    .order('reminder_date', { ascending: true, nullsFirst: true })
    .limit(500);
  if (error) return res.status(500).json({ success: false, error: error.message });

  const base = `https://${req.headers.host}`;
  let sent = 0;

  const send = async ({ id }) => {
    const { error: markError } = await supabase.from('users').update({ reminder_date: today }).eq('id', id);
    if (markError) return;
    const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: id,
        text: '🐰🥕 ¡Tu giro gratis te espera! Entra hoy y prueba suerte en la ruleta.',
        reply_markup: {
          inline_keyboard: [
            [{ text: '🥕 Abrir KubaHub', web_app: { url: base } }],
            [{ text: 'No avisarme más', url: `${base}/api/reminder?off=${id}&sig=${sign(id)}` }]
          ]
        }
      })
    }).catch(() => null);
    if (r?.ok) sent++;
    // 403: el usuario bloqueó el bot
    if (r?.status === 403) await supabase.from('users').update({ reminders_off: true }).eq('id', id);
  };

  for (let i = 0; i < users.length; i += 20) {
    await Promise.all(users.slice(i, i + 20).map(send));
    await new Promise((done) => setTimeout(done, 1100));
  }

  return res.status(200).json({ success: true, sent });
}