import { useEffect, useState } from 'react';

const post = (action) =>
  fetch('/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Telegram-Init-Data': window.Telegram?.WebApp?.initData || '' },
    body: JSON.stringify({ action })
  }).then((r) => r.json());

const CSS = `
.rb{animation:rbHop 2.4s ease-in-out infinite;transform-origin:50% 100%}
.rb .ear{animation:rbEar 3s ease-in-out infinite;transform-origin:50% 90%;transform-box:fill-box}
.rb .eye{animation:rbBlink 4s infinite;transform-origin:center;transform-box:fill-box}
.rb-fill{transition:width 1s ease}
@keyframes rbHop{0%,60%,100%{transform:translateY(0)}70%{transform:translateY(-12px) scale(.96,1.05)}80%{transform:translateY(0) scale(1.06,.94)}}
@keyframes rbEar{0%,80%,100%{transform:rotate(0)}88%{transform:rotate(-12deg)}94%{transform:rotate(8deg)}}
@keyframes rbBlink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@media (prefers-reduced-motion:reduce){.rb,.rb *{animation:none!important}}
`;

export function Rabbit({ size = 78 }) {
  return (
    <svg className="rb" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <g className="ear"><ellipse cx="37" cy="24" rx="9" ry="23" fill="#F1F5F9" /><ellipse cx="37" cy="26" rx="4" ry="16" fill="#F9A8D4" /></g>
      <g className="ear" style={{ animationDelay: '.3s' }}><ellipse cx="63" cy="24" rx="9" ry="23" fill="#F1F5F9" /><ellipse cx="63" cy="26" rx="4" ry="16" fill="#F9A8D4" /></g>
      <circle cx="50" cy="65" r="30" fill="#F1F5F9" />
      <circle className="eye" cx="39" cy="60" r="4.5" fill="#0D1520" />
      <circle className="eye" cx="61" cy="60" r="4.5" fill="#0D1520" />
      <circle cx="31" cy="72" r="5" fill="#F9A8D4" opacity=".6" /><circle cx="69" cy="72" r="5" fill="#F9A8D4" opacity=".6" />
      <path d="M46 69h8l-4 5z" fill="#EC4899" />
      <path d="M50 74q-5 7-10 2M50 74q5 7 10 2" stroke="#0D1520" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const card = { background: 'linear-gradient(145deg,#0D1520,#132030)', border: '1px solid rgba(56,189,248,.28)', borderRadius: 18, padding: 18, margin: '14px 0' };
const btn = { width: '100%', marginTop: 12, padding: 13, border: 0, borderRadius: 12, fontWeight: 900, color: '#070C12', background: 'linear-gradient(135deg,#38BDF8,#0284C7)' };
const muted = { fontSize: 12, color: '#94A3B8' };

const STEPS = [
  ['¡Hola! Soy tu conejo guía', 'Completa misiones en la pestaña TAREAS para ganar CUP.'],
  ['Gira la ruleta', 'Tienes un giro gratis cada día y ganas giros extra con misiones.'],
  ['Retira tus ganancias', 'Llega al mínimo y cumple 5 referidos activos o 5 misiones de red.']
];

export default function RabbitHome({ cupBalance, equivUsd, onWithdraw }) {
  const [reqs, setReqs] = useState(null);
  const [payouts, setPayouts] = useState([]);
  const [step, setStep] = useState(() => { try { return localStorage.getItem('kuba_onboarded') ? -1 : 0; } catch { return -1; } });

  useEffect(() => {
    post('get-withdrawal-reqs').then((d) => { if (d.success) setReqs(d); }).catch(() => {});
    post('get-recent-payouts').then((d) => { if (d.success) setPayouts(d.payouts); }).catch(() => {});
  }, []);

  const next = () => {
    if (step < STEPS.length - 1) return setStep(step + 1);
    try { localStorage.setItem('kuba_onboarded', '1'); } catch {}
    setStep(-1);
  };

  const minCup = Number(reqs?.min_withdrawal || 0) * Number(reqs?.cup_rate || 0);
  const missing = Math.max(0, minCup - cupBalance);
  const pct = minCup > 0 ? Math.min(100, (cupBalance / minCup) * 100) : 0;
  const refs = Number(reqs?.referrals || 0);
  const ads = Number(reqs?.ads || 0);
  const ready = minCup > 0 && missing === 0 && (refs >= 5 || ads >= 5);
  let speech = '¡Sigue así! Cada misión te acerca.';
  if (ready) speech = '¡Ya puedes retirar! 🥕';
  else if (minCup > 0) speech = missing > 0 ? `Te faltan ${Math.ceil(missing)} CUP para el mínimo.` : 'Solo falta cumplir un requisito.';

  return (
    <>
      <style>{CSS}</style>
      {step >= 0 && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100000, background: 'rgba(7,12,18,.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div style={{ ...card, textAlign: 'center', maxWidth: 320 }}>
            <Rabbit size={120} />
            <h3>{STEPS[step][0]}</h3>
            <p style={muted}>{STEPS[step][1]}</p>
            <button type="button" style={btn} onClick={next}>{step < STEPS.length - 1 ? 'Siguiente' : '¡Empezar!'}</button>
          </div>
        </div>
      )}
      <div style={card}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Rabbit />
          <div>
            <div style={muted}>Saldo retirable</div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#38BDF8' }}>{cupBalance.toFixed(2)} CUP</div>
            <div style={muted}>~{equivUsd.toFixed(2)} USD</div>
          </div>
        </div>
        <p style={{ margin: '10px 0 8px', fontWeight: 700, fontSize: 13 }}>{speech}</p>
        <div style={{ height: 10, borderRadius: 10, background: '#090F17' }}>
          <div className="rb-fill" style={{ width: `${pct}%`, height: '100%', borderRadius: 10, background: '#4ADE80' }} />
        </div>
        {reqs && (
          <div style={{ ...muted, marginTop: 10 }}>
            Cumple uno: {refs >= 5 ? '✅' : '⬜'} Referidos {Math.min(refs, 5)}/5 · {ads >= 5 ? '✅' : '⬜'} Misiones {Math.min(ads, 5)}/5
          </div>
        )}
        <button type="button" style={btn} onClick={onWithdraw}>Retirar</button>
      </div>
      {payouts.length > 0 && (
        <div style={card}>
          <div style={{ fontWeight: 800, marginBottom: 8 }}>Últimos retiros pagados</div>
          {payouts.map((p, i) => (
            <div key={i} style={{ ...muted, display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>✅ {new Date(p.date).toLocaleDateString('es')}</span><b>{p.cup} CUP</b>
            </div>
          ))}
        </div>
      )}
    </>
  );
}