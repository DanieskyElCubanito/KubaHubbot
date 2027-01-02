import { useEffect, useRef, useState } from 'react';
import { Rabbit } from './RabbitHome.jsx';

const COLORS = ['#38BDF8', '#132A44', '#8B5CF6', '#132A44', '#F59E0B', '#EF4444'];

const call = async (action) => {
  const res = await fetch('/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Telegram-Init-Data': window.Telegram?.WebApp?.initData || '' },
    body: JSON.stringify({ action })
  });
  return res.json();
};

export default function WheelCard({ setUserData }) {
  const [wheel, setWheel] = useState(null);
  const [turn, setTurn] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [message, setMessage] = useState('');
  const timer = useRef(null);

  useEffect(() => {
    call('wheel-status').then((d) => { if (d.success) setWheel(d.wheel); }).catch(() => {});
    return () => clearTimeout(timer.current);
  }, []);

  if (!wheel) return <div style={{ height: 430, margin: '14px 0', borderRadius: 22, background: '#15123a' }} />;

  const total = wheel.weights.reduce((a, b) => a + b, 0) || 1;

  const spin = async () => {
    setSpinning(true);
    setMessage('');
    const haptic = window.Telegram?.WebApp?.HapticFeedback;
    haptic?.impactOccurred('medium');
    try {
      const d = await call('wheel-spin');
      if (!d.success) {
        setMessage(d.error);
        setSpinning(false);
        return;
      }
      const stop = 360 - (d.wheel.index * 60 + 30);
      setTurn((now) => now + 1800 + ((stop - (now % 360) + 360) % 360));
      // El saldo y el premio se muestran cuando la ruleta se detiene
      timer.current = setTimeout(() => {
        const prize = d.wheel.prize_cup;
        setWheel(d.wheel);
        setMessage(prize > 0 ? `🎉 ¡Ganaste ${prize} CUP!` : '😅 Esta vez no hubo premio.');
        haptic?.notificationOccurred(prize > 0 ? 'success' : 'warning');
        setUserData((prev) => ({ ...prev, balance: d.wheel.balance }));
        setSpinning(false);
      }, 4200);
    } catch {
      setMessage('Sin conexión. Revisa tu historial antes de reintentar.');
      setSpinning(false);
    }
  };

  return (
    <div style={{ margin: '14px 0', padding: 18, borderRadius: 22, textAlign: 'center', border: '1px solid #6D4AE0', background: 'linear-gradient(#7C3AED,#4C1D95)', boxShadow: '0 6px 0 #1b1145' }}>
      <div style={{ fontSize: 17, fontWeight: 900, fontStyle: 'italic', color: '#FDE68A', marginBottom: 14 }}>🥕 RULETA DEL CONEJO 🥕</div>
      <style>{`@keyframes bulb{50%{opacity:.25;transform:scale(.7)}}`}</style>
      <div style={{ position: 'relative', width: 230, height: 230, margin: '14px auto' }}>
        <div style={{ position: 'absolute', inset: -14, borderRadius: '50%', background: 'linear-gradient(#FDE68A,#D97706)', boxShadow: '0 6px 0 #92400E' }} />
        {Array.from({ length: 16 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: '50%', top: '50%', width: 9, height: 9, margin: -4.5, borderRadius: '50%', background: '#fff', boxShadow: '0 0 8px 2px #FEF08A', zIndex: 1, transform: `rotate(${i * 22.5}deg) translateY(-122px)` }}>
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#F43F5E', animation: `bulb 1s ${(i % 2) * 0.5}s infinite` }} />
          </div>
        ))}
        <div style={{ position: 'absolute', top: -8, left: '50%', marginLeft: -12, zIndex: 2, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderTop: '24px solid #FDE68A' }} />
        <div style={{
          width: '100%', height: '100%', borderRadius: '50%', border: '6px solid #FDE68A', boxSizing: 'border-box', position: 'relative', zIndex: 1,
          background: `conic-gradient(${COLORS.map((c, i) => `${c} ${i * 60}deg ${(i + 1) * 60}deg`).join(',')})`,
          transform: `rotate(${turn}deg)`, transition: 'transform 4s cubic-bezier(.15,.8,.15,1)'
        }}>
          {wheel.prizes.map((p, i) => (
            <div key={i} style={{ position: 'absolute', inset: 0, transform: `rotate(${i * 60 + 30}deg)`, paddingTop: 18, fontWeight: 900, fontSize: 15, color: '#fff', textShadow: '0 1px 3px #000' }}>
              {p > 0 ? p : '✖'}
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 2, width: 54, height: 54, margin: -27, borderRadius: '50%', background: '#0D1520', border: '4px solid #FDE68A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🥕</div>
      </div>
      <button type="button" onClick={spin} disabled={spinning || wheel.spins_left < 1}
        style={{ width: '100%', marginTop: 16, padding: 14, border: 0, borderRadius: 14, fontSize: 15, fontWeight: 900, color: wheel.spins_left > 0 ? '#052e16' : '#F1F5F9', background: wheel.spins_left > 0 ? '#4ADE80' : '#475569', boxShadow: '0 5px 0 #166534' }}>
        {spinning ? 'Girando…' : wheel.spins_left > 0 ? `GIRAR GRATIS (${wheel.spins_left})` : 'Vuelve mañana'}
      </button>
      {message && (
        <div style={{ marginTop: 12, fontWeight: 800, color: '#F1F5F9' }}>
          {message.startsWith('🎉') && <div><Rabbit size={90} /></div>}
          {message}
        </div>
      )}
      <div style={{ marginTop: 10, fontSize: 11, color: '#94A3B8' }}>Premios en CUP. Cada misión completada hoy da un giro extra (máx. {wheel.max_extra}).</div>
      <div style={{ marginTop: 4, fontSize: 10, color: '#64748B' }}>
        Probabilidades: {wheel.prizes.map((p, i) => `${p > 0 ? p : '✖'} = ${Math.round(wheel.weights[i] * 1000 / total) / 10}%`).join(' · ')}
      </div>
    </div>
  );
}