/* =====================================================================
   Group events view — used by both portal.html and admin.html.
   Shows, for every group event, each department's team: how many registered
   (checked against the min–max team size in config.js), who came (scanned),
   who didn't come, and who is not checked yet. Lets you tick the ones who
   didn't come.
   ===================================================================== */
(function () {
  const css = `
  .gv-tools { display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:12px; }
  .gv-tools select { flex:1; min-width:170px; }
  .gv-tools label { display:flex; gap:6px; align-items:center; font-weight:600; font-size:14px; cursor:pointer; }
  .gv-sum { color:var(--muted); font-size:14px; margin:0 0 10px; }
  .gv-ev { border:1.5px solid var(--line); border-radius:14px; background:var(--paper); margin-bottom:14px; overflow:hidden; }
  .gv-evh { padding:12px 14px; background:#fff4e0; display:flex; flex-wrap:wrap; gap:6px 14px; align-items:baseline; }
  .gv-evh b { font:800 17px Cinzel, serif; color:var(--maroon); }
  .gv-evh span { color:var(--muted); font-size:13px; }
  .gv-t { width:100%; border-collapse:collapse; font-size:14px; }
  .gv-t th { text-align:left; font-size:11px; text-transform:uppercase; letter-spacing:.04em; color:var(--maroon); padding:8px 12px; border-bottom:1px solid var(--line); }
  .gv-t td { padding:9px 12px; border-bottom:1px solid var(--line); vertical-align:top; }
  .gv-t tr.gv-d { cursor:pointer; } .gv-t tr.gv-d:hover td { background:#fffdf6; }
  .gv-t td.n { text-align:center; font-weight:700; white-space:nowrap; }
  .gv-pill { display:inline-block; padding:2px 9px; border-radius:99px; font-size:12px; font-weight:700; white-space:nowrap; }
  .gv-ok { background:#e3f4e7; color:#1d6b34; } .gv-bad { background:#fde8e8; color:#9b1c1c; }
  .gv-came { color:#1d6b34; } .gv-abs { color:#9b1c1c; } .gv-pen { color:var(--muted); }
  .gv-mem { background:#fffdf8; }
  .gv-mem ul { list-style:none; margin:0; padding:0; }
  .gv-mem li { display:flex; gap:10px; align-items:center; padding:6px 0; border-bottom:1px dashed var(--line); flex-wrap:wrap; }
  .gv-mem li:last-child { border-bottom:0; }
  .gv-mem li .who { flex:1; min-width:180px; } .gv-mem li small { color:var(--muted); }
  .gv-mem input[type=checkbox] { width:20px; height:20px; accent-color:var(--maroon); }
  .gv-acts { display:flex; gap:8px; flex-wrap:wrap; margin-top:10px; }
  .gv-acts button, .gv-mem button { padding:7px 12px; font-size:13px; }
  .gv-arrow { display:inline-block; transition:transform .15s; color:var(--maroon); } tr.open .gv-arrow { transform:rotate(90deg); }
  .gv-empty { padding:12px 14px; color:var(--muted); }
  @media (max-width:600px) { .gv-t th.hide, .gv-t td.hide { display:none; } }`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  window.GroupView = function (o) {
    // o: { el, call(body) -> Promise, gate() -> name, canMark }
    const F = window.FEST, cats = {};
    (F.EVENTS || []).forEach(e => cats[e.name] = e.category);
    const groups = (F.GROUP_EVENTS || []).map(g => ({ event: g.event, category: cats[g.event] || '', min: g.min, max: g.max }));
    let DATA = null, OPEN = new Set(), SEL = new Set(), busy = false;
    const el = o.el;
    el.innerHTML = `
      <div class="gv-tools">
        <select class="gv-fev"><option value="">All group events</option>${groups.map(g => `<option>${esc(g.event)}</option>`).join('')}</select>
        <select class="gv-fdep"><option value="">All departments</option></select>
        <label><input type="checkbox" class="gv-fbad"> Only teams outside the limit</label>
        <button class="ghost gv-ref" type="button">↻ Refresh</button>
        <button class="ghost gv-csv" type="button">⬇ Export CSV</button>
      </div>
      <p class="gv-sum">Loading…</p>
      <div class="gv-out"></div>`;
    const $q = s => el.querySelector(s);
    if (!groups.length) { $q('.gv-sum').textContent = 'No group events listed in config.js (GROUP_EVENTS).'; return { load() {} }; }

    async function load(fresh) {
      try {
        DATA = await o.call({ action: 'groups', groups, fresh: !!fresh });
        const deps = [...new Set(DATA.groups.flatMap(g => g.departments.map(d => d.department)))].sort();
        const cur = $q('.gv-fdep').value;
        $q('.gv-fdep').innerHTML = '<option value="">All departments</option>' + deps.map(d => `<option ${d === cur ? 'selected' : ''}>${esc(d)}</option>`).join('');
        render();
      } catch (e) { $q('.gv-sum').innerHTML = `<span style="color:#9b1c1c">${esc(e.message)}</span>`; }
    }
    const limit = g => g.min === g.max ? `team of ${g.min}` : `team of ${g.min}–${g.max}`;
    const key = (g, d) => g.event + '||' + d.department;
    function render() {
      if (!DATA) return;
      const fe = $q('.gv-fev').value, fd = $q('.gv-fdep').value, fb = $q('.gv-fbad').checked;
      let teams = 0, bad = 0, reg = 0, came = 0, abs = 0;
      const html = DATA.groups.filter(g => !fe || g.event === fe).map(g => {
        const ds = g.departments.filter(d => (!fd || d.department === fd) && (!fb || d.flag));
        ds.forEach(d => { teams++; if (d.flag) bad++; reg += d.registered; came += d.came; abs += d.absent; });
        if (!ds.length && (fd || fb) && !fe) return '';
        const t = ds.reduce((a, d) => [a[0] + d.registered, a[1] + d.came, a[2] + d.absent], [0, 0, 0]);
        return `<div class="gv-ev">
          <div class="gv-evh"><b>${esc(g.event)}</b><span>${esc(g.category)} · ${limit(g)} per department</span>
            <span>${ds.length} team(s) · ${t[0]} registered · <span class="gv-came">${t[1]} came</span> · <span class="gv-abs">${t[2]} didn't come</span></span></div>
          ${ds.length ? `<table class="gv-t"><thead><tr><th></th><th>Department</th><th>Registered</th><th>Came</th><th>Didn't come</th><th class="hide">Not checked</th></tr></thead><tbody>
          ${ds.map(d => {
            const k = key(g, d), open = OPEN.has(k);
            const pill = d.flag === 'under' ? `<span class="gv-pill gv-bad">${d.registered} · needs ${g.min}</span>`
                       : d.flag === 'over' ? `<span class="gv-pill gv-bad">${d.registered} · max ${g.max}</span>`
                       : `<span class="gv-pill gv-ok">${d.registered} ✓</span>`;
            return `<tr class="gv-d ${open ? 'open' : ''}" data-k="${esc(k)}"><td><span class="gv-arrow">▶</span></td><td><b>${esc(d.department)}</b></td>
                <td class="n">${pill}</td><td class="n gv-came">${d.came}</td><td class="n gv-abs">${d.absent}</td><td class="n gv-pen hide">${d.pending}</td></tr>
              ${open ? `<tr class="gv-mem"><td></td><td colspan="5"><ul>${d.members.map(m => {
                const sk = g.event + '||' + m.email;
                const status = m.status === 'came' ? `<span class="gv-came">✓ came</span> <small>${esc(m.note)}</small>`
                  : m.status === 'absent' ? `<span class="gv-abs">✗ didn't come</span> <small>${esc(m.note)}</small>`
                  : '<span class="gv-pen">not checked yet</span>';
                const box = o.canMark && m.status === 'pending' && m.ticket ? `<input type="checkbox" data-s="${esc(sk)}" ${SEL.has(sk) ? 'checked' : ''}>`
                          : '<span style="width:20px;display:inline-block"></span>';
                return `<li>${box}<span class="who"><b>${esc(m.name)}</b> <small>${esc(m.ticket || 'no QR yet')} · ${esc(m.phone || m.email)}</small></span>${status}
                  ${o.canMark && m.status === 'absent' ? `<button class="ghost" data-undo="${esc(sk)}" type="button">Undo</button>` : ''}</li>`;
              }).join('')}</ul>
              ${o.canMark && d.pending ? `<div class="gv-acts"><button class="ghost" data-all="${esc(k)}" type="button">Select all not checked (${d.pending})</button>
                <button data-mark="${esc(g.event)}" type="button">✗ Mark selected as didn't come</button></div>` : ''}</td></tr>` : ''}`;
          }).join('')}</tbody></table>` : '<div class="gv-empty">No teams' + (fd || fb ? ' match the filter' : ' registered yet') + '.</div>'}
        </div>`;
      }).join('');
      $q('.gv-sum').innerHTML = `${teams} team(s) · ${reg} students · <span class="gv-came">${came} came</span> · <span class="gv-abs">${abs} didn't come</span>` +
        (bad ? ` · <b style="color:#9b1c1c">${bad} team(s) outside the size limit</b>` : '') + ' · Tap a department to see its members.';
      $q('.gv-out').innerHTML = html;
    }

    async function mark(event, emails, undo) {
      if (busy || !emails.length) return;
      if (!undo && !confirm(`Mark ${emails.length} student(s) as DIDN'T COME for ${event}?`)) return;
      busy = true;
      try {
        await o.call({ action: 'absent', event, category: cats[event] || '', emails, undo: !!undo, gate: o.gate ? o.gate() : '' });
        emails.forEach(e => SEL.delete(event + '||' + e));
        await load(true);
        if (o.onChange) o.onChange();
      } catch (e) { alert(e.message); }
      busy = false;
    }

    el.addEventListener('click', e => {
      const t = e.target;
      if (t.dataset.s) { t.checked ? SEL.add(t.dataset.s) : SEL.delete(t.dataset.s); return; }
      if (t.dataset.undo) { const [ev, em] = t.dataset.undo.split('||'); if (confirm('Undo "didn\'t come" for this student?')) mark(ev, [em], true); return; }
      if (t.dataset.all) {
        const [ev, dep] = t.dataset.all.split('||');
        const d = DATA.groups.find(g => g.event === ev).departments.find(x => x.department === dep);
        d.members.filter(m => m.status === 'pending' && m.ticket).forEach(m => SEL.add(ev + '||' + m.email)); render(); return;
      }
      if (t.dataset.mark) { const ev = t.dataset.mark; mark(ev, [...SEL].filter(s => s.startsWith(ev + '||')).map(s => s.split('||')[1])); return; }
      if (t.classList.contains('gv-ref')) { load(true); return; }
      if (t.classList.contains('gv-csv')) { csv(); return; }
      const tr = t.closest('tr.gv-d');
      if (tr) { OPEN.has(tr.dataset.k) ? OPEN.delete(tr.dataset.k) : OPEN.add(tr.dataset.k); render(); }
    });
    el.addEventListener('change', e => { if (e.target.matches('.gv-fev, .gv-fdep, .gv-fbad')) render(); });

    function csv() {
      if (!DATA) return;
      const rows = [['Event', 'Category', 'Team size', 'Department', 'Registered', 'Size OK?', 'Came', "Didn't come", 'Not checked', 'Members (status)']];
      DATA.groups.forEach(g => g.departments.forEach(d => rows.push([g.event, g.category, g.min === g.max ? g.min : g.min + '-' + g.max, d.department, d.registered,
        d.flag === 'under' ? 'Too few' : d.flag === 'over' ? 'Too many' : 'OK', d.came, d.absent, d.pending,
        d.members.map(m => m.name + ' (' + (m.status === 'came' ? 'came' : m.status === 'absent' ? "didn't come" : 'not checked') + ')').join('; ')])));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' }));
      a.download = 'Group_events.csv'; a.click();
    }
    return { load };
  };
})();
