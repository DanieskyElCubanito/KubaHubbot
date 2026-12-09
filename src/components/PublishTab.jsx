import React, { useState, useRef, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';

const kubaBorder = '1px solid rgba(56, 189, 248, 0.28)';
const kubaGrad = 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)';
const hubCard = 'linear-gradient(145deg, #0D1520 0%, #132030 100%)';

const Icons = {
  rocket: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  ),
  diamond: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="6 3 18 3 22 9 12 21 2 9 6 3" />
      <path d="M11 3 8 9l4 12 4-12-3-6" />
      <path d="M2 9h20" />
    </svg>
  ),
  bolt: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  image: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  ),
  linkBtn: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  ),
  wallet: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
    </svg>
  )
};

const modernStyles = {
  container: { color: '#F1F5F9', paddingBottom: '24px' },
  title: {
    fontSize: '20px',
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    margin: '10px 0 18px 0',
    color: '#F1F5F9'
  },
  card: {
    background: hubCard,
    border: kubaBorder,
    borderRadius: '18px',
    padding: '18px',
    marginBottom: '14px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
  },
  cardInteractive: {
    background: hubCard,
    border: kubaBorder,
    borderRadius: '16px',
    padding: '14px 16px',
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    cursor: 'pointer',
    boxShadow: '0 6px 18px rgba(0, 0, 0, 0.45)',
    transition: 'all 0.2s ease'
  },
  btnPrimary: {
    width: '100%',
    padding: '14px',
    background: kubaGrad,
    color: '#070C12',
    border: '1px solid rgba(56, 189, 248, 0.55)',
    borderRadius: '14px',
    fontWeight: '900',
    fontSize: '13px',
    letterSpacing: '0.6px',
    cursor: 'pointer',
    boxShadow: '0 6px 20px rgba(2, 132, 199, 0.35)',
    textTransform: 'uppercase',
    transition: 'transform 0.2s'
  },
  input: {
    width: '100%',
    background: '#090F17',
    border: kubaBorder,
    borderRadius: '12px',
    padding: '14px',
    fontSize: '14px',
    color: '#F1F5F9',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border 0.3s'
  },
  progressBarContainer: {
    display: 'flex',
    justifyContent: 'center',
    gap: '8px',
    margin: '10px 0 20px 0'
  },
  progressStep: (active) => ({
    flex: 1,
    height: '4px',
    maxWidth: '48px',
    background: active ? kubaGrad : 'rgba(56, 189, 248, 0.14)',
    borderRadius: '10px',
    boxShadow: active ? '0 0 10px rgba(56, 189, 248, 0.4)' : 'none',
    transition: 'all 0.3s ease'
  })
};

const TEMPLATES = [
  {
    title: 'Campaña Boom',
    icon: Icons.rocket,
    text: 'Nueva campaña activa en KubaHub. Participa gratis y suma $CUP a tu saldo.'
  },
  {
    title: 'Comunidad Élite',
    icon: Icons.diamond,
    text: 'Recompensas activas para la comunidad de KubaHub. Entra al enlace y participa ahora mismo.'
  },
  {
    title: 'Red de Tráfico',
    icon: Icons.bolt,
    text: 'Únete a nuestra red en KubaHub y genera $CUP todos los días con tareas simples.'
  }
];

export default function PublishTab({ userData, setUserData, t, appConfig }) {
  const [activeTab, setActiveTab] = useState('create');
  const [step, setStep] = useState(1);

  const [postText, setPostText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [buttonConfig, setButtonConfig] = useState({ text: '', url: '', style: 'default' });
  const [selectedGroups, setSelectedGroups] = useState([]);

  const [showButtonModal, setShowButtonModal] = useState(false);
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [newGroupUrl, setNewGroupUrl] = useState('');
  const [newGroupPrice, setNewGroupPrice] = useState(1);
  const [isVerifyingGroup, setIsVerifyingGroup] = useState(false);

  const [isPublishing, setIsPublishing] = useState(false);
  const [historyList, setHistoryList] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  const fileInputRef = useRef(null);

  const cupRate = Number(
    appConfig?.cup_rate ??
      userData?.cup_rate ??
      userData?.cup_price ??
      300
  );

  // El anunciante gasta de su Bóveda (deposit_balance en USD)
  const creditVaultUsdt = Number(userData?.deposit_balance || 0);
  const creditVaultCup = Number((creditVaultUsdt * cupRate).toFixed(2));

  const [availableGroups, setAvailableGroups] = useState([]);

  const totalCostUsdt = selectedGroups.reduce((acc, groupId) => {
    const grp = availableGroups.find((g) => g.id === groupId);
    if (grp && String(grp.creator_id) === String(userData?.id)) return acc;
    return acc + (grp ? Number((grp.price * 1.2).toFixed(4)) : 0);
  }, 0);
  const totalCostCup = Number((totalCostUsdt * cupRate).toFixed(2));

  const apiHeaders = {
    'Content-Type': 'application/json',
    'X-Telegram-Init-Data': WebApp.initData || ''
  };

  const fetchGroups = async () => {
    setLoadingData(true);
    try {
      const resComm = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'get-publish-groups' })
      });
      const dataComm = await resComm.json();

      if (dataComm?.success && Array.isArray(dataComm.communityGroups)) {
        const allGroups = dataComm.communityGroups.map((g) => ({
          id: g.chat_id,
          name: g.chat_id,
          price: Number(g.price_24h || 0),
          members: 'Activo',
          rating: g.rating,
          creator_id: String(g.owner_id)
        }));
        setAvailableGroups(allGroups);
      }
    } catch (e) {
      console.error('Error obteniendo canales:', e);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchPublishHistory = async () => {
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'get-history' })
      });
      const data = await res.json();
      if (data?.success && Array.isArray(data.history)) {
        const pubLogs = data.history.filter((h) => h.title && h.title.includes('Publicidad'));
        setHistoryList(pubLogs);
      }
    } catch {}
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchGroups();
      fetchPublishHistory();
    }
  }, [activeTab]);

  const handleToggleGroup = (groupId) => {
    setSelectedGroups((prev) =>
      prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId]
    );
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) return toast.error('Máx 3MB.');
      const reader = new FileReader();
      reader.onloadend = () => setImageUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveButton = () => {
    if (buttonConfig.text && !buttonConfig.url) return toast.error('URL requerida.');
    if (buttonConfig.url) {
      if (!buttonConfig.text.trim()) setButtonConfig((prev) => ({ ...prev, text: 'Abrir Enlace' }));
    }
    setShowButtonModal(false);
  };

  const handleNextStep1 = () => {
    if (!postText.trim()) return toast.error('Escribe algo para publicar.');
    setStep(2);
  };
  const handleNextStep2 = () => setStep(3);
  const handleNextStep3 = () => {
    if (selectedGroups.length === 0) return toast.error('Selecciona al menos un canal del mercado.');
    if (creditVaultUsdt < totalCostUsdt) {
      return toast.error(`Saldo insuficiente en Bóveda. Necesitas ${totalCostCup.toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP.`);
    }
    setStep(4);
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    const tid = toast.loading('Autorizando contrato Escrow en KubaHub...');

    try {
      for (const chatId of selectedGroups) {
        const targetGroup = availableGroups.find((g) => g.id === chatId);
        if (!targetGroup) continue;

        const response = await fetch('/api', {
          method: 'POST',
          headers: apiHeaders,
          body: JSON.stringify({
            action: 'buy-marketplace-ad',
            channel_owner_id: targetGroup.creator_id,
            chat_id: chatId,
            text: postText,
            price: targetGroup.price
          })
        });
        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        setUserData((prev) => ({
          ...prev,
          deposit_balance: data.deposit_balance !== undefined ? data.deposit_balance : prev.deposit_balance,
          balance: data.balance !== undefined ? data.balance : prev.balance
        }));
      }
      toast.success('Fondos retenidos en Escrow. Pendiente de publicación.', { id: tid });
      setPostText('');
      setImageUrl('');
      setButtonConfig({ text: '', url: '', style: 'default' });
      setSelectedGroups([]);
      setStep(1);
      setActiveTab('history');
    } catch (err) {
      toast.error(err.message || 'Error al procesar el pago', { id: tid });
    } finally {
      setIsPublishing(false);
    }
  };

  const handleAddCommunityGroup = async () => {
    if (!newGroupUrl.trim() || newGroupPrice <= 0) return toast.error('Datos inválidos');
    setIsVerifyingGroup(true);
    const tid = toast.loading('Analizando métricas del canal...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'add-publish-group', url: newGroupUrl, price: newGroupPrice })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('¡Canal validado e integrado al Mercado de KubaHub!', { id: tid });
        setNewGroupUrl('');
        setNewGroupPrice(1);
        setShowAddGroupModal(false);
        fetchGroups();
      } else {
        toast.error(data.error || 'Fallo en validación', { id: tid });
      }
    } catch {
      toast.error('Fallo de red', { id: tid });
    } finally {
      setIsVerifyingGroup(false);
    }
  };

  const myCommunityGroups = availableGroups.filter((g) => String(g.creator_id) === String(userData?.id));

  return (
    <div style={modernStyles.container}>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#0D1520',
            color: '#F1F5F9',
            border: kubaBorder
          }
        }}
      />
      <h2 style={modernStyles.title}>{t?.('publish_title') || 'Marketplace • KubaHub'}</h2>

      <div
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '20px',
          padding: '5px',
          background: '#090F17',
          borderRadius: '14px',
          border: kubaBorder
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('create')}
          style={{
            flex: 1,
            padding: '11px',
            borderRadius: '10px',
            fontWeight: '800',
            fontSize: '11px',
            border: activeTab === 'create' ? '1px solid rgba(56, 189, 248, 0.55)' : '1px solid transparent',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            background: activeTab === 'create' ? kubaGrad : 'transparent',
            color: activeTab === 'create' ? '#070C12' : '#94A3B8',
            textTransform: 'uppercase'
          }}
        >
          PUBLICAR ANUNCIO
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          style={{
            flex: 1,
            padding: '11px',
            borderRadius: '10px',
            fontWeight: '800',
            fontSize: '11px',
            border: activeTab === 'history' ? '1px solid rgba(56, 189, 248, 0.55)' : '1px solid transparent',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            background: activeTab === 'history' ? kubaGrad : 'transparent',
            color: activeTab === 'history' ? '#070C12' : '#94A3B8',
            textTransform: 'uppercase'
          }}
        >
          MIS CANALES
        </button>
      </div>

      {activeTab === 'create' && (
        <div className="fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', padding: '0 4px' }}>
            <div style={{ fontSize: '11px', fontWeight: '800', color: '#38BDF8', letterSpacing: '1px' }}>
              PASO {step} DE 4
            </div>
          </div>
          <div style={modernStyles.progressBarContainer}>
            <div style={modernStyles.progressStep(step >= 1)} />
            <div style={modernStyles.progressStep(step >= 2)} />
            <div style={modernStyles.progressStep(step >= 3)} />
            <div style={modernStyles.progressStep(step >= 4)} />
          </div>

          {step === 1 && (
            <div className="fade-in">
              <h3 style={{ fontSize: '15px', fontWeight: '800', marginBottom: '12px', color: '#F1F5F9', letterSpacing: '0.5px' }}>
                CONFIGURACIÓN BASE
              </h3>
              <div style={modernStyles.card}>
                <textarea
                  style={{ ...modernStyles.input, height: '120px', resize: 'none', border: '1px dashed rgba(56, 189, 248, 0.45)' }}
                  placeholder="Redacta el texto de tu campaña publicitaria..."
                  maxLength={1000}
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                />
                <div style={{ textAlign: 'right', fontSize: '11px', color: '#94A3B8', marginTop: '8px', fontWeight: '600' }}>
                  {postText.length} / 1000 Caracteres
                </div>
                <button type="button" onClick={handleNextStep1} style={{ ...modernStyles.btnPrimary, marginTop: '16px' }}>
                  CONTINUAR
                </button>
              </div>

              <div style={{ fontSize: '11px', fontWeight: '800', color: '#94A3B8', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.8px', marginTop: '20px' }}>
                Plantillas Rápidas
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {TEMPLATES.map((tmpl, idx) => (
                  <div
                    key={idx}
                    onClick={() => setPostText(tmpl.text)}
                    style={{
                      ...modernStyles.card,
                      padding: '14px 8px',
                      cursor: 'pointer',
                      marginBottom: 0,
                      textAlign: 'center'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
                      {tmpl.icon}
                    </div>
                    <div style={{ fontWeight: '800', fontSize: '11px', color: '#F1F5F9' }}>{tmpl.title}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="fade-in">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  style={{
                    background: '#090F17',
                    border: kubaBorder,
                    borderRadius: '10px',
                    padding: '6px 12px',
                    color: '#F1F5F9',
                    cursor: 'pointer'
                  }}
                >
                  ◀
                </button>
                <h3 style={{ fontSize: '15px', fontWeight: '800', margin: 0, color: '#F1F5F9', letterSpacing: '0.5px' }}>
                  MÓDULOS (OPCIONALES)
                </h3>
              </div>

              <div onClick={() => fileInputRef.current?.click()} style={{ ...modernStyles.cardInteractive, border: '1px dashed rgba(56, 189, 248, 0.35)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  {Icons.image}
                  <div>
                    <div style={{ fontWeight: '800', color: '#F1F5F9', fontSize: '14px' }}>Banner Gráfico</div>
                    <div style={{ fontSize: '11px', color: imageUrl ? '#38BDF8' : '#94A3B8', marginTop: '3px' }}>
                      {imageUrl ? 'Archivo adjuntado correctamente' : 'Máx. 3MB (JPG, PNG)'}
                    </div>
                  </div>
                </div>
                {imageUrl && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImageUrl('');
                    }}
                    style={{
                      background: '#090F17',
                      border: '1px solid rgba(248, 113, 113, 0.45)',
                      borderRadius: '50%',
                      width: '28px',
                      height: '28px',
                      color: '#F87171',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
              <input type="file" ref={fileInputRef} accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />

              <div onClick={() => setShowButtonModal(true)} style={{ ...modernStyles.cardInteractive, border: '1px dashed rgba(56, 189, 248, 0.35)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  {Icons.linkBtn}
                  <div>
                    <div style={{ fontWeight: '800', color: '#F1F5F9', fontSize: '14px' }}>Enlace de Acción</div>
                    <div style={{ fontSize: '11px', color: buttonConfig.url ? '#38BDF8' : '#94A3B8', marginTop: '3px' }}>
                      {buttonConfig.url ? 'Botón configurado' : 'Añadir redirección (CTA)'}
                    </div>
                  </div>
                </div>
                <div style={{ color: '#38BDF8', fontWeight: '900', fontSize: '20px' }}>+</div>
              </div>

              <button type="button" onClick={handleNextStep2} style={{ ...modernStyles.btnPrimary, marginTop: '18px' }}>
                CONTINUAR
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="fade-in">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  style={{
                    background: '#090F17',
                    border: kubaBorder,
                    borderRadius: '10px',
                    padding: '6px 12px',
                    color: '#F1F5F9',
                    cursor: 'pointer'
                  }}
                >
                  ◀
                </button>
                <h3 style={{ fontSize: '15px', fontWeight: '800', margin: 0, color: '#F1F5F9', letterSpacing: '0.5px' }}>
                  REDES DISPONIBLES
                </h3>
              </div>

              {loadingData ? (
                <div style={{ textAlign: 'center', color: '#38BDF8', padding: '24px', fontWeight: '800', fontSize: '12px', letterSpacing: '1px' }}>
                  Sincronizando Nodos...
                </div>
              ) : availableGroups.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px', background: '#090F17', borderRadius: '16px', border: kubaBorder, marginBottom: '16px' }}>
                  <p style={{ fontSize: '13px', color: '#94A3B8', margin: 0, lineHeight: '1.5' }}>
                    El mercado de anuncios está vacío actualmente. Integra tu propio canal y comienza a monetizar.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '40vh', overflowY: 'auto', paddingRight: '4px' }}>
                  {availableGroups.map((grp) => {
                    const isSelected = selectedGroups.includes(grp.id);
                    const isMyGroup = String(grp.creator_id) === String(userData?.id);
                    const costCup = Number((grp.price * 1.2 * cupRate).toFixed(2));

                    return (
                      <div
                        key={grp.id}
                        onClick={() => handleToggleGroup(grp.id)}
                        style={{
                          ...modernStyles.cardInteractive,
                          borderColor: isSelected ? '#38BDF8' : 'rgba(56, 189, 248, 0.22)',
                          background: isSelected ? 'rgba(56, 189, 248, 0.1)' : '#0D1520',
                          marginBottom: 0
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: '800', fontSize: '14px', color: '#F1F5F9', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {grp.name}
                            {isMyGroup && (
                              <span style={{ fontSize: '9px', background: '#0284C7', color: '#F1F5F9', padding: '2px 6px', borderRadius: '6px', textTransform: 'uppercase' }}>
                                Propio
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '11px', color: isMyGroup ? '#38BDF8' : '#94A3B8', fontWeight: '600', marginTop: '5px' }}>
                            {isMyGroup ? 'Publicación sin costo' : `Tarifa (24H): ${costCup.toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP`}
                          </div>
                        </div>
                        <div
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '6px',
                            background: isSelected ? '#38BDF8' : 'transparent',
                            border: isSelected ? 'none' : '2px solid rgba(56, 189, 248, 0.35)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#070C12',
                            fontWeight: '900',
                            fontSize: '12px'
                          }}
                        >
                          {isSelected ? '✓' : ''}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowAddGroupModal(true)}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: '#090F17',
                  color: '#F1F5F9',
                  border: '1px dashed rgba(56, 189, 248, 0.35)',
                  borderRadius: '14px',
                  fontWeight: '800',
                  fontSize: '12px',
                  cursor: 'pointer',
                  margin: '16px 0'
                }}
              >
                + INTEGRAR UN NUEVO CANAL AL MERCADO
              </button>

              <div
                style={{
                  background: '#090F17',
                  border: kubaBorder,
                  borderRadius: '16px',
                  padding: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '18px'
                }}
              >
                <div>
                  <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '700', textTransform: 'uppercase' }}>Nodos Seleccionados</div>
                  <div style={{ fontSize: '18px', color: '#F1F5F9', fontWeight: '900' }}>{selectedGroups.length}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '700', textTransform: 'uppercase' }}>Costo de Orden</div>
                  <div style={{ fontSize: '18px', color: '#38BDF8', fontWeight: '900' }}>
                    {totalCostCup.toLocaleString('en-US', { maximumFractionDigits: 2 })} <span style={{ fontSize: '11px', color: '#94A3B8' }}>$CUP</span>
                  </div>
                  <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '700' }}>~ ${totalCostUsdt.toFixed(2)} USD</div>
                </div>
              </div>

              <button type="button" onClick={handleNextStep3} style={modernStyles.btnPrimary}>
                REVISAR ORDEN
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="fade-in">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  style={{
                    background: '#090F17',
                    border: kubaBorder,
                    borderRadius: '10px',
                    padding: '6px 12px',
                    color: '#F1F5F9',
                    cursor: 'pointer'
                  }}
                >
                  ◀
                </button>
                <h3 style={{ fontSize: '15px', fontWeight: '800', margin: 0, color: '#F1F5F9', letterSpacing: '0.5px' }}>
                  CONTRATO ESCROW
                </h3>
              </div>

              <div style={{ ...modernStyles.card, padding: '20px' }}>
                <div style={{ fontSize: '10px', color: '#38BDF8', fontWeight: '800', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Previsualización en Telegram
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    marginBottom: '16px',
                    color: '#F1F5F9',
                    lineHeight: '1.6',
                    background: '#090F17',
                    padding: '14px',
                    borderRadius: '12px',
                    border: kubaBorder
                  }}
                  dangerouslySetInnerHTML={{ __html: postText.replace(/\n/g, '<br/>') }}
                />

                {buttonConfig.url && (
                  <div
                    style={{
                      padding: '12px',
                      textAlign: 'center',
                      borderRadius: '12px',
                      fontSize: '13px',
                      fontWeight: '800',
                      background: 'rgba(56, 189, 248, 0.12)',
                      color: '#38BDF8',
                      border: kubaBorder,
                      letterSpacing: '0.5px'
                    }}
                  >
                    {buttonConfig.text || 'Abrir Enlace'}
                  </div>
                )}
              </div>

              <div
                style={{
                  background: '#090F17',
                  borderRadius: '18px',
                  padding: '18px',
                  fontSize: '13px',
                  marginBottom: '20px',
                  color: '#F1F5F9',
                  border: kubaBorder
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px solid rgba(56, 189, 248, 0.16)', paddingBottom: '10px' }}>
                  <span style={{ color: '#94A3B8', fontWeight: '500' }}>Balance en Bóveda:</span>
                  <strong style={{ color: '#38BDF8' }}>{creditVaultCup.toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ color: '#94A3B8', fontWeight: '500' }}>Reserva Escrow:</span>
                  <strong style={{ color: '#F87171' }}>-{totalCostCup.toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '900', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(56, 189, 248, 0.16)' }}>
                  <span>Balance Final:</span>
                  <strong style={{ color: '#38BDF8', fontSize: '15px' }}>
                    {Math.max(0, creditVaultCup - totalCostCup).toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP
                  </strong>
                </div>
              </div>

              <button type="button" onClick={handlePublish} disabled={isPublishing} style={modernStyles.btnPrimary}>
                {isPublishing ? 'AUTORIZANDO...' : 'FIRMAR Y PAGAR (ESCROW)'}
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', padding: '0 4px' }}>
            <h3 style={{ margin: 0, color: '#F1F5F9', fontSize: '16px', fontWeight: '900' }}>Mi Ecosistema</h3>
            <button
              type="button"
              onClick={() => setShowAddGroupModal(true)}
              style={{
                background: '#090F17',
                border: kubaBorder,
                borderRadius: '10px',
                padding: '8px 12px',
                color: '#38BDF8',
                fontWeight: '800',
                fontSize: '11px',
                cursor: 'pointer',
                textTransform: 'uppercase'
              }}
            >
              + Añadir Canal
            </button>
          </div>

          <div style={{ fontSize: '11px', color: '#38BDF8', fontWeight: '800', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.8px', padding: '0 4px' }}>
            Canales Monetizando
          </div>
          {myCommunityGroups.length === 0 ? (
            <div style={{ background: '#090F17', padding: '22px', borderRadius: '16px', textAlign: 'center', marginBottom: '24px', border: kubaBorder }}>
              <p style={{ color: '#94A3B8', fontSize: '13px', margin: 0, fontWeight: '500' }}>
                No tienes redes operativas vendiendo anuncios. Añade una para ganar $CUP.
              </p>
            </div>
          ) : (
            <div style={{ marginBottom: '26px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {myCommunityGroups.map((grp) => {
                const payoutCup = Number((grp.price * cupRate).toFixed(2));
                return (
                  <div key={grp.id} style={{ ...modernStyles.cardInteractive, marginBottom: 0 }}>
                    <div>
                      <div style={{ color: '#F1F5F9', fontSize: '14px', fontWeight: '900', letterSpacing: '0.4px' }}>{grp.name}</div>
                      <div style={{ color: '#38BDF8', fontSize: '11px', fontWeight: '700', marginTop: '4px' }}>
                        Retorno por anuncio: +{payoutCup.toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP
                      </div>
                    </div>
                    {Icons.wallet}
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ fontSize: '11px', color: '#38BDF8', fontWeight: '800', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.8px', padding: '0 4px' }}>
            Historial Operativo
          </div>
          {historyList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '22px', background: '#090F17', borderRadius: '16px', border: kubaBorder }}>
              <p style={{ fontSize: '13px', color: '#94A3B8', margin: 0, fontWeight: '500' }}>
                Sin registros de compra/venta publicitaria.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {historyList.map((item) => {
                const amountCup = Number((Number(item.amount || 0) * cupRate).toFixed(2));
                return (
                  <div key={item.id} style={{ background: '#090F17', padding: '14px', borderRadius: '14px', border: kubaBorder }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <strong style={{ fontSize: '13px', color: '#F1F5F9' }}>{item.title}</strong>
                      <span style={{ fontSize: '13px', fontWeight: '900', color: amountCup >= 0 ? '#38BDF8' : '#F87171' }}>
                        {amountCup >= 0 ? `+${amountCup.toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP` : `${amountCup.toLocaleString('en-US', { maximumFractionDigits: 2 })} $CUP`}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#94A3B8', lineHeight: '1.5' }}>{item.description}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODALES */}
      {showButtonModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(7, 12, 18, 0.86)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 100000, backdropFilter: 'blur(8px)' }}>
          <div style={{ ...modernStyles.card, width: '100%', maxWidth: '360px', padding: '22px' }}>
            <h3 style={{ margin: '0 0 18px 0', fontWeight: '900', color: '#38BDF8', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              CONFIGURAR BOTÓN CTA
            </h3>

            <label style={{ fontSize: '11px', color: '#94A3B8', fontWeight: '800', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
              Texto Visible
            </label>
            <input style={{ ...modernStyles.input, marginBottom: '16px' }} value={buttonConfig.text} onChange={(e) => setButtonConfig({ ...buttonConfig, text: e.target.value })} placeholder="Ej: Entrar a KubaHub" />

            <label style={{ fontSize: '11px', color: '#94A3B8', fontWeight: '800', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
              Enlace de Redirección (URL)
            </label>
            <input style={{ ...modernStyles.input, marginBottom: '20px' }} value={buttonConfig.url} onChange={(e) => setButtonConfig({ ...buttonConfig, url: e.target.value })} placeholder="https://..." />

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  setButtonConfig({ text: '', url: '', style: 'default' });
                  setShowButtonModal(false);
                }}
                style={{ flex: 1, padding: '13px', background: '#090F17', color: '#94A3B8', border: kubaBorder, borderRadius: '12px', fontWeight: '800', fontSize: '12px', cursor: 'pointer' }}
              >
                DESCARTAR
              </button>
              <button
                type="button"
                onClick={handleSaveButton}
                style={{ flex: 1, padding: '13px', background: kubaGrad, color: '#070C12', border: 'none', borderRadius: '12px', fontWeight: '900', fontSize: '12px', cursor: 'pointer' }}
              >
                GUARDAR
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddGroupModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(7, 12, 18, 0.86)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 100000, backdropFilter: 'blur(8px)' }}>
          <div style={{ ...modernStyles.card, width: '100%', maxWidth: '360px', padding: '22px' }}>
            <h3 style={{ margin: '0 0 10px 0', fontWeight: '900', color: '#38BDF8', fontSize: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              INTEGRAR RED AL MERCADO
            </h3>
            <p style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '20px', lineHeight: '1.5', fontWeight: '500' }}>
              Para monetizar, el bot oficial de KubaHub debe tener permisos de Administrador en el canal seleccionado.
            </p>

            <label style={{ fontSize: '11px', color: '#F1F5F9', fontWeight: '800', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
              Enlace del Destino
            </label>
            <input style={{ ...modernStyles.input, marginBottom: '16px' }} value={newGroupUrl} onChange={(e) => setNewGroupUrl(e.target.value)} placeholder="Ej: @MiCanal" />

            <label style={{ fontSize: '11px', color: '#F1F5F9', fontWeight: '800', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
              TARIFA POR ANUNCIO (USDT)
            </label>
            <div style={{ fontSize: '11px', color: '#38BDF8', marginBottom: '8px', fontWeight: '600' }}>
              Equivalente a: {newGroupPrice > 0 ? (newGroupPrice * cupRate).toLocaleString('en-US', { maximumFractionDigits: 2 }) : 0} $CUP
            </div>
            <input type="number" step="0.1" min="0.5" style={{ ...modernStyles.input, marginBottom: '22px' }} value={newGroupPrice} onChange={(e) => setNewGroupPrice(Number(e.target.value))} placeholder="1.0" />

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setShowAddGroupModal(false)}
                style={{ flex: 1, padding: '13px', background: '#090F17', color: '#94A3B8', border: kubaBorder, borderRadius: '12px', fontWeight: '800', fontSize: '12px', cursor: 'pointer' }}
              >
                CANCELAR
              </button>
              <button
                type="button"
                onClick={handleAddCommunityGroup}
                disabled={isVerifyingGroup}
                style={{ flex: 1.4, padding: '13px', background: kubaGrad, color: '#070C12', border: 'none', borderRadius: '12px', fontWeight: '900', fontSize: '12px', cursor: 'pointer' }}
              >
                {isVerifyingGroup ? 'ANALIZANDO...' : 'REGISTRAR'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
