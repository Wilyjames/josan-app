/* ---------- LEBEN im Zeitfilm (MAQUETTE, 25.12.2026 ; Schalter zwilling:zeitfilm_1225) ----------
   Uhr und Pisten kommen aus film-uhr.js und film-szene.js. Gezeichnet wird in einem EIGENEN Rechner (Worker) auf eine eigene Fläche: Er bekommt einmal die Pisten, danach nur den Anker der Uhr und die Kamera.
   Darum läuft das Bild weiter, auch wenn die Seite rechnet. Kann ein Browser das nicht, bleiben die Figuren aus film-szene.js stehen, wie sie waren. */
const LEBENFILM = (() => {
  if (!FILM.an || !FILMSZ.an || typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function' || !HTMLCanvasElement.prototype.transferControlToOffscreen) return { an: false };
  /* Dieser Teil läuft im eigenen Rechner. Er sieht nichts von der Seite. */
  function werker(L) {
    let R = null, U = { t0: 0, p0: 0, j0: 0, pj: 0, tempo: 1, lauf: false }, ur = 0, F = [], dichte = 1, vor = 0, mittel = 16, n = 0, stat = { bilder: 0, lang: 0, rechnen: 0, seit: 0 }, letzt = 0, alt = null; const ab = new Map();
    const uhr = () => performance.timeOrigin + performance.now() - ur, jetzt = () => U.j0 + (uhr() - U.pj) / 60000, zeit = () => { let t = U.lauf ? U.t0 + (uhr() - U.p0) / 60000 * U.tempo : U.t0; return R ? Math.max(R.von, Math.min(R.bis, t)) : t; };
    const eine = (f, t) => { const B = f.b, W = Math.round(B.w * dichte), H = Math.round(B.h * dichte); if (f.o.width !== W || f.o.height !== H) { f.o.width = W; f.o.height = H; } return R.malen(f.c, { x: B.x * dichte, y: B.y * dichte, k: B.k * dichte, dichte }, t, { br: W, ho: H, sek: Math.max(1, U.tempo), jetzt: jetzt(), ruhig: U.ruhig, ab }); };
    const takt = () => {
      requestAnimationFrame(takt); const p = performance.now(), d = vor ? p - vor : 0; vor = p; if (!R || U.zu) { vor = 0; return; }
      /* Wird das Gerät langsam, wird feiner Strich geopfert, nicht die Bewegung */
      if (d) { stat.lang = Math.max(stat.lang, d); mittel = mittel * .93 + Math.min(d, 120) * .07; if (++n > 40 && mittel > 18.6 && dichte > 1) { dichte = Math.max(1, dichte - (mittel > 24 ? 1 : .5)); mittel = 16; n = 0; } }
      const t = zeit(); let r = null; for (const f of F) if (f.b && f.an) { r = eine(f, t); if (f.b.warten && !--f.b.warten) postMessage({ a: 'da', f: F.indexOf(f), n: f.b.n }); }
      if (r) { stat.bilder++; stat.rechnen = stat.rechnen * .95 + (performance.now() - p) * .05; if (p - letzt > 90) { letzt = p; postMessage({ a: 'liste', t, l: r.l.map(z => ({ id: z.id, art: z.art, x: z.x, y: z.y, sz: z.sz, deck: z.deck, plan: z.plan, zustand: z.zustand, quelle: z.quelle })), g: r.g.map(z => ({ geste: z.geste, x: z.x, y: z.y, plan: z.plan, zahl: z.zahl, quelle: z.quelle, id: z.id, reihe: z.reihe, text: z.text, wort: z.wort ? L.GESTEN[z.geste].length + (z.zahl > 1 ? 4 : 0) : 0 })) }); } }
    };
    self.onmessage = e => { const m = e.data; if (m.a === 'start') { m.port.onmessage = e => L.geliefert(e.data); L.bestellen = a => m.port.postMessage(a); ur = m.ur; dichte = m.dichte; F = m.o.map(o => ({ o, c: o.getContext('2d'), b: null, an: false })); L.stadt(m.stadt); L.warm(F[0].c); L.schriften(F[0].c); if (m.schrift && self.FontFace) { const s = new FontFace('Inter', `url(${m.schrift})`, { weight: '100 900' }); s.load().then(x => { self.fonts.add(x); L.schriften(F[0].c); }, () => 0); } requestAnimationFrame(takt); }
      else if (m.a === 'daten') { R = L.rechner(m.d); const j = jetzt(), neu = new Set(R.BUND.filter(g => !g.plan && g.zeit > j - 15 && g.zeit <= j).map(g => g.quelle.id + '|' + g.zeit)); if (alt && U.folgt) for (const k of neu) if (!alt.has(k)) ab.set(k, zeit()); /* eben erst angekommen: spielt jetzt ganz */ alt = neu; postMessage({ a: 'bereit', gesten: R.BUND.length }); }
      else if (m.a === 'uhr') U = m.u; else if (m.a === 'kamera') { const f = F[m.f]; f.b = m.b; f.an = true; if (R) { const t = zeit(); eine(f, t); } } else if (m.a === 'aus') F[m.f].an = false; else if (m.a === 'mass') { postMessage({ a: 'mass', s: { bilder: stat.bilder, lang: +stat.lang.toFixed(1), rechnen: +stat.rechnen.toFixed(2), dichte, sek: (performance.now() - stat.seit) / 1000 } }); stat = { bilder: 0, lang: 0, rechnen: stat.rechnen, seit: performance.now() }; } };
  }
  /* Der zweite Rechner: zeichnet einzelne Haltungen als fertiges Blatt vor. Er darf auf die Seite warten, der Film nicht */
  function zeichner(L) { self.onmessage = e => { const port = e.data.port; port.onmessage = e => { const { typ, k, m0 } = e.data, bild = L.vorlage(e.data).transferToImageBitmap(); port.postMessage({ typ, k, m0, bild }, [bild]); }; }; }
  let W = null, Z = null, el = null, FL = [], vorn = -1, wartet = null, nummer = 0, letzte = { l: [], g: [] }, massFrage = [], ruheSeit = 0, zuletzt = '', D = null, hell = -1; const RAND = .12;
  const kamera = () => { if ($('welt').classList.contains('flug')) { const m = new DOMMatrixReadOnly(getComputedStyle($('welt')).transform); return { x: m.e, y: m.f, k: m.a }; } return { x: S.ox, y: S.oy, k: S.scale }; };
  const daten = () => { const orte = {}; for (const [id, o] of Object.entries(O)) if (Number.isFinite(o.x)) orte[id] = [o.x, o.y]; return { pisten: FILM.alle, orte, verlauf: [...(FILMSZ.verlauf || []), ...(typeof FILMG === 'undefined' ? [] : FILMG.liste().filter(g => g.live).map(g => ({ id: String(g.roh.id), zeit: g.t, art: g.l[0].a, text: g.text, von: g.m >= 0 ? 'ma.' + g.m : g.von, nach: g.nach })))], gesten: EXTRA } /* die Gesten der App (kern.film.gesten) stehen schon im Verlauf : film-szene.js#lesenVerlauf */; };
  /** Eine Zeile der App ist eben angekommen: { id, art, zeit, ort | wer, quelle: { art, id, zeit }, text } ; ohne quelle bleibt sie weg. Sie spielt sofort und bleibt im Film. Ohne Liste: die Pisten neu lesen */
  const EXTRA = [], melden = l => { for (const g of [].concat(l || [])) if (!EXTRA.some(x => x.id === g.id && x.zeit === g.zeit)) EXTRA.push(g); if (W) { uhrHin(); W.postMessage({ a: 'daten', d: daten() }); } D = null; };
  const stadt = () => Object.fromEntries(Object.entries(O).map(([id, o]) => [id, { id, art: o.art, x: o.x, y: o.y, aa: o.aa, hh: o.hh }]));
  const uhrHin = () => { const [t0, p0] = FILM.anker; W.postMessage({ a: 'uhr', u: { t0, p0, j0: FILM.jetzt(), pj: performance.now(), tempo: FILM.tempo, lauf: FILM.lauf, folgt: FILM.folgt, ruhig: !!S.ruhig, zu: document.hidden } }); };
  /* Zwei Flächen: Die vordere haftet an der Karte und wandert mit ihr ; ist sie zu weit weg, zeichnet der Rechner die hintere am neuen Ort, dann wird getauscht. So schwimmt nichts. */
  function neu(K, w, h) { const f = vorn === 0 ? 1 : 0, rx = Math.round(w * RAND), ry = Math.round(h * RAND), b = { x: K.x + rx, y: K.y + ry, k: K.k, w: w + 2 * rx, h: h + 2 * ry, n: ++nummer, warten: vorn < 0 ? 1 : 2 }; wartet = { f, b, n: nummer }; W.postMessage({ a: 'kamera', f, b }); }
  function haften(K) { const f = FL[vorn]; if (!f) return; const s = K.k / f.b.k; f.e.style.transform = `translate(${K.x - s * f.b.x}px,${K.y - s * f.b.y}px) scale(${s})`; }
  /* Das Licht der Karte folgt der Stunde des Films: mittags hell bis in die Straßen, nachts dunkel, dazwischen warm. Eine Kurve je Farbe, nur neu gesetzt, wenn sich die Stufe ändert */
  let LF = null; function licht() {
    const Li = LEBEN.licht(FILM.t() * 60000), v = Math.round((1 - Li.nacht) * 48) / 48, w = Math.round(Li.warm * 8) / 8, k = v * 100 + w; if (k === hell) return; hell = k;
    if (!LF) { const d = document.createElement('div'); d.innerHTML = '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="stundenlicht" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="1"/><feComponentTransfer><feFuncR type="gamma"/><feFuncG type="gamma"/><feFuncB type="gamma"/></feComponentTransfer></filter></svg>'; document.body.append(d.firstChild); LF = document.getElementById('stundenlicht'); }
    const m = LEBEN.misch, e = m(1.04, .47, v), h = m(.94, 1.1, v), q = w * (.35 + .65 * v); LF.firstChild.setAttribute('values', m(.95, 1.3, v).toFixed(3)); [[.985 - .1 * q, 1 + .06 * q], [1, 1], [.985 + .2 * q, 1 - .04 * q]].forEach(([x, y], i) => { const n = LF.lastChild.children[i]; n.setAttribute('exponent', (e * x).toFixed(3)); n.setAttribute('amplitude', (h * y).toFixed(3)); });
  }
  let R = 0; const takt2 = n => {
    R = requestAnimationFrame(takt2); const s = $('szene'), w = s.clientWidth, h = s.clientHeight; if (!w || !h) return; const K = kamera(), k = [K.x, K.y, K.k, w, h].join(); if (k !== zuletzt) { zuletzt = k; ruheSeit = n; } haften(K); licht();
    if (wartet) return; const f = FL[vorn]; if (!f) { neu(K, w, h); return; } const q = K.k / f.b.k, dx = Math.abs(K.x - q * f.b.x + (f.b.w * q - w) / 2), dy = Math.abs(K.y - q * f.b.y + (f.b.h * q - h) / 2), anders = Math.abs(q - 1) > .0005 || dx > .5 || dy > .5 || f.w !== w || f.h !== h;
    if (anders && (Math.abs(q - 1) > .02 || dx > w * RAND * .45 || dy > h * RAND * .45 || n - ruheSeit > 140 || f.w !== w || f.h !== h)) neu(K, w, h);
  };
  /* Wo eine Geste spricht, treten Schilder darunter zurück, solange sie spielt. Gemessen wird nur, wenn sich die Gesten oder die Karte ändern */
  let weichK = '', weich = []; function weichen(g) {
    const K = kamera(), k = g.length ? g.map(z => z.id + z.geste + z.reihe).join() + [K.x, K.y, K.k].map(Math.round) + $('schilder').childElementCount : ''; if (k === weichK) return; weichK = k; weich.forEach(e => e.classList.remove('weicht')); weich = []; if (!k) return;
    const R = $('szene').getBoundingClientRect(), B = g.map(z => { const x = z.x * K.k + K.x + R.left + (z.reihe || 0) * 36, y = z.y * K.k + K.y + R.top - 39; return [x - 20, y - 20, x + (z.wort ? 32 + z.wort * 7.6 : 20), y + 20]; });
    weich = [...document.querySelectorAll('#schilder button, #filmb .fgr:not(.aus)')].filter(e => { const r = e.getBoundingClientRect(); return r.width && B.some(b => r.left < b[2] && r.right > b[0] && r.top < b[3] && r.bottom > b[1]); }); weich.forEach(e => e.classList.add('weicht'));
  }
  function von(e) { const m = e.data; if (m.a === 'liste') { letzte = m; weichen(m.g); } else if (m.a === 'mass') massFrage.splice(0).forEach(f => f(m.s)); else if (m.a === 'da' && wartet && m.n === wartet.n) { const a = FL[vorn], f = FL[wartet.f]; f.b = wartet.b; f.w = $('szene').clientWidth; f.h = $('szene').clientHeight; f.e.style.width = f.b.w + 'px'; f.e.style.height = f.b.h + 'px'; vorn = wartet.f; haften(kamera()); f.e.style.visibility = 'visible'; if (a) { a.e.style.visibility = 'hidden'; W.postMessage({ a: 'aus', f: wartet.f ? 0 : 1 }); } wartet = null; document.documentElement.classList.add('leben'); } }
  function weg() { if (W) W.terminate(); if (Z) Z.terminate(); W = Z = null; cancelAnimationFrame(R); R = 0; if (el) el.remove(); weichen([]); document.documentElement.classList.remove('leben'); }
  function los() {
    el = document.createElement('div'); el.id = 'leben'; el.setAttribute('aria-hidden', 'true'); FL = [0, 1].map(() => { const e = document.createElement('canvas'); el.append(e); return { e, b: null }; }); $('welt2').after(el);
    const q = "'use strict';const LEBEN={};" + LEBENBAU.map(f => `(${f})(LEBEN);`).join('\n'), rechner = f => new Worker(URL.createObjectURL(new Blob([q + `(${f})(LEBEN);`], { type: 'text/javascript' }))), K = new MessageChannel(); Z = rechner(zeichner); Z.postMessage({ port: K.port2 }, [K.port2]); W = rechner(werker); W.onmessage = von; W.onerror = e => { if (e && e.preventDefault) e.preventDefault(); console.warn('LEBEN: ' + (e && e.message)); weg(); };
    const o = FL.map(f => f.e.transferControlToOffscreen()); W.postMessage({ a: 'start', o, port: K.port1, ur: performance.timeOrigin, dichte: Math.min(2, window.devicePixelRatio || 1), stadt: stadt(), schrift: /^http/.test(location.origin) ? new URL('/fonts/josan-1.woff2', location.href).href : '' }, [...o, K.port1]); FILM.hoeren(() => W && uhrHin()); document.addEventListener('visibilitychange', () => W && uhrHin());
  }
  BEW.push(() => {
    if (!FILMSZ.F.size) return; const erst = !W && !el; try { if (erst) los(); } catch (e) { weg(); return; } if (!W) return; uhrHin(); W.postMessage({ a: 'daten', d: daten() }); D = null; if (!R) R = requestAnimationFrame(takt2);
    if (erst) { const alt = unter; unter = (cx, cy, dick) => { if (!W) return alt(cx, cy, dick); const K = kamera(), x = (cx - K.x) / K.k, y = (cy - K.y) / K.k, z = LEBEN.treffer(letzte.l.filter(q => q.deck > .1), x, y, (dick ? 10 : 3) / K.k); return z ? { o: { ...O[z.id], x: z.x, y: z.y, film: FILM.stueck(FILM.piste(z.id), FILM.t()) }, n: 1, x, y } : alt(cx, cy, dick); }; }
  });
  /* rechner(): dieselbe Rechnung auf der Seite, für Proben und für das Fenster, das Auskunft gibt */
  return { an: true, rechner: () => { if (!D) { LEBEN.stadt(stadt()); D = LEBEN.rechner(daten()); } return D; }, sicht: () => letzte, melden, mass: () => new Promise(f => { massFrage.push(f); W ? W.postMessage({ a: 'mass' }) : f(null); }), laeuft: () => !!W && document.documentElement.classList.contains('leben') };
})();
window.LEBENFILM = LEBENFILM; window.LEBEN = LEBEN;
