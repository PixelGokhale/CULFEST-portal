/* =====================================================================
   Column chooser used before every Print / Excel download.
   pickColumns(key, columns, title) → Promise of the chosen columns (in order) or null.
   columns: [[key, label, onByDefault], …]. The choice is remembered on this device.
   ===================================================================== */
(function () {
  const css = `
  #cpModal { position: fixed; inset: 0; z-index: 60; background: rgba(40,10,12,.6); display: flex; align-items: center; justify-content: center; padding: 14px; }
  #cpModal[hidden] { display: none; }
  #cpModal .cp-box { background: #fffaf1; border: 2px solid #c9a15a; border-radius: 16px; width: 100%; max-width: 460px; max-height: 90vh; display: flex; flex-direction: column; font-family: Poppins, system-ui, sans-serif; color: #3a1012; }
  #cpModal h3 { margin: 0; padding: 16px 18px 6px; font: 800 18px Cinzel, serif; color: #7a1c1f; }
  #cpModal p { margin: 0; padding: 0 18px 10px; font-size: 13px; color: #7d5a46; }
  #cpModal .cp-list { overflow: auto; padding: 0 12px; flex: 1; }
  #cpModal .cp-row { display: flex; align-items: center; gap: 10px; padding: 7px 8px; border-radius: 10px; border: 1px solid transparent; }
  #cpModal .cp-row:hover { background: #fff4e0; border-color: rgba(201,161,90,.4); }
  #cpModal .cp-row label { flex: 1; display: flex; gap: 10px; align-items: center; cursor: pointer; font-size: 15px; }
  #cpModal .cp-row input { width: 20px; height: 20px; accent-color: #7a1c1f; }
  #cpModal .cp-row button { background: transparent; border: 1px solid rgba(201,161,90,.6); color: #7a1c1f; border-radius: 8px; width: 30px; height: 28px; padding: 0; cursor: pointer; font-size: 13px; }
  #cpModal .cp-row button:disabled { opacity: .3; cursor: default; }
  #cpModal .cp-quick { display: flex; gap: 8px; padding: 0 18px 8px; }
  #cpModal .cp-quick button, #cpModal .cp-acts button { border-radius: 10px; padding: 9px 14px; font: 700 14px Poppins, sans-serif; cursor: pointer; }
  #cpModal .cp-quick button { background: transparent; border: 1px solid rgba(201,161,90,.7); color: #7a1c1f; padding: 5px 10px; font-size: 12px; }
  #cpModal .cp-acts { display: flex; gap: 8px; justify-content: flex-end; padding: 12px 18px 16px; border-top: 1px solid rgba(201,161,90,.4); }
  #cpModal .cp-acts .go { background: #7a1c1f; color: #ecd49a; border: 0; }
  #cpModal .cp-acts .no { background: transparent; color: #7a1c1f; border: 1.5px solid #7a1c1f; }`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  window.pickColumns = function (key, columns, title) {
    return new Promise(resolve => {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem('cols|' + key) || 'null'); } catch (_) {}
      // order + on/off: saved choice first (only columns that still exist), then any new columns
      let list = columns.map(c => ({ k: c[0], label: c[1], on: c[2] !== false }));
      if (saved && Array.isArray(saved.order)) {
        const by = Object.fromEntries(list.map(c => [c.k, c]));
        list = saved.order.filter(k => by[k]).map(k => Object.assign(by[k], { on: saved.on.includes(k) }))
          .concat(list.filter(c => !saved.order.includes(c.k)));
      }
      let m = document.getElementById('cpModal');
      if (!m) { m = document.createElement('div'); m.id = 'cpModal'; document.body.appendChild(m); }
      const draw = () => {
        m.innerHTML = `<div class="cp-box"><h3>${esc(title || 'Choose columns')}</h3><p>Tick the columns to include. Use ▲ ▼ to change their order. Your choice is remembered on this device.</p>
          <div class="cp-quick"><button type="button" data-q="all">Select all</button><button type="button" data-q="none">Clear all</button><button type="button" data-q="def">Default</button></div>
          <div class="cp-list">${list.map((c, i) => `<div class="cp-row"><label><input type="checkbox" data-i="${i}" ${c.on ? 'checked' : ''}> ${esc(c.label)}</label>
            <button type="button" data-up="${i}" ${i ? '' : 'disabled'}>▲</button><button type="button" data-dn="${i}" ${i < list.length - 1 ? '' : 'disabled'}>▼</button></div>`).join('')}</div>
          <div class="cp-acts"><button type="button" class="no" data-x="1">Cancel</button><button type="button" class="go" data-ok="1">Continue</button></div></div>`;
      };
      draw(); m.hidden = false;
      m.onclick = e => {
        const t = e.target, d = t.dataset;
        if (t === m || d.x) { m.hidden = true; resolve(null); return; }
        if (d.i != null) { list[+d.i].on = t.checked; return; }
        if (d.up) { const i = +d.up; [list[i - 1], list[i]] = [list[i], list[i - 1]]; draw(); return; }
        if (d.dn) { const i = +d.dn; [list[i + 1], list[i]] = [list[i], list[i + 1]]; draw(); return; }
        if (d.q) {
          if (d.q === 'def') list = columns.map(c => ({ k: c[0], label: c[1], on: c[2] !== false }));
          else list.forEach(c => c.on = d.q === 'all');
          draw(); return;
        }
        if (d.ok) {
          const chosen = list.filter(c => c.on);
          if (!chosen.length) { alert('Tick at least one column.'); return; }
          try { localStorage.setItem('cols|' + key, JSON.stringify({ order: list.map(c => c.k), on: chosen.map(c => c.k) })); } catch (_) {}
          m.hidden = true; resolve(chosen.map(c => [c.k, c.label]));
        }
      };
    });
  };
})();
