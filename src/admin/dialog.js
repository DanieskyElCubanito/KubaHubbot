// Ventana de confirmación propia del panel. Devuelve una promesa
function open(message, withInput) {
  return new Promise((resolve) => {
    const make = (tag, style, text) => {
      const el = document.createElement(tag);
      el.style.cssText = style;
      if (text) el.textContent = text;
      return el;
    };
    const back = make('div', 'position:fixed;inset:0;z-index:999999;background:rgba(2,6,12,.78);display:flex;align-items:center;justify-content:center;padding:20px');
    const box = make('div', 'width:100%;max-width:340px;background:#0D1520;border:1px solid #27547a;border-radius:18px;padding:20px;box-shadow:0 0 30px rgba(56,189,248,.2)');
    const input = make('textarea', 'width:100%;box-sizing:border-box;margin-top:14px;background:#090F17;border:1px solid #27547a;border-radius:10px;color:#F1F5F9;padding:10px;font:inherit');
    const row = make('div', 'display:flex;gap:10px;margin-top:18px');
    const base = 'flex:1;padding:12px;border-radius:12px;font-weight:800;border:1px solid #27547a;';
    const no = make('button', base + 'background:#090F17;color:#94A3B8', 'Cancelar');
    const yes = make('button', base + 'background:#38BDF8;color:#070C12', 'Confirmar');
    const close = (value) => { back.remove(); resolve(value); };
    no.onclick = () => close(withInput ? null : false);
    yes.onclick = () => close(withInput ? input.value : true);
    box.append(make('div', 'color:#F1F5F9;font-size:14px;line-height:1.5;white-space:pre-line', message));
    if (withInput) box.append(input);
    row.append(no, yes);
    box.append(row);
    back.append(box);
    document.body.append(back);
  });
}

export const askConfirm = (message) => open(message, false);
export const askText = (message) => open(message, true);
