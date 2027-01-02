import { useEffect, useState } from 'react';

const post = (action) =>
  fetch('/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Telegram-Init-Data': window.Telegram?.WebApp?.initData || '' },
    body: JSON.stringify({ action })
  }).then((r) => r.json());

const load = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

const CSS = `
.rb g,.rb text{transform-box:fill-box}
.rb .all{animation:rbBreathe 3s ease-in-out infinite;transform-origin:50% 100%}
.rb .ear{animation:rbEar 4s ease-in-out infinite;transform-origin:50% 100%}
.rb .eye{animation:rbBlink 4s infinite;transform-origin:center}
.rb .paw{animation:rbWave 2.5s ease-in-out infinite;transform-origin:20% 90%}
.rb .zzz{animation:rbZ 2.5s ease-in-out infinite}
.rb.party .all{animation:rbJump .8s ease-in-out infinite}
.rb-fill{transition:width 1s ease}
@keyframes rbBreathe{50%{transform:scale(1.02,.98)}}
@keyframes rbEar{0%,80%,100%{transform:rotate(0)}88%{transform:rotate(-10deg)}94%{transform:rotate(7deg)}}
@keyframes rbBlink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@keyframes rbWave{0%,50%,100%{transform:rotate(0)}60%,80%{transform:rotate(-22deg)}70%{transform:rotate(8deg)}}
@keyframes rbJump{50%{transform:translateY(-10px)}}
@keyframes rbZ{0%{opacity:0;transform:translateY(6px)}50%{opacity:1}100%{opacity:0;transform:translateY(-8px)}}
@media (prefers-reduced-motion:reduce){.rb *{animation:none!important}}
`;

export function Rabbit({ size = 96, mood = 'wave' }) {
  const sleep = mood === 'sleep';
  const party = mood === 'party';
  const white = 'url(#rbFur)';
  return (
    <svg className={`rb ${mood}`} width={size} height={size * 1.15} viewBox="0 0 120 138" aria-hidden="true" style={{ overflow: 'visible' }}>
      <style>{CSS}</style>
      <defs>
        <radialGradient id="rbFur" cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#FFFFFF" /><stop offset="100%" stopColor="#CBD5E1" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="133" rx="34" ry="4" fill="#000" opacity=".35" />
      <g className="all">
        <g className="ear"><ellipse cx="43" cy="30" rx="11" ry="29" fill={white} transform="rotate(-9 43 30)" /><ellipse cx="43" cy="32" rx="5" ry="21" fill="#F9A8D4" transform="rotate(-9 43 32)" /></g>
        <g className="ear" style={{ animationDelay: '.25s' }}><ellipse cx="77" cy="30" rx="11" ry="29" fill={white} transform="rotate(9 77 30)" /><ellipse cx="77" cy="32" rx="5" ry="21" fill="#F9A8D4" transform="rotate(9 77 32)" /></g>
        <ellipse cx="60" cy="108" rx="28" ry="24" fill={white} />
        <path d="M40 91q20 11 40 0l-3 10q-17 8-34 0z" fill="#0284C7" />
        <ellipse cx="44" cy="129" rx="13" ry="7" fill={white} /><ellipse cx="76" cy="129" rx="13" ry="7" fill={white} />
        <ellipse cx="37" cy="108" rx="7" ry="12" fill={white} />
        <g className={sleep ? '' : 'paw'}><ellipse cx="87" cy="100" rx="7" ry="13" fill={white} transform="rotate(32 87 100)" /></g>
        <ellipse cx="60" cy="69" rx="35" ry="29" fill={white} />
        {sleep ? (
          <path d="M39 66q7 6 14 0M67 66q7 6 14 0" stroke="#0D1520" strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : (
          [46, 74].map((x) => (
            <g className="eye" key={x}><ellipse cx={x} cy="65" rx="6" ry="8" fill="#0D1520" /><circle cx={x + 2} cy="62" r="2.5" fill="#fff" /></g>
          ))
        )}
        <circle cx="35" cy="78" r="6" fill="#F9A8D4" opacity=".65" /><circle cx="85" cy="78" r="6" fill="#F9A8D4" opacity=".65" />
        <path d="M56 75h8l-4 5z" fill="#EC4899" />
        <path d="M60 80q-5 7-10 2M60 80q5 7 10 2" stroke="#0D1520" strokeWidth="2" fill="none" strokeLinecap="round" />
        {party && <path d="M45 43l-3-18 10 8 8-13 8 13 10-8-3 18z" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />}
      </g>
      {sleep && <text className="zzz" x="98" y="45" fontSize="18" fontWeight="900" fill="#7DD3FC">z Z</text>}
    </svg>
  );
}

const card = { background: 'linear-gradient(145deg,#0D1520,#132030)', border: '1px solid rgba(56,189,248,.28)', borderRadius: 18, padding: 18, margin: '14px 0' };
const btn = { width: '100%', marginTop: 12, padding: 13, border: 0, borderRadius: 12, fontWeight: 900, color: '#070C12', background: 'linear-gradient(135deg,#38BDF8,#0284C7)' };
const muted = { fontSize: 12, color: '#94A3B8' };

// Misiones necesarias para cada nivel (el 5 usa el valor del panel)
const levelsFor = (unlock) => [0, 5, 12, 20, unlock, unlock + 30, unlock + 70, unlock + 120];

const STEPS = [
  ['¡Hola! Soy tu conejo guía', 'Completa misiones en la pestaña TAREAS para ganar CUP.'],
  ['Gira la ruleta', 'Tienes un giro gratis cada día y ganas giros extra con misiones.'],
  ['Retira tus ganancias', 'En Inicio verás cuánto te falta para poder retirar.']
];

export default function RabbitHome({ cupBalance, onWithdraw }) {
  const [reqs, setReqs] = useState(() => load('kuba_reqs'));
  const [rules, setRules] = useState(() => load('kuba_rules'));
  const [payouts, setPayouts] = useState([]);
  const [gram, setGram] = useState(() => load('kuba_gram'));
  const [step, setStep] = useState(() => { try { return localStorage.getItem('kuba_onboarded') ? -1 : 0; } catch { return -1; } });

  useEffect(() => {
    post('get-withdrawal-reqs').then((d) => { if (d.success) { setReqs(d); save('kuba_reqs', d); } }).catch(() => {});
    post('get-rules').then((d) => { if (d.success) { setRules(d.rules); save('kuba_rules', d.rules); } }).catch(() => {});
    post('get-gram-price').then((d) => { if (d.success) { setGram(d.price); save('kuba_gram', d.price); } }).catch(() => {});
    post('get-recent-payouts').then((d) => { if (d.success) setPayouts(d.payouts); }).catch(() => {});
  }, []);

  const next = () => {
    if (step < STEPS.length - 1) return setStep(step + 1);
    try { localStorage.setItem('kuba_onboarded', '1'); } catch {}
    setStep(-1);
  };

  const minCup = Number(rules?.min_withdraw_cup || 0);
  const needRefs = Number(rules?.req_refs || 0);
  const needAds = Number(rules?.req_ads || 0);
  const refs = Number(reqs?.referrals || 0);
  const ads = Number(reqs?.ads || 0);
  const missing = Math.max(0, minCup - cupBalance);
  const missions = Number(reqs?.missions || 0);
  const needMissions = Number(rules?.req_missions || 0);
  const levels = levelsFor(Math.max(21, needMissions || 30));
  levels[1] = Number(rules?.lvl_spin_missions ?? 5);
  levels[5] = Number(rules?.lvl_min_missions ?? 60);
  const level = levels.filter((n) => missions >= n).length;
  const nextAt = levels[level];
  const levelPct = nextAt ? ((missions - levels[level - 1]) / (nextAt - levels[level - 1])) * 100 : 100;
  const ready = !!rules && !!reqs && missing === 0 && missions >= needMissions && refs >= needRefs && ads >= needAds;
  const goals = [[cupBalance, minCup], [missions, needMissions], [refs, needRefs], [ads, needAds]].filter(([, need]) => need > 0);
  const doneGoals = goals.filter(([have, need]) => have >= need).length;
  const goalPct = goals.length ? (doneGoals / goals.length) * 100 : 0;
  const rate = Number(reqs?.cup_rate || 0);
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const prices = [['🥕 1 zanahoria', '1 CUP']];
  if (rate) prices.push(['💵 1 USD', `${fmt(rate)} 🥕`]);
  if (rate && gram) prices.push(['💎 1 GRAM', `${fmt(gram * rate)} 🥕`]);
  const mood = ready ? 'party' : load('kuba_wheel')?.spins_left === 0 ? 'sleep' : 'wave';
  let speech = '¡Sigue así! Cada misión te acerca.';
  if (ready) speech = '¡Ya puedes retirar! 🥕';
  else if (missing > 0) speech = `Te faltan ${Math.ceil(missing)} 🥕 para el mínimo.`;
  else if (rules && reqs) speech = 'Completa los requisitos para retirar.';

  return (
    <>
      {step >= 0 && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100000, background: 'rgba(7,12,18,.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div style={{ ...card, textAlign: 'center', maxWidth: 320 }}>
            <Rabbit size={130} />
            <h3>{STEPS[step][0]}</h3>
            <p style={muted}>{STEPS[step][1]}</p>
            <button type="button" style={btn} onClick={next}>{step < STEPS.length - 1 ? 'Siguiente' : '¡Empezar!'}</button>
          </div>
        </div>
      )}
      <div style={card}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <Rabbit mood={mood} />
          <div>
            <div style={{ fontSize: 19, fontWeight: 900, color: '#FDE047' }}>Tu misión para cobrar</div>
            <div style={muted}>Objetivos cumplidos: {doneGoals} de {goals.length}</div>
          </div>
        </div>
        <p style={{ margin: '10px 0 8px', fontWeight: 700, fontSize: 13 }}>{speech}</p>
        <div style={{ height: 10, borderRadius: 10, background: '#090F17' }}>
          <div className="rb-fill" style={{ width: `${goalPct}%`, height: '100%', borderRadius: 10, background: '#4ADE80' }} />
        </div>
        {reqs && rules && (
          <div style={{ ...muted, marginTop: 10, lineHeight: 1.8 }}>
            {[[missions, needMissions, 'Misiones (nivel 5)'], [refs, needRefs, 'Referidos activos'], [ads, needAds, 'Anuncios vistos']]
              .filter(([, need]) => need > 0)
              .map(([have, need, label]) => (
                <div key={label}>{have >= need ? '✅' : '⬜'} {label} {Math.min(have, need)}/{need}</div>
              ))}
          </div>
        )}
        {reqs && (
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, color: '#FDE68A', marginBottom: 5 }}>
              <span>🐰 Nivel {level}</span>
              <span>{nextAt ? `${missions}/${nextAt} misiones` : 'Nivel máximo'}</span>
            </div>
            <div style={{ height: 8, borderRadius: 8, background: '#090F17' }}>
              <div className="rb-fill" style={{ width: `${levelPct}%`, height: '100%', borderRadius: 8, background: 'linear-gradient(90deg,#F59E0B,#FDE68A)' }} />
            </div>
          </div>
        )}
        <button type="button" style={btn} onClick={onWithdraw}>Retirar</button>
      </div>
      <div style={card}>
        <div style={{ fontWeight: 800, marginBottom: 8 }}>💱 Precios de las monedas</div>
        {prices.map(([name, value]) => (
          <div key={name} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14, fontWeight: 700 }}>
            <span>{name}</span><span style={{ color: '#FDE047' }}>{value}</span>
          </div>
        ))}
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