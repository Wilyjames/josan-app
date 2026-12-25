/* ---------- Zeitfilm, die Gruppen (JUMEAU-1, 25.12.2026) ----------
   Wer oder was an einem Ort ist, steht dort als EIN Zeichen mit Zahl. Nur was sich bewegt, ist einzeln zu sehen (film-szene.js).
   Vollfarbig = gemeldet ; heller und gestrichelt = laut Plan ; gelb = der Beginn ist vorbei, und niemand hat sich gemeldet.
   Kein Zeichen liegt auf einem Namen der Stadt oder auf einem anderen Zeichen: Jedes sucht sich den nächsten freien Platz. */
const FILMGR = (() => {
  if (!FILM.an) return { bauen() {}, zeigen() {}, liste: () => [], frei: () => null, zahlen: () => [0, 0] };
  const G = new Map(), MELD = /checkin_gebucht|checkout_gebucht|praesenz_|ist_gemeldet/; let ebene = null, melder = new Map(), jetzt = 0, neuT = 0, war = '';
  const ICO = { person: 'mensch', fahrzeug: 'wagen', bett: 'bett', ln: 'blatt', nachricht: 'brief', aufgabe: 'mappe', auftrag: 'blatt', material: 'paket' }, FARBE = { person: C.mint, fahrzeug: C.blau, bett: C.lila || '#c7a6ff', ln: C.mint, nachricht: C.blau, aufgabe: C.gelb, auftrag: C.mint, material: C.gelb };
  const WORT = { person: ['Person', 'Personen'], fahrzeug: ['Fahrzeug', 'Fahrzeuge'], bett: ['Bett belegt', 'Betten belegt'], ln: ['Nachweis liegt hier', 'Nachweise liegen hier'], nachricht: ['Nachricht ungelesen', 'Nachrichten ungelesen'], aufgabe: ['Aufgabe offen', 'Aufgaben offen'], auftrag: ['Auftrag des Zwillings läuft', 'Aufträge des Zwillings laufen'], material: ['Artikel hier', 'Artikel hier'] };
  /* Was zählt an einem Ort? Zu Hause und frei ist niemand im Einsatz ; ein freies Bett ist kein belegtes. */
  const ZAEHLT = { person: s => /^bs\./.test(s.ort) && /^(arbeitet|pause|steht)$/.test(s.zustand), fahrzeug: s => !/^ma\./.test(s.ort) && s.zustand !== 'unbekannt', bett: s => /^(schlaeft|steht)$/.test(s.zustand), ln: s => s.zustand === 'eingereicht' || s.zustand === 'abgelehnt', nachricht: s => s.zustand === 'ungelesen', aufgabe: s => /^(offen|laeuft|wartet)$/.test(s.zustand), auftrag: s => /^(offen|laeuft|wartet|fehler)$/.test(s.zustand), material: s => s.zustand === 'steht' && /^bs\./.test(s.ort) };
  const ortVon = s => (/^fz\./.test(s.ort) ? 'prof.fuhrpark' : s.ort);
  /** gemeldet | plan (kommt noch, oder der Verlauf ist hier nicht zu lesen) | offen (hat begonnen, keine Meldung) */
  function stand(p, s) { if (p.art !== 'person') return s.quelle === 'gemessen' ? 'gemeldet' : 'da'; if (s.quelle === 'gemessen') return 'gemeldet'; const l = melder.get(p.id) || []; if (l.some(t => t >= s.de - 180 && t <= s.bis + 1440)) return 'gemeldet'; return s.de > jetzt || !NE ? 'plan' : 'offen'; }
  function zaehlen(t) { const m = new Map(); for (const p of FILM.alle) { const z = ZAEHLT[p.art]; if (!z) continue; const s = FILM.stueck(p, t); if (!s || !s.ort || !z(s)) continue; const o = ortVon(s), k = o + '|' + p.art, g = m.get(k) || { o, art: p.art, l: [], gemeldet: 0, plan: 0, offen: 0, da: 0 }; g.l.push([p, s]); g[stand(p, s)]++; m.set(k, g); } return m; }
  function wort(g) { const n = g.l.length; if (g.art !== 'person') return WORT[g.art][n === 1 ? 0 : 1]; return g.offen ? (g.gemeldet ? `${g.offen} noch nicht gemeldet` : 'noch nicht gemeldet') : g.plan ? 'laut Plan' : 'gemeldet'; }
  function zeigen(t) {
    if (!ebene) return; const da = S.modus === 0 && !S.live && !S.tour && !S.bezug; ebene.hidden = !da; if (!da) return; const m = zaehlen(t); let frisch = false;
    m.forEach((g, k) => { let e = G.get(k); if (!e) { const el = document.createElement('button'); el.type = 'button'; el.className = 'fgr'; el.dataset.gr = k; el.innerHTML = `<svg viewBox="-26 -56 52 66" aria-hidden="true">${Figur(ICO[g.art], FARBE[g.art])}</svg><b></b><span><i></i><small></small></span>`; ebene.append(el); G.set(k, e = { el, k: '', o: g.o, art: g.art }); frisch = true; }
      e.g = g; const st = g.offen ? 'offen' : g.plan ? 'plan' : 'da', name = g.art === 'person' ? (O[g.o] || {}).name || '' : '', w = wort(g), s = [g.l.length, st, name, w].join('|'); if (s === e.k) return; const mehr = e.n != null && g.l.length !== e.n; if (e.art === 'person' && !e.k) frisch = true; e.k = s; e.n = g.l.length; e.el.dataset.st = st; e.el.querySelector('b').textContent = g.l.length; e.el.querySelector('i').textContent = name; e.el.querySelector('small').textContent = w; e.el.setAttribute('aria-label', `${(O[g.o] || {}).name || ''}: ${g.l.length} ${WORT[g.art][g.l.length === 1 ? 0 : 1]}, ${w}`); if (mehr && !S.ruhig) e.el.querySelector('b').animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 350 }); });
    G.forEach((e, k) => { const an = m.has(k); if (e.an !== an) { e.an = an; e.el.classList.toggle('aus', !an); frisch = true; } }); if (frisch) platzBald();
  }
  /* ---- Der freie Platz ---- */
  const platzBald = () => { if (!neuT) neuT = requestAnimationFrame(() => { neuT = 0; platz(); }); };
  let belegt = [], rand = [0, 0];
  /** Der nächste Platz neben einem Punkt des Schirms, auf dem nichts steht (weit = wie weit weg höchstens) */
  function frei(x0, y0, w, h, weit, auch = []) { const voll = [...belegt, ...auch]; for (let d = 0; d <= weit; d += 9) for (let a = 0; a < (d ? 16 : 1); a++) { const x = x0 + Math.cos(a / 16 * 6.2832 + 1.57) * d * 1.25 - w / 2, y = y0 + Math.sin(a / 16 * 6.2832 + 1.57) * d - (d ? h / 2 : 0); if (x < 4 || y < 4 || x + w > rand[0] - 4 || y + h > rand[1] - 4) continue; if (!voll.some(q => x < q[2] + 3 && x + w > q[0] - 3 && y < q[3] + 3 && y + h > q[1] - 3)) return [x, y]; } return null; }
  function platz() {
    if (!ebene || ebene.hidden) return; const R = $('szene').getBoundingClientRect(), zu = r => [r.left - R.left, r.top - R.top, r.right - R.left, r.bottom - R.top]; rand = [R.width, R.height]; belegt = [...$('schilder').querySelectorAll('button,.wl')].map(e => e.getBoundingClientRect()).filter(r => r.width > 0).map(zu); for (const id of ['zeit', 'werkzeug', 'motoren', 'seite', 'rgEin', 'meldung']) { const e = $(id), r = e && e.getBoundingClientRect(); if (r && r.width) belegt.push(zu(r)); }
    const l = [...G.values()].filter(e => e.an).sort((a, b) => (a.art === 'person' ? 0 : 1) - (b.art === 'person' ? 0 : 1) || (b.n || 0) - (a.n || 0) || (a.o < b.o ? -1 : 1)); l.forEach(e => e.el.classList.remove('knapp')); const breit = l.map(e => [e.el.offsetWidth, e.el.offsetHeight]); l.forEach(e => e.el.classList.add('knapp')); const schmal = l.map(e => [e.el.offsetWidth, e.el.offsetHeight]);
    /* zuerst bekommt JEDE Gruppe ihren Platz, klein ; mit Namen steht sie da, wo in der Nähe genug Platz ist. Keine verschwindet. */
    l.forEach((e, i) => { const o = FILMSZ.ort(e.o); if (!o) { e.el.classList.add('aus'); return; } const x0 = o.x * S.scale + S.ox, y0 = o.y * S.scale + S.oy + 6; let [w, h] = breit[i], p = frei(x0, y0, w, h, 120); if (p) e.el.classList.remove('knapp'); else { [w, h] = schmal[i]; p = frei(x0, y0, w, h, 420); } e.el.classList.toggle('eng', !p); if (!p) return; belegt.push([p[0], p[1], p[0] + w, p[1] + h]); e.el.style.left = ((p[0] - S.ox) / S.scale).toFixed(1) + 'px'; e.el.style.top = ((p[1] - S.oy) / S.scale).toFixed(1) + 'px'; });
    FILMG.neuLegen();
  }
  /** Für den Satz am Regler: wie viele eingeteilt sind und wie viele sich gemeldet haben */
  const zahlen = t => { let n = 0, g = 0; zaehlen(t).forEach(x => { if (x.art === 'person') { n += x.l.length; g += x.gemeldet; } }); return [n, g]; };
  { const alt = lage; lage = (...a) => { const r = alt(...a), k = S.scale.toFixed(3) + '|' + S.zoom; if (ebene) ebene.style.setProperty('--fk', (1 / S.scale).toFixed(4)); if (k !== war || !$('welt').classList.contains('flug')) { war = k; platzBald(); } return r; }; }
  function karte(k) { const e = G.get(k); if (!e || !e.g) return; const g = e.g, o = O[g.o] || {}, art = { gemeldet: 'gemeldet', plan: 'laut Plan', offen: 'noch nicht gemeldet', da: '' };
    FILMG.karte({ titel: `${o.name || ''}: ${g.l.length} ${WORT[g.art][g.l.length === 1 ? 0 : 1]}`, saetze: g.l.map(([p, s]) => [p.name, `${FILMG.uhr(s.de)} bis ${FILMG.uhr(s.bis)}`, art[stand(p, s)]].filter(Boolean).join(' · ')), quelle: [...new Set(g.l.map(([, s]) => FILMG.quelleWort(s.quelle)))].join(', ') + (g.gemeldet ? ' und Meldungen im Verlauf' : ''), ort: g.o }); }
  function bauen() {
    if (!ebene) { ebene = document.createElement('div'); ebene.id = 'filmb'; $('schilder').after(ebene); const q = $('welt2'), mit = () => { ebene.style.transform = q.style.transform; ebene.classList.toggle('flug', q.classList.contains('flug') || $('welt').classList.contains('flug')); }; new MutationObserver(mit).observe(q, { attributes: true, attributeFilter: ['style', 'class'] }); mit(); ebene.style.setProperty('--fk', (1 / S.scale).toFixed(4)); ebene.addEventListener('click', e => { const b = e.target.closest('.fgr'); if (b) { e.stopPropagation(); karte(b.dataset.gr); } }); }
    G.forEach(e => e.el.remove()); G.clear(); jetzt = FILM.jetzt(); melder = new Map(); if (NE) FAKT.forEach((q, i) => { if (q.m >= 0 && MELD.test(q.a)) { const k = 'ma.' + q.m; if (!melder.has(k)) melder.set(k, []); melder.get(k).push(FILMG.wann(i)); } });
  }
  const melde = (m, a, t) => { if (!MELD.test(a)) return; const k = 'ma.' + m; melder.set(k, [...(melder.get(k) || []), t]); };
  return { bauen, zeigen, melde, liste: () => [...G].filter(([, e]) => e.an).map(([k, e]) => ({ k, n: e.n, quelle: e.g.l.map(([, s]) => s.quelle), el: e.el })), platz, frei, zahlen };
})();
window.FILMGR = FILMGR;
