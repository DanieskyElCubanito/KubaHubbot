export const kubaBorder = '1px solid rgba(56, 189, 248, 0.28)';
export const kubaGrad = 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)';
export const hubCard = 'linear-gradient(145deg, #0D1520 0%, #132030 100%)';

export const isCupWithdrawal = (w) => {
  const addr = String(w?.wallet_address || '').trim();
  return w?.method === 'cup' || /^[56]\d{7}$/.test(addr) \vert{}\vert{} /^\d{16}$/.test(addr);
};

export const Icons = {
  shield: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  search: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#070C12" strokeWidth="2.5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
  ban: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F87171" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /></svg>,
  restore: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>,
  trash: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>,
  refresh: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>,
  wallet: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" /><path d="M18 12a2 2 0 0 0 0 4h4v-4Z" /></svg>,
  lock: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
  check: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#070C12" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>,
  cross: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  trophy: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 21h8" /><path d="M12 17v4" /><path d="M7 4h10" /><path d="M17 4v8a5 5 0 0 1-10 0V4" /><path d="M7 4H4v3a2 2 0 0 0 2 2h1" /><path d="M17 4h3v3a2 2 0 0 1-2 2h-1" /></svg>,
  rocket: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" /><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" /></svg>
};

export const ui = {
  wrapper: {
    minHeight: '100vh',
    background: '#070C12',
    color: '#F1F5F9',
    padding: '16px 14px 36px 14px',
    boxSizing: 'border-box'
  },
  card: {
    background: hubCard,
    border: kubaBorder,
    borderRadius: '18px',
    padding: '18px',
    marginBottom: '14px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(56, 189, 248, 0.14)'
  },
  subBox: {
    background: '#090F17',
    border: kubaBorder,
    borderRadius: '14px',
    padding: '12px',
    marginBottom: '12px'
  },
  input: {
    width: '100%',
    background: '#090F17',
    border: kubaBorder,
    borderRadius: '12px',
    padding: '11px 13px',
    color: '#F1F5F9',
    fontSize: '13px',
    outline: 'none',
    marginBottom: '10px',
    boxSizing: 'border-box',
    fontWeight: '600'
  },
  btn: {
    width: '100%',
    background: kubaGrad,
    color: '#070C12',
    fontWeight: '800',
    padding: '12px 14px',
    border: '1px solid rgba(56, 189, 248, 0.55)',
    borderRadius: '12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    textTransform: 'uppercase',
    fontSize: '12px',
    letterSpacing: '0.5px',
    boxShadow: '0 6px 18px rgba(2, 132, 199, 0.3)'
  },
  btnDark: {
    width: '100%',
    background: '#090F17',
    color: '#F1F5F9',
    fontWeight: '800',
    padding: '11px 14px',
    border: kubaBorder,
    borderRadius: '12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    textTransform: 'uppercase',
    fontSize: '12px',
    letterSpacing: '0.4px'
  },
  label: {
    fontSize: '10px',
    color: '#94A3B8',
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: '5px',
    display: 'block',
    letterSpacing: '0.5px'
  }
};
