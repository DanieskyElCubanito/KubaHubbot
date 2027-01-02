import { useEffect, useRef, useState } from 'react';
import { Rabbit } from './RabbitHome.jsx';

const api = (body) =>
  fetch('/api/game', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Telegram-Init-Data': window.Telegram?.WebApp?.initData || '' },
    body: JSON.stringify(body)
  }).then((r) => r.json());

const W = 300, H = 380;
const card = { background: 'linear-gradient(145deg,#0D1520,#132030)', borderRadius: 18, padding: 18, margin: '14px 0', textAlign: 'center' };
const btn = { width: '100%', marginTop: 12, padding: 13, border: 0, borderRadius: 14, fontSize: 15, fontWeight: 700, background: 'linear-gradient(135deg,#38BDF8,#0284C7)' };

function Game({ onEnd }) {
  const canvas = useRef(null);
  const bunny = useRef(null);
  const x = useRef(W / 2);
  const [hud, setHud] = useState({ score: 0, left: 30 });

  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    let items = [], score = 0, frame, last = performance.now(), spawn = 0, time = 0;
    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now; time += dt; spawn -= dt;
      if (spawn <= 0) {
        spawn = 0.6;
        items.push({ x: 20 + Math.random() * (W - 40), y: -20, rock: Math.random() < 0.28 });
      }
      ctx.clearRect(0, 0, W, H);
      ctx.font = '30px serif'; ctx.textAlign = 'center';
      items = items.filter((it) => {
        it.y += (150 + time * 5) * dt;
        if (it.y > H - 70 && it.y < H - 20 && Math.abs(it.x - x.current) < 34) {
          score = Math.max(0, Math.min(50, score + (it.rock ? -3 : 1)));
          window.Telegram?.WebApp?.HapticFeedback?.impactOccurred(it.rock ? 'heavy' : 'light');
          return false;
        }
        ctx.fillText(it.rock ? '🪨' : '🥕', it.x, it.y);
        return it.y < H + 30;
      });
      if (bunny.current) bunny.current.style.left = `${x.current - 30}px`;
      setHud({ score, left: Math.max(0, Math.ceil(30 - time)) });
      if (time >= 30) return onEnd(score);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    x.current = Math.max(30, Math.min(W - 30, ((e.clientX - box.left) / box.width) * W));
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100002, background: 'linear-gradient(#1E1B6B,#7C3AED)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: '#fff', fontSize: 22, fontWeight: 700, marginBottom: 10 }}>🥕 {hud.score} · ⏱ {hud.left}s</div>
      <div onPointerDown={move} onPointerMove={move} style={{ position: 'relative', width: W, height: H, touchAction: 'none', overflow: 'hidden', borderRadius: 24, border: '4px solid #FDE68A', background: 'linear-gradient(#60A5FA 0 85%,#22C55E 85%)' }}>
        <canvas ref={canvas} width={W} height={H} />
        <div ref={bunny} style={{ position: 'absolute', bottom: 6, pointerEvents: 'none' }}><Rabbit size={60} /></div>
      </div>
      <div style={{ color: '#DDD3FF', marginTop: 10 }}>Desliza el dedo. Las rocas restan 3.</div>
    </div>
  );
}

export default function GameCard() {
  const [info, setInfo] = useState(null);
  const [play, setPlay] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [sure, setSure] = useState(false);

  const load = () => api({ action: 'top' }).then((d) => { if (d.success) setInfo(d); }).catch(() => {});
  useEffect(() => { load(); }, []);

  const start = async () => {
    setBusy(true); setMsg('');
    try {
      if (!window.showGiga) throw new Error('El anuncio no cargó. Intenta en un momento.');
      await window.showGiga();
      const d = await api({ action: 'start' });
      if (!d.success) throw new Error(d.error);
      setPlay(d.playId);
    } catch (e) {
      setMsg(e?.message || 'Mira el anuncio completo para jugar.');
    }
    setBusy(false);
  };

  const end = async (score) => {
    const id = play;
    setPlay(null);
    const d = await api({ action: 'finish', playId: id, score }).catch(() => ({ error: 'Sin conexión.' }));
    setMsg(d.success ? `¡Atrapaste ${score} zanahorias!` : d.error);
    load();
  };

  const pay = async () => {
    if (!sure) return setSure(true);
    const d = await api({ action: 'pay' });
    setSure(false);
    setMsg(d.success ? 'Premios pagados.' : d.error);
    load();
  };

  const prizes = info?.prizes || [];
  const total = prizes.reduce((a, b) => a + b, 0);

  return (
    <div style={card}>
      {play && <Game onEnd={end} />}
      <div style={{ fontSize: 18, fontWeight: 700, color: '#FDE047' }}>🎮 Atrapa zanahorias</div>
      <div style={{ fontSize: 13, marginTop: 4 }}>{total > 0 ? `Premio semanal: ${total} CUP para los 3 mejores` : 'Compite por el mejor récord de la semana'}</div>
      {info?.top.map((p, i) => (
        <div key={p.user_id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14 }}>
          <span>{['🥇', '🥈', '🥉'][i] || `${i + 1}.`} {p.name}{prizes[i] > 0 ? ` (${prizes[i]} CUP)` : ''}</span>
          <b>{p.score} 🥕</b>
        </div>
      ))}
      <button type="button" style={btn} onClick={start} disabled={busy}>{busy ? 'Cargando…' : '▶ JUGAR (ver anuncio)'}</button>
      {msg && <div style={{ marginTop: 10, fontWeight: 700 }}>{msg}</div>}
      {info?.last.length > 0 && total > 0 && (
        <div style={{ marginTop: 14, fontSize: 13 }}>
          <div>Semana pasada (solo tú lo ves):</div>
          {info.last.map((p, i) => <div key={p.user_id}>{i + 1}. {p.name} (ID {p.user_id}): {p.score} 🥕</div>)}
          <button type="button" style={btn} onClick={pay}>{sure ? 'Toca otra vez para confirmar' : 'Pagar ganadores'}</button>
        </div>
      )}
    </div>
  );
}
