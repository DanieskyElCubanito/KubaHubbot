import React, { useState, useEffect, useRef } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';
import { neon, TaskIcons } from './AdsStyles.jsx';
import AdsMarket from './AdsMarket.jsx';
import AdsActivity from './AdsActivity.jsx';
import AdsWizard from './AdsWizard.jsx';

const kubaBorder = '1px solid rgba(56, 189, 248, 0.28)';
const kubaGrad = 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)';
const STREAK_CACHE_KEY = 'kubahub_streak_rewards_cache';

export default function AdsTab({ userData, setUserData, t, lang, setLang, appConfig }) {
  const [view, setView] = useState('list'); // list | activity | wizard
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);

  const [taskStatus, setTaskStatus] = useState(
    userData?.streak_claimed_today ? { gigapub_daily: 'completed' } : {}
  );
  const [verifyInputs, setVerifyInputs] = useState({});

  const taskStartTimes = useRef({});

  const [taskType, setTaskType] = useState(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const [targetUrl, setTargetUrl] = useState('');
  const [botToken, setBotToken] = useState('');
  const [validationCode, setValidationCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const [gigaReady, setGigaReady] = useState(false);
  const [playingAd, setPlayingAd] = useState(false);

  const cupRate = Number(
    appConfig?.cup_rate ??
      userData?.cup_rate ??
      userData?.cup_price ??
      300
  );

  const defaultRewardCup = Number((2.5 * cupRate / 1000).toFixed(2)) || 10;

  const [completions, setCompletions] = useState(100);
  const [rewardPerCup, setRewardPerCup] = useState(defaultRewardCup);

  const [recharging, setRecharging] = useState(false);
  const [rechargeMethod, setRechargeMethod] = useState('gram');
  const [rechargeAmount, setRechargeAmount] = useState(10);
  const [checkoutView, setCheckoutView] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [tempWallet, setTempWallet] = useState('');
  const [intentId, setIntentId] = useState(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [originalReward, setOriginalReward] = useState(0.001);
  const [remainingCompletions, setRemainingCompletions] = useState(0);
  const [liveGramUsd, setLiveGramUsd] = useState(null);

  const depositBalanceUsdt = Number(userData?.deposit_balance || 0);
  const apiHeaders = { 'Content-Type': 'application/json', 'X-Telegram-Init-Data': WebApp.initData || '' };

  const TASK_TYPES = [
    { id: 'bot', icon: TaskIcons.bot('#38BDF8'), title: t?.('ads_type_bot') || 'Bot', desc: 'Interacción con bot', color: '#38BDF8', autoName: 'Campaña Bot' },
    { id: 'channel', icon: TaskIcons.channel('#38BDF8'), title: t('ads_type_group') || 'Canal', desc: 'Miembros reales', color: '#38BDF8', autoName: 'Campaña Comunidad' },
    { id: 'promo', icon: TaskIcons.promo('#38BDF8'), title: t('ads_type_promo') || 'Tráfico', desc: 'Visitas web o referidos', color: '#38BDF8', autoName: 'Campaña Tráfico' }
  ];

  const stepsFlow = taskType === 'bot' ? ['type', 'url', 'token', 'budget'] : ['type', 'url', 'budget'];
  const totalSteps = stepsFlow.length;
  const currentStepId = stepsFlow[currentStepIndex];

  const nextStep = () => setCurrentStepIndex(prev => Math.min(prev + 1, totalSteps - 1));
  const prevStep = () => setCurrentStepIndex(prev => Math.max(prev - 1, 0));

  useEffect(() => {
    if (window.showGiga) {
      setGigaReady(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://ad.gigapub.tech/script?id=8567';
    script.async = true;
    script.onload = () => setGigaReady(true);
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    fetch('/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Telegram-Init-Data': window.Telegram?.WebApp?.initData || '' },
      body: JSON.stringify({ action: 'get-gram-price' })
    })
      .then(r => r.json())
      .then(d => { if (d.success) setLiveGramUsd(d.price); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (userData?.id && (view === 'list' || view === 'activity')) fetchTasks();
  }, [userData?.id, view]);

  useEffect(() => {
    const handleHide = () => {
      setTaskStatus(prevStatus => {
        const nextStatus = { ...prevStatus };
        Object.keys(nextStatus).forEach(id => {
          if (nextStatus[id] === 'waiting_for_redirect') {
            nextStatus[id] = 'away';
            taskStartTimes.current[id] = Date.now();
          }
        });
        return nextStatus;
      });
    };

    const handleShow = () => {
      setTaskStatus(prev => {
        const next = { ...prev };
        let showedError = false;
        Object.keys(next).forEach(id => {
          if (next[id] === 'away') {
            const startTime = taskStartTimes.current[id];
            const timeAway = startTime ? Date.now() - startTime : 0;
            const task = tasks.find(t => String(t.id) === String(id));

            let requiredTime = 8000;
            if (['channel', 'group', 'daily_channel', 'partner'].includes(task?.type)) {
              requiredTime = 2000;
            }

            if (startTime && timeAway >= requiredTime) {
              next[id] = 'ready_to_claim';
            } else {
              next[id] = 'ready';
              if (!showedError) {
                toast.error(`Control: Debes permanecer en el destino al menos ${requiredTime / 1000} segundos.`);
                showedError = true;
              }
            }
          }
        });
        return next;
      });
    };

    const onVisibilityChange = () => (document.hidden ? handleHide() : handleShow());
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', handleHide);
    window.addEventListener('focus', handleShow);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', handleHide);
      window.removeEventListener('focus', handleShow);
    };
  }, [tasks]);

  const fetchTasks = async () => {
    setLoadingTasks(true);
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'get-tasks', userId: userData.id })
      });
      const data = await res.json();
      if (data && data.success) {
        setTasks(data.tasks || []);

        const todayKey = `kubapub_claimed_${new Date().toISOString().slice(0, 10)}_${userData?.id}`;
        const localClaimed = localStorage.getItem(todayKey) === 'true';

        if (data.gigaPubClaimed || localClaimed) {
          setTaskStatus(prev => ({ ...prev, gigapub_daily: 'completed' }));
        }

        if (Array.isArray(data.streakRewards) && data.streakRewards.length > 0) {
          try {
            localStorage.setItem(STREAK_CACHE_KEY, JSON.stringify(data.streakRewards));
          } catch {}
        }

        const rawRewardCup = data.streakRewardCup ?? data.dailyRewardCup;
        setUserData(prev => ({
          ...prev,
          streak_claimed_today: Boolean(data.gigaPubClaimed),
          streak_count: data.streakCount !== undefined ? data.streakCount : prev?.streak_count,
          streak_day: data.streakDay !== undefined ? data.streakDay : prev?.streak_day,
          streak_reward_cup: rawRewardCup !== undefined ? rawRewardCup : prev?.streak_reward_cup,
          streak_rewards: Array.isArray(data.streakRewards) && data.streakRewards.length > 0
            ? data.streakRewards
            : prev?.streak_rewards
        }));
      }
    } catch (e) {} finally {
      setLoadingTasks(false);
    }
  };

  const handleStartTask = (task) => {
    try {
      let finalUrl = task.url.trim();
      if (finalUrl.startsWith('@')) finalUrl = `https://t.me/${finalUrl.substring(1)}`;
      else if (!finalUrl.startsWith('http')) finalUrl = `https://${finalUrl}`;

      setTaskStatus(prev => ({ ...prev, [task.id]: 'waiting_for_redirect' }));

      if (finalUrl.includes('t.me') || finalUrl.includes('telegram.me')) WebApp.openTelegramLink(finalUrl);
      else WebApp.openLink(finalUrl, { try_instant_view: true });
    } catch (e) {
      toast.error('Error al redireccionar.');
    }
  };

  const handlePlayGigaPub = () => {
    if (!window.showGiga) return toast.error('Conexión inestable.');
    setPlayingAd(true);
    const tid = toast.loading('Sincronizando...');
    window.showGiga()
      .then(async () => {
        toast.loading('Validando transmisión...', { id: tid });
        try {
          const res = await fetch('/api', {
            method: 'POST',
            headers: apiHeaders,
            body: JSON.stringify({ action: 'claim-gigapub-daily', userId: userData.id })
          });
          const data = await res.json();
          if (data.success) {
            const rawCup = data.reward_cup ?? data.earned_cup;
            const earnedUsdt = Number(data.earned_gemas ?? data.earned_usd ?? 0);
            const earnedCup =
              rawCup !== undefined && rawCup !== null
                ? Number(rawCup)
                : Number((earnedUsdt * cupRate).toFixed(2));

            toast.success(`+${earnedCup.toFixed(2)} $CUP Acreditado`, { id: tid });

            if (Array.isArray(data.streak_rewards) && data.streak_rewards.length > 0) {
              try {
                localStorage.setItem(STREAK_CACHE_KEY, JSON.stringify(data.streak_rewards));
              } catch {}
            }

            setUserData(prev => ({
              ...prev,
              balance: data.balance !== undefined ? data.balance : prev.balance,
              balance_cup: data.balance_cup !== undefined ? data.balance_cup : prev.balance_cup,
              streak_day: data.streak_day ?? prev.streak_day,
              streak_count: data.streak_day ?? prev.streak_count,
              streak_reward_cup: earnedCup > 0 ? earnedCup : prev.streak_reward_cup,
              streak_rewards: Array.isArray(data.streak_rewards) && data.streak_rewards.length > 0
                ? data.streak_rewards
                : prev?.streak_rewards
            }));

            setTaskStatus(prev => ({ ...prev, gigapub_daily: 'completed' }));
            const todayKey = `kubapub_claimed_${new Date().toISOString().slice(0, 10)}_${userData?.id}`;
            localStorage.setItem(todayKey, 'true');

            fetchTasks();
          } else {
            toast.error(data.error || 'Fallo de validación.', { id: tid });
          }
        } catch (e) {
          toast.error('Error en red.', { id: tid });
        } finally {
          setPlayingAd(false);
        }
      })
      .catch(() => {
        toast.error('Visualización incompleta.', { id: tid });
        setPlayingAd(false);
      });
  };

  const handleCheckTask = async (task) => {
    const tid = toast.loading(t?.('ads_btn_verifying') || 'Verificando...');
    setTaskStatus(prev => ({ ...prev, [task.id]: 'verifying' }));
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'complete-task', userId: userData.id, taskId: task.id, validation_code_input: verifyInputs[task.id] || '' })
      });
      const data = await res.json();
      if (data.success) {
        const earnedCup =
          data.reward_cup !== undefined
            ? Number(data.reward_cup)
            : Number((Number(data.reward || 0) * cupRate).toFixed(2));
        toast.success(`+${earnedCup} $CUP`, { id: tid });
        if (data.balance !== undefined) setUserData(prev => ({ ...prev, balance: data.balance }));
        if (data.balance_cup !== undefined) setUserData(prev => ({ ...prev, balance_cup: data.balance_cup }));
        setTaskStatus(prev => ({ ...prev, [task.id]: 'completed' }));
        fetchTasks();
      } else {
        toast.error(data.error || 'Fallo de validación', { id: tid });
        setTaskStatus(prev => ({ ...prev, [task.id]: 'ready' }));
      }
    } catch (e) {
      toast.error('Error en red.', { id: tid });
      setTaskStatus(prev => ({ ...prev, [task.id]: 'ready' }));
    }
  };

  const handleToggleStatus = async (task) => {
    const isPausing = task.status === 'active';
    const tid = toast.loading(isPausing ? 'Suspendiendo...' : 'Reactivando...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'toggle-task-status', taskId: task.id, requestingUserId: userData.id })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Completado.', { id: tid });
        fetchTasks();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error(err.message || 'Fallo de operación.', { id: tid });
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('¿Confirmas la liquidación y reembolso de esta campaña en KubaHub?')) return;
    const tid = toast.loading('Liquidando...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'delete-task', taskId: taskId, requestingUserId: userData.id })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Campaña terminada.', { id: tid });
        fetchTasks();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error(err.message || 'Fallo de operación.', { id: tid });
    }
  };

  const handleOpenEdit = (task) => {
    setEditingTask({ id: task.id, title: task.title, url: task.url, reward: Number(task.reward) || 0.001, logo: task.logo || 'crypto', addCompletions: 0 });
    setOriginalReward(Number(task.reward) || 0.001);
    setRemainingCompletions(Number(task.completions_total) - Number(task.completions_done || 0));
    setShowEditModal(true);
  };

  const calculateEditCost = () => {
    let cost = 0;
    if (!editingTask) return 0;
    if (editingTask.reward !== originalReward && remainingCompletions > 0) {
      cost += (remainingCompletions * editingTask.reward * 1.30) - (remainingCompletions * originalReward * 1.30);
    }
    if (editingTask.addCompletions > 0) {
      cost += editingTask.addCompletions * editingTask.reward * 1.30;
    }
    return Number(cost.toFixed(4));
  };

  const handleSaveEdit = async () => {
    const totalExtraCost = calculateEditCost();
    if (totalExtraCost > 0 && depositBalanceUsdt < totalExtraCost) return toast.error('Capital insuficiente.');

    const tid = toast.loading('Configurando...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'edit-task', taskId: editingTask.id, requestingUserId: userData.id, newTitle: editingTask.title, newUrl: editingTask.url, addCompletions: editingTask.addCompletions, newReward: editingTask.reward, newLogo: editingTask.logo })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Actualizada.', { id: tid });
        if (totalExtraCost !== 0) setUserData(p => ({ ...p, deposit_balance: Math.max(0, p.deposit_balance - totalExtraCost) }));
        setShowEditModal(false);
        fetchTasks();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error('Error al guardar.', { id: tid });
    }
  };

  const handleVerifyUrl = async () => {
    let val = targetUrl.trim();
    if (!val) return toast.error('Falta el destino.');
    if (taskType === 'channel' || taskType === 'bot') {
      if (!val.startsWith('@') && !val.startsWith('t.me/') && !val.startsWith('https://t.me/')) return toast.error('Formato no válido.');
    }
    if (taskType === 'channel') {
      setIsVerifying(true);
      const tid = toast.loading('Analizando permisos...');
      try {
        const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'verify-admin', url: val }) });
        const data = await res.json();
        if (data.success) {
          toast.success('Enlace Autorizado.', { id: tid });
          nextStep();
        } else {
          toast.error(data.error || 'Añade al bot como admin.', { id: tid });
        }
      } catch (e) {
        toast.error('Fallo de red.', { id: tid });
      } finally {
        setIsVerifying(false);
      }
    } else {
      if (!val.startsWith('http') && !val.startsWith('@')) val = 'https://' + val;
      setTargetUrl(val);
      nextStep();
    }
  };

  const handleCreateTaskWithVault = async () => {
    setIsGenerating(true);
    const tid = toast.loading('Desplegando en KubaHub...');
    try {
      const rewardUsd = cupRate > 0 ? rewardPerCup / cupRate : 0;
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ creator_id: userData?.id, action: 'create-task', type: taskType, title: TASK_TYPES.find(item => item.id === taskType)?.autoName, url: targetUrl, bot_token: botToken, completions_total: completions, reward: rewardUsd, reward_cup: rewardPerCup, validation_code: validationCode })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      if (data.deposit_balance !== undefined) setUserData(p => ({ ...p, deposit_balance: data.deposit_balance }));
      toast.success('Operación Exitosa.', { id: tid });
      setTaskType(null);
      setTargetUrl('');
      setBotToken('');
      setValidationCode('');
      setCompletions(100);
      setCurrentStepIndex(0);
      setRecharging(false);
      setView('activity');
    } catch (err) {
      toast.error(err.message || 'Fallo interno.', { id: tid });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartRecharge = async () => {
    setIsGenerating(true);
    const tid = toast.loading('Iniciando conexión...');
    try {
      if (rechargeMethod !== 'usdt' && !liveGramUsd) throw new Error('Sin cotización de GRAM. Inténtalo de nuevo.');
      const amt = rechargeMethod === 'usdt' ? rechargeAmount : (rechargeAmount / liveGramUsd).toFixed(2);
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: rechargeMethod === 'usdt' ? 'generate-usdt-wallet' : 'generate-payment-wallet', userId: userData.id, price: amt, clicks: rechargeAmount })
      });
      const data = await res.json();
      if (data.success) {
        setTempWallet(data.wallet);
        setIntentId(data.intentId);
        toast.dismiss(tid);
        setCheckoutView(true);
      }
    } catch (e) {
      toast.error(e.message || 'Sin respuesta del nodo.', { id: tid });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVerifyPayment = async () => {
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: rechargeMethod === 'usdt' ? 'verify-usdt-payment' : 'verify-crypto-payment', userId: userData.id, intentId, clicks: rechargeAmount })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Capital confirmado.');
        if (data.deposit_balance !== undefined) setUserData(p => ({ ...p, deposit_balance: data.deposit_balance }));
        setCheckoutView(false);
        setRecharging(false);
        setTempWallet('');
        setIntentId(null);
      }
    } catch {
      // Todavía no ha llegado: se vuelve a comprobar solo
    }
  };
  // Comprueba el pago cada 15 segundos mientras la orden está en pantalla
  const verifyRef = useRef(null);
  verifyRef.current = handleVerifyPayment;
  useEffect(() => {
    if (!intentId) return;
    let busy = false;
    const timer = setInterval(async () => {
      if (busy) return;
      busy = true;
      await verifyRef.current();
      busy = false;
    }, 15000);
    return () => clearInterval(timer);
  }, [intentId]);


  const closeWizard = () => {
    setView('list');
    setTaskType(null);
    setCurrentStepIndex(0);
    setCompletions(100);
    setValidationCode('');
  };

  const [rules, setRules] = useState(null);
  useEffect(() => {
    fetch('/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Telegram-Init-Data': window.Telegram?.WebApp?.initData || '' },
      body: JSON.stringify({ action: 'get-rules' })
    })
      .then((r) => r.json())
      .then((d) => { if (d.success) setRules(d.rules); })
      .catch(() => {});
  }, []);

  // Mismo cálculo que hace el servidor al cobrar
  const isPartner = Boolean(userData?.is_partner);
  const feePct = Number(rules?.task_commission_pct ?? 30);
  const baseCostCup = completions * rewardPerCup;
  const adminFeeCup = baseCostCup * feePct / 100;
  const discountCup = isPartner ? (baseCostCup + adminFeeCup) * 0.2 : 0;
  const totalCupCost = baseCostCup + adminFeeCup - discountCup;
  const totalUsdtCost = cupRate > 0 ? totalCupCost / cupRate : 0;
  const minReward = Number(rules?.task_min_reward_cup ?? 0.3);
  const maxReward = Number(rules?.task_max_reward_cup ?? 100);
  const minSlots = Number(rules?.task_min_slots ?? 10);
  const budgetError = !rules ? 'Cargando precios…'
    : Number(rewardPerCup) < minReward || Number(rewardPerCup) > maxReward ? `El pago por usuario debe estar entre ${minReward} y ${maxReward} CUP.`
    : Number(completions) < minSlots ? `El mínimo es de ${minSlots} cupos.` : '';

  const sharedProps = {
    feePct,
    discountCup,
    minReward,
    maxReward,
    minSlots,
    budgetError,
    setUserData,
    tasks,
    userData,
    appConfig,
    cupRate,
    taskStatus,
    verifyInputs,
    setVerifyInputs,
    handleStartTask,
    handleCheckTask,
    loadingTasks,
    setView,
    fetchTasks,
    t,
    lang,
    setLang,
    gigaReady,
    playingAd,
    handlePlayGigaPub,
    handleToggleStatus,
    handleOpenEdit,
    handleDeleteTask,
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
    isVerifying,
    handleVerifyUrl,
    depositBalanceUsdt,
    baseCostCup,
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
    recharging,
    rechargeMethod,
    setRechargeMethod,
    rechargeAmount,
    checkoutView,
    tempWallet,
    intentId,
    liveGramUsd,
    handleStartRecharge,
    handleVerifyPayment,
    cancelCheckout: () => {
      setCheckoutView(false);
      setRecharging(false);
    }
  };

  const calculatedEditCost = calculateEditCost();

  return (
    <div style={{ color: '#F1F5F9', paddingBottom: '20px' }}>
      <Toaster
        containerStyle={{ zIndex: 9999999 }}
        toastOptions={{
          style: {
            background: '#0D1520',
            color: '#F1F5F9',
            border: kubaBorder
          }
        }}
      />

      {view === 'activity' && (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
          <button
            type="button"
            onClick={() => setView('list')}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '14px',
              fontWeight: '800',
              fontSize: '13px',
              border: kubaBorder,
              cursor: 'pointer',
              background: '#090F17',
              color: '#94A3B8'
            }}
          >
            {t?.('ads_tab_market') || 'MERCADO'}
          </button>
          <button
            type="button"
            onClick={() => setView('activity')}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '14px',
              fontWeight: '800',
              fontSize: '13px',
              border: '1px solid rgba(56, 189, 248, 0.55)',
              cursor: 'pointer',
              background: kubaGrad,
              color: '#070C12'
            }}
          >
            {t?.('ads_tab_my_ads') || 'MIS CAMPAÑAS'}
          </button>
        </div>
      )}

      {view === 'list' && <AdsMarket props={sharedProps} />}
      {view === 'activity' && <AdsActivity props={sharedProps} />}
      {view === 'wizard' && <AdsWizard props={sharedProps} />}

      {showEditModal && editingTask && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(7, 12, 18, 0.86)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 100000, backdropFilter: 'blur(8px)' }}>
          <div style={{ ...neon.card, width: '100%', maxWidth: '340px', marginBottom: 0, maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#F1F5F9', fontSize: '16px', fontWeight: '800', letterSpacing: '0.5px' }}>
              {t?.('ads_edit_title') || 'CONFIGURAR CAMPAÑA'}
            </h3>

            <div style={{ marginBottom: '12px' }}>
              <label style={neon.label}>{t?.('ads_label_title') || 'TÍTULO PÚBLICO'}</label>
              <input style={neon.input} value={editingTask.title} onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })} />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={neon.label}>{t?.('ads_label_url') || 'ENLACE / DESTINO'}</label>
              <input style={neon.input} value={editingTask.url} onChange={(e) => setEditingTask({ ...editingTask, url: e.target.value })} />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <div style={{ flex: 1 }}>
                <label style={neon.label}>USDT POR USUARIO</label>
                <input type="number" step="0.001" max="0.05" style={{ ...neon.input, padding: '12px' }} value={editingTask.reward} onChange={(e) => setEditingTask({ ...editingTask, reward: Math.min(0.05, Number(e.target.value) || 0.001) })} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={neon.label}>ICONO VISUAL</label>
                <select style={{ ...neon.input, padding: '12px', appearance: 'none' }} value={editingTask.logo} onChange={(e) => setEditingTask({ ...editingTask, logo: e.target.value })}>
                  <option value="crypto">Cripto</option>
                  <option value="game">Juego Web3</option>
                  <option value="money">Finanzas</option>
                  <option value="web3">Web3</option>
                  <option value="bot">Bot</option>
                  <option value="channel">Canal</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '24px', padding: '16px', background: '#090F17', borderRadius: '16px', border: kubaBorder }}>
              <label style={{ ...neon.label, color: '#F1F5F9' }}>AGREGAR NUEVOS CUPOS (OPCIONAL)</label>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px', marginBottom: '10px' }}>
                <button type="button" onClick={() => setEditingTask(prev => ({ ...prev, addCompletions: Math.max(0, prev.addCompletions - 10) }))} style={{ ...neon.btnActionCalc, width: '40px', height: '40px', fontSize: '20px' }}>-</button>
                <input type="number" style={{ ...neon.inputCalc, padding: '8px', fontSize: '18px' }} value={editingTask.addCompletions} onChange={(e) => setEditingTask(prev => ({ ...prev, addCompletions: Number(e.target.value) || 0 }))} />
                <button type="button" onClick={() => setEditingTask(prev => ({ ...prev, addCompletions: prev.addCompletions + 10 }))} style={{ ...neon.btnActionCalc, width: '40px', height: '40px', fontSize: '20px' }}>+</button>
              </div>
              <div style={{ fontSize: '12px', color: '#94A3B8', textAlign: 'center' }}>
                Saldo de Bóveda: {depositBalanceUsdt.toFixed(4)} USDT ({(depositBalanceUsdt * cupRate).toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP)
              </div>
              {calculatedEditCost !== 0 && (
                <div style={{ fontSize: '12px', color: depositBalanceUsdt >= calculatedEditCost ? '#38BDF8' : '#EF4444', marginTop: '10px', fontWeight: '800', textAlign: 'center' }}>
                  {calculatedEditCost > 0 ? `Costo total del ajuste: $${calculatedEditCost} USDT` : `Reembolso por ajuste: +$${Math.abs(calculatedEditCost)} USDT`}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={() => setShowEditModal(false)} style={{ ...neon.btnSecondary, flex: 1 }}>CANCELAR</button>
              <button type="button" onClick={handleSaveEdit} style={{ ...neon.btnPrimary, flex: 1 }}>ACTUALIZAR</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
