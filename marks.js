/* Culfest – judges' marks sheet (paper style, big boxes).
   window.marksSheetHtml({ event, category, group, venue, date, time, newPage, teams: [{ code, perf, note }] }) → HTML for #printArea
   Used by the Desk Manager page (admin.html) and the ADMIN page (portal.html). */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CSS = `<style>
    @page mk { size: A4 portrait; margin: 10mm 12mm; }
    #printArea .mk { page: mk; font-family: Arial, Helvetica, sans-serif; color: #000; }
    #printArea .mk.np { page-break-before: always; break-before: page; }
    #printArea .mk .mk-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    #printArea .mk .mk-top img { height: 20mm; width: 24mm; object-fit: contain; }
    #printArea .mk .mk-top .c { flex: 1; text-align: center; }
    #printArea .mk .mk-col { font-size: 19px; font-weight: 700; }
    #printArea .mk .mk-fest { font-size: 16px; font-weight: 700; margin-top: 3px; }
    #printArea .mk .mk-title { text-align: center; font-size: 15px; font-weight: 700; text-decoration: underline; margin: 9px 0 10px; }
    #printArea .mk .mk-meta { display: flex; justify-content: space-between; font-size: 13.5px; margin: 5px 0; }
    #printArea .mk .mk-meta b { font-weight: 700; }
    #printArea .mk table { width: 100%; border-collapse: collapse; margin-top: 8px; table-layout: fixed; font-size: 13px; }
    #printArea .mk th, #printArea .mk td { border: 1.3px solid #000; padding: 4px; text-align: center; vertical-align: middle; background: #fff; }
    #printArea .mk th { height: 12mm; font-size: 12.5px; font-weight: 700; background: #fff; color: #000 !important; text-transform: none !important; letter-spacing: 0 !important; word-break: normal; }
    #printArea .mk td.code { font-size: 17px; font-weight: 700; }
    #printArea .mk td.perf { font-size: 20px; font-weight: 700; }
    #printArea .mk td.gone { color: #555; font-style: italic; font-size: 13px; }
    #printArea .mk tr { page-break-inside: avoid; break-inside: avoid; }
    #printArea .mk .mk-note { font-size: 12.5px; font-weight: 700; margin-top: 8px; }
    #printArea .mk .mk-foot { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 18mm; font-size: 12.5px; }
    #printArea .mk .mk-sign { width: 62mm; border-top: 1.3px solid #000; text-align: center; padding-top: 4px; font-weight: 700; }
    #printArea .mk .mk-org { text-align: center; font-size: 11.5px; font-weight: 700; margin-top: 8mm; letter-spacing: .3px; }
  </style>`;

  window.marksSheetHtml = function (o) {
    const F = window.FEST || {};
    const teams = (o.teams || []).slice().sort((a, b) => (parseFloat(a.perf) || 1e9) - (parseFloat(b.perf) || 1e9) || String(a.code).localeCompare(String(b.code)));
    const n = Math.max(teams.length, 1);
    // big boxes like the paper sheet: share ~165 mm of the page between the rows, between 15 and 30 mm each
    const rowH = Math.max(15, Math.min(30, Math.floor(170 / n)));
    const body = teams.length ? teams.map(t => `<tr style="height:${rowH}mm"><td class="code">${esc(t.code)}</td><td class="perf">${esc(t.perf || '')}</td>` +
      (t.note ? `<td colspan="3" class="gone">${esc(t.note)}</td><td></td>` : '<td></td><td></td><td></td><td></td>') + '</tr>').join('')
      : `<tr style="height:20mm"><td colspan="6">${o.group === 'F' ? 'No finalists have been added for this event yet.' : 'No team has registered for this event in ' + esc(o.groupLabel || 'Group ' + o.group) + '.'}</td></tr>`;
    return CSS + `<div class="mk${o.newPage ? ' np' : ''}">
      <div class="mk-top">${F.COLLEGE_LOGO ? `<img src="${esc(F.COLLEGE_LOGO)}" alt="">` : '<span></span>'}
        <div class="c"><div class="mk-col">${esc(F.COLLEGE_NAME || '')}</div><div class="mk-fest">${esc(F.NAME || '')}${F.SUBTITLE ? ' – ' + esc(F.SUBTITLE) : ''}</div></div>
        ${F.LOGO ? `<img src="${esc(F.LOGO)}" alt="">` : '<span></span>'}</div>
      <div class="mk-title">MARKS SHEET – ${esc(String(o.event || '').toUpperCase())}${o.groupLabel ? ' – ' + esc(o.groupLabel) : o.group ? ' – GROUP ' + esc(o.group) : ''}</div>
      <div class="mk-meta"><span>Date: <b>${o.date ? esc(o.date) : '____________________'}</b></span><span>Time: <b>${o.time ? esc(o.time) : '____________________'}</b></span></div>
      <div class="mk-meta"><span>Event: <b>${esc(o.event || '')}</b>${o.category ? ' (' + esc(o.category) + ')' : ''}</span><span>Venue: <b>${o.venue ? esc(o.venue) : '____________________'}</b></span></div>
      <table><colgroup><col style="width:12%"><col style="width:16%"><col style="width:18%"><col style="width:18%"><col style="width:18%"><col style="width:18%"></colgroup>
        <thead><tr><th>Team<br>Code</th><th>Performance<br>No.</th><th>Judge 1</th><th>Judge 2</th><th>Judge 3</th><th>Total</th></tr></thead>
        <tbody>${body}</tbody></table>
      <div class="mk-note">Total = Judge 1 + Judge 2 + Judge 3</div>
      <div class="mk-foot"><span></span><div class="mk-sign">Event Coordinator</div></div>
      <div class="mk-org">ORGANIZED BY : EXTRA CURRICULAR COMMITTEE : ECC</div>
    </div>`;
  };
})();
