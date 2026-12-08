import React from 'react';
import { TaskIcons } from './AdsStyles';

const kubaAccent = '#38BDF8';
const kubaBright = '#7DD3FC';
const kubaDark = '#0284C7';
const slateText = '#F1F5F9';
const slateMuted = '#94A3B8';

const surfaceCard = {
  background: 'linear-gradient(145deg, #0D1520 0%, #132030 100%)',
  border: '1px solid rgba(56, 189, 248, 0.28)',
  borderRadius: '18px',
  padding: '16px',
  marginBottom: '12px',
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
};

const primaryKubaBtn = {
  width: '100%',
  padding: '12px 16px',
  background: `linear-gradient(135deg, ${kubaAccent} 0%, ${kubaDark} 100%)`,
  color: '#070C12',
  border: '1px solid rgba(56, 189, 248, 0.55)',
  borderRadius: '12px',
  fontWeight: '800',
  fontSize: '13px',
  cursor: 'pointer',
  letterSpacing: '0.4px',
  boxShadow: '0 6px 18px rgba(2, 132, 199, 0.3)'
};

const secondaryActionBtn = {
  background: '#090F17',
  color: slateText,
  border: '1px solid rgba(56, 189, 248, 0.28)',
  borderRadius: '9px',
  padding: '6px 11px',
  fontSize: '11px',
  fontWeight: '700',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px'
};

export default function AdsActivity({ props }) {
  const {
    tasks,
    userData,
    appConfig,
    handleToggleStatus,
    handleOpenEdit,
    handleDeleteTask,
    loadingTasks,
    setView,
    fetchTasks,
    t
  } = props;

  const cupRate = Number(
    appConfig?.cup_rate ??
      userData?.cup_rate ??
      userData?.cup_price ??
      300
  );

  const myTasks = (tasks || []).filter((item) => item.creator_id === String(userData?.id));
  const getTaskIconType = (task) => task.logo || (task.type === 'publish_group' ? 'channel' : task.type);

  return (
    <div className="fade-in" style={{ color: slateText }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px',
          padding: '0 4px'
        }}
      >
        <h4
          style={{
            margin: 0,
            color: slateText,
            fontSize: '15px',
            fontWeight: '800',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}
        >
          {t?.('ads_your_campaigns') || 'MIS CAMPAÑAS • KUBAHUB'}
        </h4>
        <button
          type="button"
          onClick={fetchTasks}
          style={{
            background: '#090F17',
            border: '1px solid rgba(56, 189, 248, 0.28)',
            borderRadius: '9px',
            color: kubaAccent,
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: '700',
            padding: '5px 10px'
          }}
        >
          {t?.('ads_update') || 'ACTUALIZAR'}
        </button>
      </div>

      {loadingTasks ? (
        <div style={{ ...surfaceCard, textAlign: 'center', padding: '32px 16px' }}>
          <style>{`@keyframes pulseKuba { 0% { opacity: 0.45; } 50% { opacity: 1; } 100% { opacity: 0.45; } }`}</style>
          <div
            style={{
              color: kubaAccent,
              fontSize: '13px',
              fontWeight: '800',
              letterSpacing: '0.8px',
              textTransform: 'uppercase',
              animation: 'pulseKuba 1.5s infinite'
            }}
          >
            Cargando tus campañas...
          </div>
        </div>
      ) : myTasks.length === 0 ? (
        <div style={{ ...surfaceCard, textAlign: 'center', padding: '28px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                background: '#090F17',
                border: '1px solid rgba(56, 189, 248, 0.28)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {TaskIcons.promo ? TaskIcons.promo(kubaAccent) : null}
            </div>
          </div>
          <p style={{ color: slateMuted, fontSize: '13px', lineHeight: '1.5', margin: '0 0 18px 0' }}>
            {t?.('ads_empty_my_ads') || 'Aún no has creado campañas en KubaHub.'}
          </p>
          <button type="button" onClick={() => setView('wizard')} style={primaryKubaBtn}>
            CREAR MI PRIMERA CAMPAÑA
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {myTasks.map((task) => {
            const total = Math.max(1, Number(task.completions_total || 1));
            const done = Number(task.completions_done || 0);
            const percent = Math.min(100, Math.floor((done / total) * 100));
            const isPaused = task.status === 'paused';
            const isCompleted = task.status === 'completed' || done >= total;
            const iconType = getTaskIconType(task);
            const iconFn = TaskIcons[iconType] || TaskIcons.promo;

            const rewardCup =
              task.reward_cup !== undefined
                ? Number(task.reward_cup || 0)
                : Number(task.reward || 0) * cupRate;

            return (
              <div
                key={task.id}
                style={{
                  ...surfaceCard,
                  opacity: isPaused || isCompleted ? 0.78 : 1
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: '#090F17',
                      border: '1px solid rgba(56, 189, 248, 0.28)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {iconFn ? iconFn(kubaAccent) : null}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        color: slateText,
                        fontSize: '14px',
                        fontWeight: '800',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {task.title}
                      {isPaused && (
                        <span style={{ color: kubaAccent, fontSize: '10px', marginLeft: '6px' }}>
                          ({t?.('ads_paused') || 'PAUSADA'})
                        </span>
                      )}
                      {isCompleted && (
                        <span style={{ color: kubaBright, fontSize: '10px', marginLeft: '6px' }}>
                          ({t?.('ads_completed') || 'COMPLETADA'})
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        color: slateMuted,
                        fontSize: '11px',
                        marginTop: '3px',
                        fontFamily: 'monospace',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {task.url}
                    </div>

                    <div
                      style={{
                        color: kubaAccent,
                        fontSize: '11px',
                        marginTop: '5px',
                        fontWeight: '700'
                      }}
                    >
                      Pago por usuario: +{rewardCup.toFixed(2)} $CUP
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    fontWeight: '700',
                    marginBottom: '6px'
                  }}
                >
                  <span style={{ color: slateMuted }}>Progreso</span>
                  <span style={{ color: slateText }}>
                    {done} / {total} usuarios ({percent}%)
                  </span>
                </div>

                <div
                  style={{
                    width: '100%',
                    height: '7px',
                    background: '#070C12',
                    border: '1px solid rgba(56, 189, 248, 0.2)',
                    borderRadius: '999px',
                    overflow: 'hidden',
                    marginBottom: '12px'
                  }}
                >
                  <div
                    style={{
                      width: `${percent}%`,
                      height: '100%',
                      background: `linear-gradient(90deg, ${kubaDark} 0%, ${kubaAccent} 100%)`,
                      transition: 'width 0.3s ease'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap' }}>
                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(task)}
                      style={{
                        ...secondaryActionBtn,
                        color: isPaused ? kubaBright : slateText
                      }}
                    >
                      {isPaused ? TaskIcons.play : TaskIcons.pause}
                      <span>{isPaused ? 'REANUDAR' : 'PAUSAR'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleOpenEdit(task)}
                    style={{
                      ...secondaryActionBtn,
                      background: `linear-gradient(135deg, ${kubaAccent} 0%, ${kubaDark} 100%)`,
                      color: '#070C12',
                      border: '1px solid rgba(56, 189, 248, 0.55)'
                    }}
                  >
                    {TaskIcons.edit}
                    <span>EDITAR</span>
                  </button>

                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() => handleDeleteTask(task.id)}
                      style={{
                        ...secondaryActionBtn,
                        color: slateMuted
                      }}
                    >
                      {TaskIcons.trash}
                      <span>ELIMINAR</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
