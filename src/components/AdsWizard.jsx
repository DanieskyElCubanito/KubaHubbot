import React from 'react';
import toast from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';
import { TaskIcons } from './AdsStyles.jsx';

const kubaLine = '1px solid rgba(56, 189, 248, 0.28)';
const kubaGrad = 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)';

const slateCard = {
  background: 'linear-gradient(145deg, #0D1520 0%, #132030 100%)',
  border: kubaLine,
  borderRadius: '18px',
  padding: '18px',
  marginBottom: '14px',
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
};

const slateInput = {
  width: '100%',
  background: '#090F17',
  border: kubaLine,
  borderRadius: '12px',
  padding: '12px 14px',
  fontSize: '14px',
  color: '#F1F5F9',
  outline: 'none',
  boxSizing: 'border-box'
};

const kubaBtn = {
  width: '100%',
  padding: '13px 16px',
  background: kubaGrad,
  color: '#070C12',
  border: '1px solid rgba(56, 189, 248, 0.55)',
  borderRadius: '12px',
  fontWeight: '800',
  fontSize: '13px',
  cursor: 'pointer',
  letterSpacing: '0.4px',
  textTransform: 'uppercase',
  boxShadow: '0 6px 18px rgba(2, 132, 199, 0.3)'
};

const ghostSlateBtn = {
  padding: '12px 14px',
  background: '#090F17',
  color: '#94A3B8',
  border: kubaLine,
  borderRadius: '12px',
  fontWeight: '700',
  fontSize: '12px',
  cursor: 'pointer',
  textTransform: 'uppercase'
};

const stepLabel = {
  fontSize: '11px',
  fontWeight: '700',
  textTransform: 'uppercase',
  color: '#94A3B8',
  marginBottom: '8px',
  display: 'block',
  letterSpacing: '0.6px'
};

const counterBtn = {
  width: '42px',
  height: '42px',
  background: '#090F17',
  color: '#38BDF8',
  border: kubaLine,
  borderRadius: '12px',
  fontWeight: '800',
  fontSize: '20px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0
};

const counterInput = {
  flex: 1,
  background: '#090F17',
  border: kubaLine,
  borderRadius: '12px',
  padding: '10px',
  fontSize: '17px',
  fontWeight: '800',
  color: '#F1F5F9',
  outline: 'none',
  textAlign: 'center',
  minWidth: 0
};

export default function AdsWizard({ props }) {
  const {
    currentStepIndex,
    totalSteps,
    stepsFlow,
    currentStepId,
    taskType,
    setTaskType,
    targetUrl,
    setTargetUrl,
    botToken,
    setBotToken,
    validationCode,
    setValidationCode,
    completions,
    setCompletions,
    rewardPerCup,
    setRewardPerCup,
    cupRate = 300,
    isVerifying,
    handleVerifyUrl,
    depositBalanceUsdt,
    baseCostCup,
    feePct,
    discountCup,
    minReward,
    maxReward,
    minSlots,
    budgetError,
    adminFeeCup,
    totalCupCost,
    totalUsdtCost,
    handleCreateTaskWithVault,
    isGenerating,
    setRechargeAmount,
    setRecharging,
    nextStep,
    prevStep,
    closeWizard,
    TASK_TYPES,
    t,
    recharging,
    rechargeMethod,
    setRechargeMethod,
    rechargeAmount,
    checkoutView,
    tempWallet,
    liveGramUsd,
    handleStartRecharge,
    handleVerifyPayment,
    cancelCheckout
  } = props;

  const copyWallet = (wallet) => {
    navigator.clipboard.writeText(wallet);
    toast.success('Dirección copiada al portapapeles.');
  };

  const openTonkeeper = () => {
    try {
      WebApp.openLink(`ton://transfer/${tempWallet}?amount=${Math.floor((rechargeAmount / liveGramUsd) * 1e9)}`);
    } catch {
      toast.error('Aplicación Tonkeeper no detectada.');
    }
  };

  const safeSetReward = (val) => {
    const num = Number(val);
    if (!Number.isFinite(num)) return;
    setRewardPerCup(Math.min(maxReward, Math.max(minReward, Number(num.toFixed(2)))));
  };

  if (recharging) {
    return (
      <div className="fade-in" style={{ color: '#F1F5F9' }}>
        {checkoutView ? (
          <div style={slateCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#F1F5F9' }}>Pasarela KubaHub</h3>
              <button type="button" onClick={cancelCheckout} style={{ ...ghostSlateBtn, padding: '6px 10px' }}>✕</button>
            </div>

            {rechargeMethod === 'gram' ? (
              <>
                <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase' }}>Transfiera monto exacto</div>
                  <div style={{ fontSize: '32px', fontWeight: '900', color: '#38BDF8', margin: '8px 0' }}>
                    {liveGramUsd ? (rechargeAmount / liveGramUsd).toFixed(2) : '—'} GRAM
                  </div>
                  <div style={{ fontSize: '12px', color: '#94A3B8' }}>A la dirección asignada:</div>
                </div>
                <div style={{ background: '#090F17', padding: '14px', borderRadius: '12px', border: kubaLine, wordBreak: 'break-all', textAlign: 'center', fontFamily: 'monospace', fontSize: '12px', marginBottom: '16px', color: '#F1F5F9' }}>
                  {tempWallet}
                </div>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
                  <button type="button" onClick={() => copyWallet(tempWallet)} style={{ ...ghostSlateBtn, flex: 1, color: '#F1F5F9' }}>COPIAR</button>
                  <button type="button" onClick={openTonkeeper} style={{ ...kubaBtn, flex: 1 }}>TONKEEPER</button>
                </div>
                <div style={{ width: '100%', padding: 13, textAlign: 'center', fontSize: 12, color: '#38BDF8' }}>⏳ Esperando tu pago. Se acredita solo.</div>
              </>
            ) : (
              <>
                <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase' }}>Transfiera (BSC/BEP20)</div>
                  <div style={{ fontSize: '32px', fontWeight: '900', color: '#38BDF8', margin: '8px 0' }}>
                    ${rechargeAmount.toFixed(2)} USDT
                  </div>
                  <div style={{ fontSize: '12px', color: '#94A3B8' }}>Contrato generado:</div>
                </div>
                <div style={{ background: '#090F17', padding: '14px', borderRadius: '12px', border: kubaLine, wordBreak: 'break-all', textAlign: 'center', fontFamily: 'monospace', fontSize: '12px', marginBottom: '14px', color: '#F1F5F9' }}>
                  {tempWallet}
                </div>
                <button type="button" onClick={() => copyWallet(tempWallet)} style={{ ...ghostSlateBtn, width: '100%', color: '#F1F5F9', marginBottom: '12px' }}>
                  COPIAR DIRECCIÓN
                </button>
                <div style={{ width: '100%', padding: 13, textAlign: 'center', fontSize: 12, color: '#38BDF8' }}>⏳ Esperando tu pago. Se acredita solo.</div>
              </>
            )}
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <button type="button" onClick={() => setRecharging(false)} style={{ ...ghostSlateBtn, padding: '7px 12px' }}>◀ VOLVER</button>
              <div style={{ fontSize: '11px', fontWeight: '800', color: '#38BDF8', letterSpacing: '1px' }}>DEPÓSITO • KUBAHUB</div>
            </div>

            <div style={slateCard}>
              <h2 style={{ margin: '0 0 6px 0', fontSize: '18px', fontWeight: '800', color: '#F1F5F9', textAlign: 'center' }}>Bóveda de Campañas</h2>
              <div style={{ textAlign: 'center', marginBottom: '18px', color: '#94A3B8', fontSize: '12px' }}>
                Fondos disponibles: <b style={{ color: '#38BDF8' }}>{depositBalanceUsdt.toFixed(2)} USD</b> (~{(depositBalanceUsdt * cupRate).toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP)
              </div>

              <span style={stepLabel}>Volumen a fondear (USDT)</span>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
                <button type="button" onClick={() => setRechargeAmount(p => Math.max(5, p - 5))} style={counterBtn}>-</button>
                <input type="number" value={rechargeAmount} onChange={(e) => setRechargeAmount(Number(e.target.value) || 0)} style={counterInput} />
                <button type="button" onClick={() => setRechargeAmount(p => p + 5)} style={counterBtn}>+</button>
              </div>

              <span style={stepLabel}>Protocolo de transferencia</span>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
                <button
                  type="button"
                  onClick={() => setRechargeMethod('gram')}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '12px',
                    border: kubaLine,
                    background: rechargeMethod === 'gram' ? kubaGrad : '#090F17',
                    color: rechargeMethod === 'gram' ? '#070C12' : '#94A3B8',
                    fontWeight: '800',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  GRAM (TON)
                </button>
                <button
                  type="button"
                  onClick={() => setRechargeMethod('usdt')}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '12px',
                    border: kubaLine,
                    background: rechargeMethod === 'usdt' ? kubaGrad : '#090F17',
                    color: rechargeMethod === 'usdt' ? '#070C12' : '#94A3B8',
                    fontWeight: '800',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  USDT (BEP20)
                </button>
              </div>

              <div style={{ background: '#090F17', border: kubaLine, borderRadius: '14px', padding: '14px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: '700', color: '#94A3B8' }}>TOTAL ORDEN:</span>
                <span style={{ fontWeight: '900', fontSize: '18px', color: '#38BDF8' }}>
                  {rechargeMethod === 'gram' ? `${liveGramUsd ? (rechargeAmount / liveGramUsd).toFixed(2) : '—'} GRAM` : `$${rechargeAmount.toFixed(2)} USDT`}
                </span>
              </div>

              <button type="button" onClick={handleStartRecharge} disabled={isGenerating} style={kubaBtn}>
                {isGenerating ? 'INICIALIZANDO...' : 'PROCESAR DEPÓSITO'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ color: '#F1F5F9' }}>
      {/* Cabecera de pasos */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        {currentStepIndex > 0 ? (
          <button type="button" onClick={prevStep} style={{ ...ghostSlateBtn, padding: '6px 12px' }}>◀</button>
        ) : (
          <div style={{ width: '36px' }} />
        )}
        <div style={{ fontSize: '11px', fontWeight: '800', color: '#38BDF8', letterSpacing: '1.2px' }}>
          KUBAHUB • PASO {currentStepIndex + 1} DE {totalSteps}
        </div>
        <button type="button" onClick={closeWizard} style={{ ...ghostSlateBtn, padding: '6px 12px' }}>✕</button>
      </div>

      {/* Indicador de progreso */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '18px' }}>
        {stepsFlow.map((step, idx) => (
          <div
            key={step || idx}
            style={{
              flex: 1,
              height: '4px',
              borderRadius: '999px',
              background: idx <= currentStepIndex ? kubaGrad : 'rgba(56, 189, 248, 0.14)'
            }}
          />
        ))}
      </div>

      {/* Paso 1: Objetivo */}
      {currentStepId === 'type' && (
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#F1F5F9', margin: '0 0 12px 0' }}>
            SELECCIONE EL OBJETIVO
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {TASK_TYPES.map((type) => {
              const selected = taskType === type.id;
              const iconFn = TaskIcons[type.id];
              return (
                <div
                  key={type.id}
                  onClick={() => { setTaskType(type.id); nextStep(); }}
                  style={{
                    ...slateCard,
                    marginBottom: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    cursor: 'pointer',
                    border: selected ? '1px solid rgba(56, 189, 248, 0.75)' : kubaLine
                  }}
                >
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#090F17', border: kubaLine, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {iconFn ? iconFn('#38BDF8') : type.icon}
                  </div>
                  <div>
                    <div style={{ color: '#F1F5F9', fontSize: '14px', fontWeight: '800' }}>{type.title}</div>
                    <div style={{ color: '#94A3B8', fontSize: '12px', marginTop: '3px' }}>{type.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Paso 2: Enlace */}
      {currentStepId === 'url' && (
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#F1F5F9', margin: '0 0 12px 0' }}>
            ENLACE DE DESTINO
          </h3>
          <div style={slateCard}>
            <p style={{ color: '#94A3B8', fontSize: '13px', margin: '0 0 14px 0', lineHeight: '1.5' }}>
              {taskType === 'bot' && (t?.('ads_url_desc_bot') || 'URL del Bot (Ej: @MiBot)')}
              {taskType === 'channel' && (t?.('ads_url_desc_channel') || 'URL del Canal (Ej: @MiCanal)')}
              {taskType === 'promo' && 'Dirige tráfico a tu sitio web, video o app.'}
            </p>
            <input style={slateInput} placeholder="https://..." value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} />

            {taskType === 'promo' && (
              <div style={{ marginTop: '16px', borderTop: kubaLine, paddingTop: '14px' }}>
                <label style={stepLabel}>Código de Validación (Opcional)</label>
                <input style={slateInput} placeholder="Ej: KUBAHUB2026" value={validationCode} onChange={(e) => setValidationCode(e.target.value)} />
                <p style={{ fontSize: '11px', color: '#94A3B8', margin: '8px 0 0 0', lineHeight: '1.4' }}>
                  Solicita a los usuarios un código en tu destino para validar la tarea.
                </p>
              </div>
            )}
          </div>
          <button type="button" onClick={handleVerifyUrl} disabled={isVerifying} style={kubaBtn}>
            {isVerifying ? 'VERIFICANDO...' : 'CONTINUAR'}
          </button>
        </div>
      )}

      {/* Paso 3: Token de Bot */}
      {currentStepId === 'token' && (
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#F1F5F9', margin: '0 0 12px 0' }}>
            AUTENTICACIÓN DEL BOT
          </h3>
          <div style={slateCard}>
            <p style={{ color: '#94A3B8', fontSize: '12px', margin: '0 0 12px 0', lineHeight: '1.5' }}>
              Opcional: agrega el token de @BotFather si deseas verificación adicional del bot.
            </p>
            <input style={slateInput} placeholder="Token de @BotFather" value={botToken} onChange={(e) => setBotToken(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" onClick={nextStep} style={{ ...ghostSlateBtn, flex: 1 }}>OMITIR</button>
            <button type="button" onClick={nextStep} style={{ ...kubaBtn, flex: 1 }}>CONTINUAR</button>
          </div>
        </div>
      )}

      {/* Paso 4: Presupuesto */}
      {currentStepId === 'budget' && (
        <div style={slateCard}>
          <h2 style={{ margin: '0 0 14px 0', fontSize: '16px', fontWeight: '800', color: '#F1F5F9' }}>
            PRESUPUESTO DE CAMPAÑA
          </h2>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
            {[100, 500, 1000, 5000].map((preset) => {
              const active = completions === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCompletions(preset)}
                  style={{
                    flex: 1,
                    padding: '9px 4px',
                    borderRadius: '10px',
                    border: kubaLine,
                    background: active ? kubaGrad : '#090F17',
                    color: active ? '#070C12' : '#94A3B8',
                    fontWeight: '800',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  {preset >= 1000 ? `${preset / 1000}K` : preset}
                </button>
              );
            })}
          </div>

          <span style={stepLabel}>¿Cuánto quieres gastar? (CUP)</span>
          <input type="number" min="0" placeholder="Ej. 1000: calcula los cupos por ti" style={{ ...counterInput, width: '100%', boxSizing: 'border-box', marginBottom: '18px' }}
            onChange={(e) => {
              const unit = Number(rewardPerCup) * (1 + feePct / 100) * (discountCup > 0 ? 0.8 : 1);
              if (Number(e.target.value) > 0 && unit > 0) setCompletions(Math.floor(Number(e.target.value) / unit));
            }} />

          <span style={stepLabel}>Volumen de tráfico (cupos)</span>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
            <button type="button" onClick={() => setCompletions(p => Math.max(minSlots, Number(p) - 10))} style={counterBtn}>-</button>
            <input
              type="number"
              value={completions}
              onChange={(e) => setCompletions(e.target.value === '' ? '' : Number(e.target.value))}
              onBlur={(e) => setCompletions(Math.max(minSlots, Number(e.target.value) || minSlots))}
              style={counterInput}
            />
            <button type="button" onClick={() => setCompletions(p => Number(p) + 10)} style={counterBtn}>+</button>
          </div>

          <span style={stepLabel}>Pago por usuario ($CUP)</span>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            {[['Básico', 1], ['Rápido', 3], ['Turbo', 8]].map(([label, value]) => {
              const amount = Math.min(maxReward, Math.max(minReward, value));
              return (
                <button key={label} type="button" onClick={() => setRewardPerCup(amount)}
                  style={{ flex: 1, padding: '8px 4px', borderRadius: '10px', border: kubaLine, fontSize: '11px', fontWeight: '800',
                    background: Number(rewardPerCup) === amount ? kubaGrad : '#090F17', color: Number(rewardPerCup) === amount ? '#070C12' : '#94A3B8' }}>
                  {label} · {amount} CUP
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: '11px', color: '#94A3B8', marginBottom: '8px' }}>
            Permitido: {minReward} a {maxReward} CUP. Pagar más suele completar la campaña antes.
          </div>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
            <button type="button" onClick={() => safeSetReward(Number(rewardPerCup) - 1)} style={counterBtn}>-</button>
            <input
              type="number"
              step="0.5"
              min={minReward}
              value={rewardPerCup}
              onChange={(e) => setRewardPerCup(e.target.value === '' ? '' : Number(e.target.value))}
              onBlur={(e) => safeSetReward(e.target.value)}
              style={counterInput}
            />
            <button type="button" onClick={() => safeSetReward(Number(rewardPerCup) + 1)} style={counterBtn}>+</button>
          </div>

          <div style={{ background: '#090F17', border: kubaLine, borderRadius: '14px', padding: '14px', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ fontWeight: '800', fontSize: '12px', color: '#F1F5F9', borderBottom: '1px solid rgba(56, 189, 248, 0.18)', paddingBottom: '6px' }}>
              DESGLOSE DE CAMPAÑA • TASA: 1 USD = {cupRate} $CUP
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span style={{ color: '#94A3B8' }}>Fondo de Recompensas:</span>
              <span style={{ color: '#F1F5F9', fontWeight: '700' }}>{baseCostCup.toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span style={{ color: '#94A3B8' }}>Comisión de la plataforma ({feePct}%):</span>
              <span style={{ color: '#F1F5F9', fontWeight: '700' }}>{adminFeeCup.toFixed(2)} $CUP</span>
            </div>
            {discountCup > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#4ADE80' }}>
                <span>✔️ Descuento Partner (20%):</span>
                <span style={{ fontWeight: '700' }}>−{discountCup.toFixed(2)} $CUP</span>
              </div>
            )}
            <div style={{ marginTop: '6px', paddingTop: '10px', borderTop: '1px dashed rgba(56, 189, 248, 0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: '800', fontSize: '11px', color: '#38BDF8', textTransform: 'uppercase' }}>Inversión Requerida</span>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: '900', fontSize: '18px', color: '#38BDF8' }}>
                  {totalCupCost.toLocaleString('en-US', { maximumFractionDigits: 2 })} <span style={{ fontSize: '11px', color: '#94A3B8' }}>$CUP</span>
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: '600' }}>~ ${totalUsdtCost.toFixed(3)} USD</div>
              </div>
            </div>
          </div>

          {budgetError && <div style={{ color: '#FBBF24', fontSize: '12px', marginBottom: '10px', textAlign: 'center' }}>{budgetError}</div>}
          {depositBalanceUsdt >= totalUsdtCost ? (
            <button type="button" onClick={handleCreateTaskWithVault} disabled={isGenerating || Boolean(budgetError)} style={kubaBtn}>
              {isGenerating ? 'PROCESANDO...' : 'ACTIVAR CAMPAÑA'}
            </button>
          ) : (
            <>
              <div style={{ textAlign: 'center', marginBottom: '12px', fontSize: '12px', color: '#38BDF8', fontWeight: '700' }}>
                Fondos insuficientes en bóveda
              </div>
              <button type="button" onClick={() => { setRechargeAmount(Math.max(5, Math.ceil(totalUsdtCost))); setRecharging(true); }} style={kubaBtn}>
                RECARGAR BÓVEDA
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
