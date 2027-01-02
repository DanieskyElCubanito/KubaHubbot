export function celebrate(text) {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:100001;pointer-events:none;overflow:hidden;display:flex;align-items:center;justify-content:center';

  const card = document.createElement('div');
  card.style.cssText = 'text-align:center;padding:18px 30px;border-radius:22px;background:#132030;border:2px solid #4ADE80;color:#fff;font-weight:900;font-size:22px';
  card.innerHTML = '<div style="font-size:64px">🐰</div>';
  card.append(text);
  box.append(card);

  for (let i = 0; i < 18; i++) {
    const carrot = document.createElement('span');
    carrot.textContent = '🥕';
    carrot.style.cssText = `position:absolute;top:-40px;left:${Math.random() * 100}%;font-size:24px`;
    box.append(carrot);
    carrot.animate?.(
      [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(110vh) rotate(360deg)' }],
      { duration: 1200 + Math.random() * 900, fill: 'forwards' }
    );
  }

  document.body.append(box);
  card.animate?.(
    [{ transform: 'scale(0)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }],
    { duration: 450, easing: 'ease-out' }
  );
  window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
  setTimeout(() => box.remove(), 2200);
}