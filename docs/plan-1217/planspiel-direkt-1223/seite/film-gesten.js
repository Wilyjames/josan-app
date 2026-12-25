/* ---------- Zeitfilm, die Gesten (JUMEAU-1, 25.12.2026 ; „Rien d'inventé“, ZEITFILM-1225.md) ----------
   Jede Geste ist ein echter Eintrag im Verlauf der App (FAKT): Sie spielt zu ihrer Uhrzeit, von dort, wo sie gemacht wurde, dorthin, wo sie etwas ändert.
   Kein Eintrag, keine Geste. Der Weg dauert auf dem Schirm immer gleich lang: Er zeigt, was wohin ging, nicht wie lange es dauerte.
   Was gerade erst angekommen ist, spielt sofort bei der Ankunft (frisch) und bleibt danach an seiner Uhrzeit im Film. */
const FILMG = (() => {
  const leer = { bauen() {}, zeigen() {}, neuLegen() {}, live: () => [], neu() {}, letzte: () => null, satz: () => '', striche: () => '', karte() {}, liste: () => [], da: () => new Map(), dazu() {} }; if (!FILM.an) return leer;
  const WANN = i => (RE.t0 + EVT[i][0] * 1000) / 60000, SEK = 5, VIEL = 5, EBENE = () => $('filmb'), DA = new Map(); let LIVE = [], L = [], T = [], frisch = [], tempo = 0;
  const dauer = () => SEK * FILM.tempo / 60, haus = k => (O[k] ? O[k].name : ''), quelle = q => ({ art: 'Verlauf der App', id: q.i, zeit: q.tag + ' ' + q.z });
  /** Ein Eintrag → eine Geste. Gleiches zur selben Minute am selben Ort ist EINE Geste mit Zahl ; ihre Einträge stehen darin. */
  function lesen() {
    const m = new Map(); if (NE) FAKT.forEach((q, i) => { const t = WANN(i); if (!Number.isFinite(t)) return; const nach = q.b >= 0 && O['bs.' + q.b] ? 'bs.' + q.b : HORT(q.nach), von = HORT(q.von), k = [Math.floor(t), q.a, von, nach].join('|'), g = m.get(k); if (g) { g.l.push(q); return; } m.set(k, { k, t, z: q.z, von, nach, fig: q.fig, c: C[q.c] || C.blau, l: [q], quelle: quelle(q) }); });
    /* Was live kam und jetzt auch in der Lesung steht, ist EINE Sache */
    LIVE = LIVE.filter(x => ![...m.values()].some(g => g.l[0].a === x.l[0].a && Math.abs(g.t - x.t) < .05)); L = [...m.values(), ...LIVE].sort((a, b) => a.t - b.t); T = L.map(g => g.t); if (T.length) FILM.abAuch(T[0] - 5);
  }
  const bis = t => { let a = 0, b = T.length; while (a < b) { const m = (a + b) >> 1; if (T[m] <= t) a = m + 1; else b = m; } return a; };
  const satz = g => { if (g.text) { const w = new Set(g.l.map(x => x.m).filter(x => x >= 0)).size; return g.l.length === 1 ? g.text : `${g.roh.was}${g.roh.bau ? ' · ' + g.roh.bau : ''} · ${w > 1 ? w + ' Personen' : g.l.length + ' Mal'}`; } const q = g.l[0], n = g.l.length, w = new Set(g.l.map(x => x.m).filter(x => x >= 0)).size, s = VERLAUFK.eintrag(q) || q.l; if (n === 1) return s; return `${s} · ${w > 1 ? w + ' Personen' : n + ' Mal'}`; };
  /** Der letzte Eintrag bis zur Minute t, vom selben Tag */
  const letzte = t => { const i = bis(t); const g = i && L[i - 1]; return g && t - g.t < 1440 && KERN.tagVon(Math.floor(g.t)) === KERN.tagVon(Math.floor(t)) ? g : null; };
  const laufend = t => { const D = dauer(), aus = []; for (let i = bis(t) - 1; i >= 0 && t - T[i] < D; i--) if (aus.length < VIEL) aus.push([L[i], T[i]]); for (const [g, s] of frisch) if (t >= s && t - s < D && !aus.some(q => q[0] === g)) aus.push([g, s]); return aus; };
  /* ---- Live: Die App schickt jede neue Zeile des Verlaufs (host/filmStrom.js). Sie kommt mit Namen, nie mit Nummern: Die Seite sucht den Platz selbst ---- */
  const klein = x => String(x || '').replace(/\s+/g, ' ').trim().toLowerCase(), bald = x => { const k = KERN.berlinTeile(Math.floor(x)); return k.uhr; };
  function live(x) {
    const b = x.bau ? BS.findIndex(q => klein(q.n) === klein(x.bau)) : -1, m = x.person ? MA.findIndex(q => klein(q.n) === klein(x.person)) : -1, t = x.am / 60000, nach = b >= 0 && O['bs.' + b] ? 'bs.' + b : HORT(x.nach), von = HORT(x.von || x.nach), d = new Date(x.am), text = [x.was, x.person, x.bau].filter(Boolean).join(' · ');
    return { k: 'live|' + x.id, t, z: bald(t), von, nach, fig: ARTF(x.a), c: C[ARTC(x.a, text)] || C.blau, text, live: 1, roh: x, m, quelle: { art: 'Verlauf der App', id: x.id, zeit: x.am }, l: [{ a: x.a, m, b, l: text + (x.vorher && x.nachher && x.vorher !== x.nachher ? `: ${x.vorher} → ${x.nachher}` : ''), wer: [x.wer, x.rolle && x.rolle !== x.wer ? x.rolle : ''].filter(Boolean).join(', '), tag: TAGE[(new Date((Math.floor(t) - 0) * 6e4)).getDay()], z: bald(t), folge: x.grund || '' }] };
  }
  function dazu(l, still) {
    const da = new Set(LIVE.map(g => g.k)), neuL = (Array.isArray(l) ? l : []).filter(x => x && x.id && Number.isFinite(x.am)).map(live).reduce((r, g) => { const v = r.find(q => q.l[0].a === g.l[0].a && q.von === g.von && q.nach === g.nach && Math.abs(q.t - g.t) < .1); if (v) { v.l.push(g.l[0]); v.alle.push(g.roh); } else r.push({ ...g, alle: [g.roh] }); return r; }, []).filter(g => !da.has(g.k) && !L.some(q => !q.live && q.l[0].a === g.l[0].a && Math.abs(q.t - g.t) < .05)); if (!neuL.length) return 0; LIVE = [...LIVE, ...neuL].slice(-400); L = [...L, ...neuL].sort((a, b) => a.t - b.t); T = L.map(g => g.t);
    for (const g of neuL) if (g.m >= 0) FILMGR.melde(g.m, g.l[0].a, g.t);
    if (!still && FILM.folgt) { const t = FILM.t(); frisch = [...frisch.filter(q => t - q[1] < 1), ...neuL.slice(-VIEL).map((g, i) => [g, t + i * .012])]; hinSehen(neuL.find(g => /^bs\./.test(g.nach)) || neuL[neuL.length - 1]); } FILMZ.zeigen(FILM.t(), 1); return neuL.length;
  }
  /* Die Karte gleitet kurz dorthin, wo gerade etwas geschah ; nie, wenn jemand sie selbst bewegt hat, ein Haus oder eine Karte offen ist */
  let zurueck = 0; const flug = () => { if (S.ruhig) return lage(); $('welt').classList.add('flug'); $('schilder').classList.add('weg'); lage(); clearTimeout(flug.t); flug.t = setTimeout(() => { $('welt').classList.remove('flug'); $('schilder').classList.remove('weg'); lage(); }, 600); };
  function hinSehen(g) { const o = O[g.nach]; if (!o || S.haus || S.modus !== 0 || S.tour || S.bezug || KAM.an || $('filmk') || $('fenster').open || (!zurueck && (S.zoom !== 1 || S.px || S.py))) return; const eigen = [S.zoom, S.px, S.py].join(); if (zurueck && eigen !== hinSehen.da) { clearTimeout(zurueck); zurueck = 0; return; } if (zurueck && Date.now() - hinSehen.am < 5000) return; hinSehen.am = Date.now(); clearTimeout(zurueck); S.zoom = 1.45; S.scale = lageMass().k * S.zoom; [S.px, S.py] = kamPunkt([o.x, o.y]); flug(); hinSehen.da = [S.zoom, S.px, S.py].join(); zurueck = setTimeout(() => { zurueck = 0; if ([S.zoom, S.px, S.py].join() !== hinSehen.da || S.haus) return; S.zoom = 1; S.px = S.py = 0; flug(); }, 7000); }
  addEventListener('message', e => { if (e.source === parent && e.origin === location.origin && e.data && e.data.von === 'josan-film') dazu(e.data.gesten); });
  /* ---- Auf der Karte: das Zeichen fährt den Weg, am Ziel sagt ein Schild, was es ist ---- */
  function hin(g, s) {
    const A = FILMSZ.ort(g.von), B = FILMSZ.ort(g.nach); if (!B || !FILMSZ.blatt()) return null; const D = dauer() * 60000, el = document.createElement('div'); el.className = 'ff ff-geste'; el.innerHTML = `<div class="ff2"><svg viewBox="-50 -64 100 90" width="100" height="90">${Figur(g.fig, g.c)}</svg></div>`; FILMSZ.blatt().append(el);
    const r = A && A !== B ? FILMSZ.strecke({ von: g.von, nach: g.nach }, 'geste') : null, P = r ? Array.from({ length: 25 }, (_, i) => [i / 24, ...Wege.bei(r, FILMSZ.fahrt(i / 24))]) : [[0, B.x, B.y], [1, B.x, B.y]], K = P.map(([q, x, y]) => ({ offset: q * .6, transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`, opacity: 1 })); K.push({ ...K[K.length - 1], offset: .9 }, { ...K[K.length - 1], offset: 1, opacity: 0 });
    const f = { el, w: s, anim: el.animate(K, { duration: D, fill: 'both' }) }, sch = document.createElement('div'); sch.className = 'fg-schild'; sch.style.setProperty('--t', g.c); sch.innerHTML = `<p><b></b><span></span></p>`; sch.querySelector('b').textContent = g.z; sch.querySelector('span').textContent = satz(g); EBENE().append(sch); sch.dataset.o = g.nach; legen(sch);
    const h = { el: sch, w: s, anim: sch.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: r ? .5 : 0 }, { opacity: 1, offset: r ? .58 : .08 }, { opacity: 1, offset: .92 }, { opacity: 0, offset: 1 }], { duration: D, fill: 'both' }) }; h.rect = sch.rect; FILMSZ.haengen(f); FILMSZ.haengen(h); return { f, h, s };
  }
  /* Der Platz eines Schilds: neben dem Ort, auf keinem Namen, keiner Gruppe und keinem anderen Schild */
  function legen(sch, alle) { const B = FILMSZ.ort(sch.dataset.o), p = sch.firstChild, w = p.offsetWidth, h = p.offsetHeight, R = $('szene'); if (!B) return; const x0 = B.x * S.scale + S.ox, y0 = B.y * S.scale + S.oy - 46, [x, y] = FILMGR.frei(x0, y0, w, h, 260, alle || [...DA.values()].map(d => d.h.rect).filter(Boolean)) || [Math.max(6, Math.min(R.clientWidth - w - 6, x0 - w / 2)), Math.max(6, y0 - h)]; sch.style.left = ((x - S.ox) / S.scale).toFixed(1) + 'px'; sch.style.top = ((y - S.oy) / S.scale).toFixed(1) + 'px'; return (sch.rect = [x, y, x + w, y + h]); }
  const neuLegen = () => { const l = []; DA.forEach(d => { const r = legen(d.h.el, l); if (r) l.push(d.h.rect = r); }); };
  const weg = x => { for (const q of [x.f, x.h]) { q.anim.cancel(); q.el.remove(); } };
  function zeigen(t) { if (S.modus !== 0) { if (DA.size) neu(t); return; } const l = laufend(t), da = new Set(l.map(q => q[0].k)); DA.forEach((x, k) => { if (!da.has(k)) { weg(x); DA.delete(k); } }); for (const [g, s] of l) if (!DA.has(g.k)) { const x = hin(g, s); if (x) DA.set(g.k, x); } }
  /* Uhr gestellt oder andere Gangart: neu aufhängen */
  function neu(t) { if (tempo !== FILM.tempo || S.modus !== 0) { DA.forEach(weg); DA.clear(); tempo = FILM.tempo; if (S.modus !== 0) return; } DA.forEach(x => { FILMSZ.haengen(x.f); FILMSZ.haengen(x.h); }); zeigen(t); }
  /** Die Striche auf dem Regler: wann an diesem Tag etwas geschah (Viertelstunden, höher = mehr) */
  const striche = m0 => { const n = new Array(96).fill(0); for (let i = bis(m0 - .001); i < T.length && T[i] < m0 + 1440; i++) n[Math.floor((T[i] - m0) / 15)] += L[i].l.length; return n.map((x, i) => (x ? `M${i * 15 + 7} 10V${10 - Math.min(10, 3 + Math.log2(x) * 2)}` : '')).join(''); };
  /* ---- Die Karte zu einer Sache: was, wer, wann, woher ; und der Weg in die App ---- */
  let offen = null; const zeile = (n, w) => (w ? `<div><dt>${n}</dt><dd>${esc(w)}</dd></div>` : ''), esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function karte(x) {
    let k = $('filmk'); if (!x) { if (k) k.remove(); offen = null; return; } if (!k) { k = document.createElement('div'); k.id = 'filmk'; k.setAttribute('role', 'dialog'); $('szene').append(k); k.addEventListener('pointerdown', e => e.stopPropagation()); }
    offen = x; const zu = `<button type="button" class="fk-zu" data-do="filmKarteZu" aria-label="Schließen">${ico('close')}</button>`;
    if (x.l) { const q = x.l[0], alle = [...new Set(x.l.map(y => y.l))]; k.innerHTML = `${zu}<h3>${esc(satz(x))}</h3>${alle.slice(0, 6).map(y => `<p>${esc(y)}</p>`).join('')}${alle.length > 6 ? `<p>und ${alle.length - 6} weitere</p>` : ''}<dl>${zeile('Wann', `${q.tag} ${q.z} Uhr`)}${zeile('Wer', q.wer)}${zeile('Weg', haus(x.von) && haus(x.nach) && x.von !== x.nach ? `${haus(x.von)} → ${haus(x.nach)}` : haus(x.nach))}${zeile('Folge', q.folge)}${zeile('Quelle', x.quelle.art)}</dl><button type="button" class="fk-auf" data-ort="${x.nach}">Öffnen</button>`; return; }
    k.innerHTML = `${zu}<h3>${esc(x.titel)}</h3>${(x.saetze || []).slice(0, 14).map(y => `<p>${esc(y)}</p>`).join('')}${(x.saetze || []).length > 14 ? `<p>und ${x.saetze.length - 14} weitere</p>` : ''}<dl>${zeile('Wann', x.wann)}${zeile('Quelle', x.quelle)}</dl>${x.ort ? `<button type="button" class="fk-auf" data-ort="${x.ort}">Öffnen</button>` : ''}`;
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.fk-auf')) setTimeout(() => karte(null), 0); });
  const QUELLE = { plan: 'Wochenplan der App', gemessen: 'gemeldete Arbeitszeit', fehlt: 'Die Angabe fehlt in der App' }, uhr = m => KERN.berlinTeile(Math.floor(m)).uhr;
  { const alt = tippe; tippe = (cx, cy, dick) => { const u = S.modus === 0 ? unter(cx, cy, dick) : null; if (u && u.o.figur) { const p = u.o.figur, s = u.o.film; return karte({ titel: p.name || (O[p.id] || {}).name || 'Unterwegs', saetze: [s.text].filter(Boolean), wann: `${uhr(s.de)} bis ${uhr(s.bis)} Uhr`, quelle: QUELLE[s.quelle] || s.quelle, ort: O[p.id] ? p.id : (s.ort || (s.weg || {}).nach) }); } karte(null); return alt(cx, cy, dick); }; }
  return { wann: WANN, bauen() { lesen(); DA.forEach(weg); DA.clear(); }, zeigen, neu, letzte, satz, striche, karte, liste: () => L, eintraege: () => (NE ? NE : 0), da: () => DA, dazu, neuLegen, live: () => LIVE.flatMap(g => g.alle || [g.roh]), quelleWort: q => QUELLE[q] || q, uhr };
})();
window.FILMG = FILMG;
