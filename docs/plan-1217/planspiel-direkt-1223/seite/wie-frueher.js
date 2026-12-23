/* ---------- WIE FRÜHER: was die Stadt von gestern konnte und die neue Seite noch nicht (C2-SIM-FREI, 23.12.2026, Zeile V.1) ----------
   1. „Andere Tage prüfen“ bei einer neuen Baustelle: derselbe Einsatz an jedem anderen Tag der gelesenen Woche, gerechnet mit demselben Kern (WW.lese).
   2. „Was wäre, wenn?“ mit Geld je Projekt: eigene Annahme eintragen, die Wirkung in Euro steht darunter. Dieselbe Regel wie in der App (statistik/wirtschaft.js).
   Beides rechnet nur. Geschrieben und angenommen wird nichts, bis jemand „Diesen Tag nehmen“ drückt. */
const ANDERETAGE = (() => {
  const auf = new Set(), plus = (l, n) => l.map(t => KERN.plusTage(t, n)), abstand = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  /** Alle Tage der gelesenen Woche, an denen der ganze Einsatz noch Platz hat und noch nicht begonnen hat, ohne den gewählten */
  function tage(x) { const so = RECHNER.stand().sonntag, l = []; for (let i = 0; i < 7; i++) { const t = KERN.plusTage(ZUSATZ.kern.heute, i), n = abstand(x.tage[0], t), neu = plus(x.tage, n); if (neu[neu.length - 1] > so) break; if (n && WENNWELT.schichtVon(x, t).von > ZUSATZ.kern.jetzt) l.push([t, neu]); } return l; }
  function eins(q, v, neu) {
    const x = { ...q[v], tage: neu }, r = WW.lese({ ...AN.s(), wenn: AN.wenn.map(y => (y.id === q.id ? { ...y, v, [v]: x } : y)) }), r0 = WW.lese({ ...AN.s(), wenn: AN.wenn.filter(y => y.id !== q.id) }); if (!r || !r0) return null; if (!r.gelesen || !r0.gelesen) return { grund: (r.gelesen ? r0 : r).grund };
    const ok = neu.filter(t => r.o && r.o.wahl.some(s => s.id === WENNWELT.schichtId(q, t))).length; return { ok, n: neu.length, mehr: Math.max(0, r.rest - r0.rest) };
  }
  function block(q, v) {
    if (!q[v] || !q[v].tage || !WW.da()) return ''; const k = q.id + v, l = tage(q[v]); if (!l.length) return '<p class="kleinp">Kein anderer Tag dieser Woche passt noch für den ganzen Einsatz.</p>'; if (!auf.has(k)) return `<button class="mini" data-do="wwTage:${q.id}:${v}">${ico('future')}Andere Tage prüfen</button>`;
    const fest = WW.fest(q.id), z = l.map(([t, neu]) => { const e = eins(q, v, neu), gut = e && e.ok === e.n; return `<div class="atz" data-at="${t}" data-ok="${e && !e.grund ? e.ok + '/' + e.n : ''}"><span><b>${WW.tagN(t)}${neu.length > 1 ? ' bis ' + WW.tagN(neu[neu.length - 1]) : ''}</b><small>${!e ? 'Wird gerechnet …' : e.grund ? e.grund : `${gut ? 'Team zu finden, noch zu bestätigen' : e.ok ? `Team nur an ${e.ok} von ${e.n} Tagen zu finden` : 'Kein Team zu finden'}. ${e.mehr ? stdM(e.mehr) + ' bleiben dadurch mehr offen' : 'Anderswo bleibt dadurch nichts mehr offen'}.`}</small></span>${e && !e.grund && !fest ? `<button class="mini" data-do="wwTagNimm:${q.id}:${v}|${t}" aria-label="${WW.tagN(t)} nehmen">Diesen Tag nehmen</button>` : ''}</div>`; }).join('');
    return `<div class="att"><h4>Derselbe Einsatz an einem anderen Tag</h4>${z}<button class="mini" data-do="wwTage:${q.id}:${v}">Schließen</button></div>`;
  }
  Object.assign(ACT, {
    wwTage: (n, id, v) => { const k = id + v; if (!auf.delete(k)) auf.add(k); tafelR(); },
    wwTagNimm: (n, id, w) => { const [v, t] = w.split('|'), q = AN.wenn.find(x => x.id === id); if (!q || !q[v] || WW.fest(id)) return; const z = tage(q[v]).find(x => x[0] === t); if (!z) return toast('Dieser Tag passt nicht mehr.'); auf.delete(id + v); WW.setze({ ...q, v, [v]: { ...q[v], tage: z[1] } }, true); },
  });
  return { block, tage, eins };
})();
const GELDWENN = (() => {
  const F = [['naechte', 'Hotel: Nächte'], ['preisNacht', 'Preis je Nacht in €'], ['fahrten', 'Gesparte Fahrten'], ['jeFahrt', 'Kosten je Fahrt in €'], ['rechnung', 'Fehlende Rechnung in €'], ['kosten', 'Kosten ändern um € (− spart)'], ['erloes', 'Erlös ändern um €']], st = new Map(), r2 = v => Math.round(v * 100) / 100, rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  /** „19,5“, „2.500,00“ und „2.500“ sind Zahlen wie in der App ; leer = null, unlesbar = NaN */
  const zahlD = t => { let s = String(t == null ? '' : t).trim().replace(/[\s€]/g, '').replace('−', '-'); if (!s) return null; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return /^-?\d*\.?\d+$/.test(s) ? +s : NaN; };
  /** → { leer } | { fehler } | { wirkung, schritte } : Wirkung = Erlös mehr minus Kosten mehr */
  function rechne(e) {
    const z = Object.fromEntries(F.map(([k]) => [k, zahlD(e[k])])), eu = KOSTEN.zahlE, s = []; let k = 0, w = 0; const schlecht = F.filter(([f]) => Number.isNaN(z[f])).map(f => f[1]); if (schlecht.length) return { fehler: 'Keine Zahl: ' + schlecht.join(', ') + '.' }; if (F.every(([f]) => z[f] == null)) return { leer: 1 };
    const neg = F.slice(0, 5).filter(([f]) => z[f] < 0).map(f => f[1]); if (neg.length) return { fehler: 'Darf nicht unter 0 liegen: ' + neg.join(', ') + '.' };
    const h = ['naechte', 'preisNacht', 'fahrten', 'jeFahrt'], da = h.filter(f => z[f] != null).length; if (da && da < 4) return { fehler: 'Für Hotel statt Fahrten braucht es alle vier Angaben: Nächte, Preis je Nacht, Fahrten und Kosten je Fahrt.' };
    if (da) { const d = r2(z.naechte * z.preisNacht - z.fahrten * z.jeFahrt); k += d; s.push(`Hotel statt Fahrten: ${z.naechte.toLocaleString('de-DE')} × ${eu(z.preisNacht)} − ${z.fahrten.toLocaleString('de-DE')} × ${eu(z.jeFahrt)} = ${eu(d)} Kosten`); } if (z.rechnung != null) { w += z.rechnung; s.push('Fehlende Rechnung: + ' + eu(z.rechnung) + ' Erlös'); } if (z.kosten != null) { k += z.kosten; s.push('Kosten: ' + eu(z.kosten)); } if (z.erloes != null) { w += z.erloes; s.push('Erlös: ' + eu(z.erloes)); }
    return { wirkung: r2(w - k), kosten: r2(k), erloes: r2(w), schritte: s };
  }
  function erg(v) {
    const r = rechne(st.get(v.t) || {}); if (r.leer) return '<p class="kleinp">Trage eine Annahme ein. Es wird nur gerechnet, nichts gespeichert.</p>'; if (r.fehler) return `<p class="ge">${r.fehler}</p>`; const eu = KOSTEN.zahlE, b = v.budget != null ? v.budget : v.summe, nach = v.kosten == null ? null : r2(v.kosten + r.kosten);
    return `<p data-wirkung="${r.wirkung}"><b class="${r.wirkung < 0 ? 'ro' : 'gr'}">Wirkung auf das Ergebnis: ${r.wirkung > 0 ? '+ ' : ''}${eu(r.wirkung)}</b></p>${r.schritte.map(t => `<p class="kleinp">${t}</p>`).join('')}<p class="kleinp">${nach == null ? 'Die bisherigen Kosten sind nicht bekannt.' : `Gebuchte Kosten: ${eu(v.kosten)}, damit ${eu(nach)}${b == null ? '' : nach > b ? `, das sind ${eu(r2(nach - b))} mehr als das Budget` : `, vom Budget bleiben ${eu(r2(b - nach))}`}.`} Das ganze Ergebnis bleibt offen, solange Löhne und Rechnungen fehlen. Gerechnet ist nur die Änderung.</p>`;
  }
  const block = v => { if (!v || !KOSTEN.darf() || !RECHTP.sim()) return ''; const e = st.get(v.t) || {}; return `<div class="gwb" data-gw="${rein(v.t)}"><h4>Was wäre, wenn?</h4><div class="gwf">${F.map(([k, t]) => `<label class="wwf"><span>${t}</span><input type="text" inputmode="decimal" autocomplete="off" data-gwf="${k}" value="${rein(e[k] || '')}"></label>`).join('')}</div><div role="status" class="gwe">${erg(v)}</div></div>`; };
  document.addEventListener('input', e => { const f = e.target && e.target.dataset && e.target.dataset.gwf; if (!f) return; const b = e.target.closest('[data-gw]'), v = (ZUSATZ.kern.vertrag || []).find(x => x.t === b.dataset.gw); if (!v) return; st.set(v.t, { ...(st.get(v.t) || {}), [f]: e.target.value }); b.querySelector('.gwe').innerHTML = erg(v); });
  return { block, rechne, zahlD, st };
})();
