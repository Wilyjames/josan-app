/* ---------- Zeitfilm, die Szene (JUMEAU-1, 25.12.2026 ; ZEITFILM-1225.md ; Schalter zwilling:zeitfilm_1225) ----------
   Jede Figur steht EINMAL im Blatt und trägt EINE Bewegung über mehrere Tage: ihre Piste als Reihe von Orten (Web-Animation). Alle hängen an derselben Uhr des Browsers.
   Darum bewegt der Browser sie selbst, auch wenn die Seite gerade rechnet, ein Haus zeichnet oder eine neue Lesung aufbaut: Nichts unterbricht den Film.
   Der Regler setzt nur die Uhr. Gleiche Zeit → gleiches Bild, vorwärts und rückwärts.
   Fahrt ohne bekannte Dauer: keine erfundene Strecke. Die Figur blendet am einen Ort aus und am anderen ein. */
const FILMSZ = (() => {
  if (!FILM.an) return { an: false };
  const TAG = 1440, VOR = 1 * TAG, NACH = 2 * TAG, BLENDE = 3, F = new Map(), html = document.documentElement; let W0 = 0, W1 = 0, reihe = [], blatt = null;
  /* ---- Orte: Wer am selben Ort ist, steht nebeneinander, immer an derselben Stelle ---- */
  const FIG = () => FILM.alle.filter(p => KL[p.art]), KL = { person: 'person', fahrzeug: 'fahrzeug', ln: 'blatt', nachricht: 'blatt', aufgabe: 'blatt', anforderung: 'blatt', auftrag: 'blatt', bett: 'ding', material: 'ding' }; const PLATZ = new Map(); function plaetze() { PLATZ.clear(); const je = new Map(); for (const p of FIG()) for (const s of p.s) if (s.ort || s.weg) for (const o of s.ort ? [s.ort] : [s.weg.von, s.weg.nach]) { if (o === p.id) continue; const k = o + '|' + KL[p.art], m = je.get(k) || new Set(); m.add(p.id); je.set(k, m); }
    for (const [k, m] of je) { const [o, art] = k.split('|'); [...m].sort().forEach((id, i) => { if (art === 'blatt') return PLATZ.set(o + '|' + id, [30 + (i % 5) * 14, -20 - Math.floor(i / 5) % 6 * 13]); if (art === 'ding') return PLATZ.set(o + '|' + id, [-46 - Math.floor(i / 5) % 4 * 15, 2 + (i % 5) * 9]); const auto = art === 'fahrzeug', r = Math.floor(i / 5), c = i % 5; PLATZ.set(o + '|' + id, auto ? [-34 - c * 30 + r * 14, 20 + c * 4 + r * 16] : [-30 + c * 17 + (r % 2) * 8, 16 + r * 13 + (c % 2) * 5]); }); } }
  /* Zuhause liegt außerhalb der Stadt: Der Weg beginnt an einer der vier Straßen am Rand, immer derselben je Person. Gerechnet, nicht gemessen: Darum steht dort „laut Plan“. */
  const RAND = [[234, 559], [2366, 559], [702, 1079], [1898, 1079]].map(([x, y], i) => ({ x, y, id: 'rand.' + i })), ORT = k => (/^ma\./.test(k) ? RAND[+k.slice(3) % 4] : O[k]);
  const punkt = (ort, id) => { const o = ORT(ort) || ORT(id); if (!o) return null; const d = PLATZ.get(ort + '|' + id) || [0, 0]; return [o.x + d[0], o.y + d[1]]; };
  const WEGE = new Map(); function strecke(w, id) { const k = w.von + '>' + w.nach + '|' + id; if (WEGE.has(k)) return WEGE.get(k); const a = punkt(w.von, id), b = punkt(w.nach, id); let r = null; if (a && b) { const R0 = Wege.route(ORT(w.von) || ORT(id), ORT(w.nach) || ORT(id)); r = Wege.linie([a, ...R0.pts.slice(1, -1), b]); } WEGE.set(k, r); return r; }
  /* Anfahren und Bremsen: q = Teil der Zeit → Teil der Strecke, stetig und in beide Richtungen gleich */
  const RA = .12, fahrt = q => { const v = 1 / (1 - RA); return q < RA ? v * q * q / (2 * RA) : q > 1 - RA ? 1 - v * (1 - q) * (1 - q) / (2 * RA) : v * (q - RA / 2); };
  const wann = s => { let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (fahrt(m) < s) a = m; else b = m; } return (a + b) / 2; };
  /* Die Punkte einer Strecke für die Bewegung: jede Ecke, dazu genug Zwischenpunkte für Anfahren und Bremsen. Einmal je Strecke gerechnet. */
  const proben = r => { const Q = new Set([0, 1]); for (let k = 1; k < 8; k++) Q.add(k / 8); [.03, .06, .09, .91, .94, .97].forEach(q => Q.add(q)); r.len.slice(1, -1).forEach(v => Q.add(wann(v / r.ges))); return [...Q].sort((x, y) => x - y).map(q => [q, ...Wege.bei(r, fahrt(q)).slice(0, 2)]); };
  /** Wo ist das Ding zur Minute t? → { x, y, o (Deckkraft), d (Blick), s (Stück) } : dieselbe Rechnung, aus der die Bewegung entsteht */
  function lage1(p, t) { const s = FILM.stueck(p, t); if (!s) return null; if (s.weg) { const r = strecke(s.weg, p.id); if (!r) return null; const q = Math.max(0, Math.min(1, (t - s.de) / (s.bis - s.de))), l = r.proben || (r.proben = proben(r)); let k = 1; while (k < l.length - 1 && l[k][0] < q) k++; const [q0, x0, y0] = l[k - 1], [q1, x1, y1] = l[k], u = (q - q0) / ((q1 - q0) || 1), d = Wege.bei(r, fahrt(q))[2]; return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u, d, o: sicht(p, s), s }; }
    const q = punkt(s.ort, p.id); return q ? { x: q[0], y: q[1], d: 1, o: sicht(p, s), s } : null; }
  /* Wer im Fahrzeug sitzt, ist nicht noch einmal daneben zu sehen */
  const sicht = (p, s) => (!s.weg || (KL[p.art] === 'blatt' && NE && !/^team:/.test(p.id)) || (p.art === 'person' && (s.mit || []).some(m => FILM.piste(m))) ? 0 : s.stand === 'gemeldet' ? 1 : .8);   /* Was steht, zählt eine Gruppe mit (film-gruppen.js) ; Blätter bewegt der Eintrag im Verlauf (film-gesten.js) ; eine Nachricht im Team steht nicht im Verlauf und fährt darum selbst (JUMEAU-2) */
  /* ---- Die Bilder einer Piste im Zeitfenster ---- */
  function bilder(p) {
    const l = [], tun = (t, x, y, o) => l.push({ offset: Math.max(0, Math.min(1, (t - W0) / (W1 - W0))), transform: `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`, opacity: +o.toFixed(3) }), S = p.s.filter(s => s.bis > W0 && s.de < W1); let vor = null;
    S.forEach((s, i) => {
      const a = Math.max(W0, s.de), b = Math.min(W1, s.bis), o = sicht(p, s);
      if (s.weg) { const r = strecke(s.weg, p.id); if (!r) return; const D = s.bis - s.de; for (const [q, x, y] of r.proben || (r.proben = proben(r))) { const t = s.de + q * D; if (t < a || t > b) continue; tun(t, x, y, o); } if (a > s.de) { const z = lage1(p, a); l.splice(l.findIndex(k => k.offset > 0) < 0 ? l.length : l.findIndex(k => k.offset > 0), 0, { offset: 0, transform: `translate(${z.x.toFixed(2)}px,${z.y.toFixed(2)}px)`, opacity: o }); } if (b < s.bis) { const z = lage1(p, b - 1e-6); tun(b, z.x, z.y, o); } }
      else { const q = punkt(s.ort, p.id); if (!q) return; const sprung = vor && !vor.weg && vor.ort !== s.ort, nx = S[i + 1], geht = nx && !nx.weg && nx.ort !== s.ort, m = Math.min(BLENDE, (b - a) / 3); const vo = i && !sprung && vor && !vor.weg && l.length ? l[l.length - 1].opacity : o; if (sprung) tun(a, q[0], q[1], 0); else if (vo !== o) tun(a, q[0], q[1], vo); tun(sprung || vo !== o ? a + m : a, q[0], q[1], o); tun(geht ? b - m : b, q[0], q[1], o); if (geht) tun(b, q[0], q[1], 0); }
      vor = s;
    });
    if (!l.length) return null; if (l[0].offset > 0) l.unshift({ ...l[0], offset: 0 }); if (l[l.length - 1].offset < 1) l.push({ ...l[l.length - 1], offset: 1 }); return l;
  }
  /* ---- Eine Bewegung an die Uhr hängen: alle rechnen vom selben Anker, darum laufen sie auf das Bild genau zusammen ---- */
  /* Wer steht, schläft: Jede laufende Bewegung lässt den Browser in jedem Bild die ganze Seite neu rechnen, auch wenn sich nichts bewegt (gemessen: die Hälfte der Arbeit am langsamen Telefon).
     Darum hält eine Figur an, solange sie sich nicht rührt oder nicht zu sehen ist, und wacht kurz vor ihrer nächsten Bewegung auf (f.wach, Minute im Film). */
  const VORAUS = () => FILM.tempo / 600, LEBT = () => document.documentElement.classList.contains('leben'); let WACH = Infinity, wachNeu = 0, lebte = false;
  function schlaf(f) {
    if (lebte && (f.p.art === 'person' || f.p.art === 'fahrzeug')) return Infinity;   /* die zeichnet leben-film.js auf seiner Fläche */
    const K = f.kf, D = W1 - W0, o = (FILM.t() - f.w) / D, still = i => K[i].opacity === 0 && K[i + 1].opacity === 0 || K[i].transform === K[i + 1].transform && K[i].opacity === K[i + 1].opacity; let i = 0; while (i < K.length - 2 && K[i + 1].offset <= o) i++;
    const ruht = still(i); while (i < K.length - 1 && still(i) === ruht) i++; const m = i >= K.length - 1 ? Infinity : f.w + K[i].offset * D; return ruht ? m : -m;   /* negativ: bewegt sich gerade, bis zur Minute m */
  }
  function haengen(f) { const a = f.anim; if (!a) return; wachNeu = 1; f.wach = Infinity; if (FILM.lauf) { const m = schlaf(f); f.wach = Math.abs(m); if (m > 0 && m - FILM.t() > VORAUS()) { a.pause(); a.currentTime = (FILM.t() - f.w) * 60000; return; } } const [t0, p0] = FILM.anker, ms = (t0 - f.w) * 60000; if (FILM.lauf) { a.playbackRate = FILM.tempo; a.startTime = p0 - ms / FILM.tempo; } else { a.pause(); a.currentTime = ms; } }
  function eine(f) { const k = bilder(f.p); if (!k) return; const alt = f.anim; f.kf = k; f.anim = f.el.animate(k, { duration: (W1 - W0) * 60000, fill: 'both', easing: 'linear' }); f.w = W0; haengen(f); if (alt) alt.cancel(); }
  /* Ein weiter Sprung: Jede Figur steht sofort richtig, ihre Bewegung wird danach Bild für Bild wieder angehängt. Bis dahin führt der Takt sie. */
  function stelleHin(f, t) { if (f.anim) { f.anim.cancel(); f.anim = null; f.wach = Infinity; wachNeu = 1; } const q = lage1(f.p, t); f.el.style.transform = q ? `translate(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px)` : ''; f.el.style.opacity = q ? q.o : 0; }
  function fenster(t) { W0 = Math.floor(t / TAG) * TAG - VOR; W1 = W0 + VOR + TAG + NACH; }
  function springe(t) { fenster(t); reihe = [...F.values()]; reihe.forEach(f => stelleHin(f, t)); }
  /* ---- Figuren: einmal hingestellt, dann nur noch bewegt ---- */
  const FARBE = { arbeitet: C.mint, faehrt: C.gelb, geht: C.gelb, abwesend: '#8a99a5' };
  const BILD = {
    ln: '<path d="M-6 0V-16H3L6 -13V0Z" fill="#eef5f7" stroke="#0a1620"/><path d="M-3.5 -10.5H3.5M-3.5 -7.5H3.5M-3.5 -4.5H1" stroke="#5a7a8c" stroke-width="1.3"/>',
    nachricht: '<path d="M-8 -1V-13H8V-1Z" fill="#8fd3ff" stroke="#0a1620"/><path d="M-8 -13L0 -6L8 -13" fill="none" stroke="#0a1620" stroke-width="1.2"/>',
    aufgabe: '<rect x="-6.5" y="-14" width="13" height="13" rx="3" fill="#ffd27a" stroke="#0a1620"/><path d="M-3 -7.5L-.8 -5L3.4 -10" fill="none" stroke="#0a1620" stroke-width="1.8"/>',
    anforderung: '<path d="M-7 0V-14H7V0Z" fill="#ffb3a1" stroke="#0a1620"/><path d="M0 -11V-5.6M0 -3V-2.8" stroke="#0a1620" stroke-width="2" stroke-linecap="round"/>',
    auftrag: '<path d="M0 -17L8 -8.5L0 0L-8 -8.5Z" fill="#6fe0b0" stroke="#0a1620"/><path d="M1 -13.5L-3 -8H0L-1 -3.5L3 -9H0Z" fill="#0a1620"/>',
    bett: '<path d="M-9 0V-9M-9 -3H9V0M9 -3V-6H-3" fill="none" stroke="#d9b8f5" stroke-width="2"/><rect x="-7.5" y="-7.5" width="4" height="3" rx="1" fill="#fff"/>',
    material: '<path d="M-7 -2V-10L0 -13L7 -10V-2L0 1Z" fill="#c98f4e" stroke="#0a1620"/><path d="M-7 -10L0 -7L7 -10M0 -7V1" fill="none" stroke="#0a1620"/>',
  };
  function hinstellen() {
    if (!blatt) { blatt = document.createElement('div'); blatt.id = 'film'; blatt.setAttribute('aria-hidden', 'true'); $('welt2').prepend(blatt); }
    for (const p of FIG()) { if (F.has(p.id) || (!O[p.id] && !BILD[p.art])) continue; const el = document.createElement('div'); el.className = 'ff ff-' + p.art; el.dataset.id = p.id; el.innerHTML = BILD[p.art] ? `<div class="ff2 ffk"><svg viewBox="-10 -20 20 20" width="20" height="20">${BILD[p.art]}</svg></div>` : `<div class="ff2"><svg viewBox="-50 -64 100 90" width="100" height="90"><g>${Figur(p.art === 'fahrzeug' ? 'wagen' : 'mensch', p.art === 'fahrzeug' ? C.blau : '#9db4c6')}</g></svg></div>`; blatt.append(el); F.set(p.id, { p, el, in: el.firstChild, k: '' }); }
  }
  /* Haltung und Farbe: nur, wenn sich der Zustand ändert */
  function haltung(t) { F.forEach(f => { const s = FILM.stueck(f.p, t); if (!s) return; const d = s.weg ? (lage1(f.p, t) || {}).d || 1 : f.d || 1, k = s.zustand + '|' + d; if (k === f.k) return; f.k = k; f.d = d; f.in.dataset.z = s.zustand; f.in.style.setProperty('--bl', f.p.art === 'fahrzeug' ? d : 1); if (f.p.art === 'person') { const r = f.in.querySelector('rect'); if (r) r.style.fill = FARBE[s.zustand] || '#9db4c6'; } }); }
  const groesse = () => { if (!blatt) return; const px = (innerWidth < 620 ? 21 : 27) * Math.min(2.4, Math.max(1, Math.sqrt(S.zoom))); blatt.style.setProperty('--fs', (px / 47 / S.scale).toFixed(3)); };   /* auf dem Schirm immer gut zu sehen, egal wie weit die Karte weg ist */
  /* ---- Der Takt: Uhr und Regler. Läuft immer weiter, solange die Seite zu sehen ist ---- */
  let glied = -1, R = 0, letzt = 0, bilderN = 0, lang = 0, vorher = 0; function takt1(n) {
    R = requestAnimationFrame(takt1); if (vorher) lang = Math.max(lang, n - vorher); vorher = n; bilderN++;
    if (FILM.fertig) FILM.live(); if (FILM.glied() !== glied) { glied = FILM.glied(); if (glied >= 0 && FILM.lauf) F.forEach(haengen); }   /* Rückblick: nächstes Stück der Uhr, oder angekommen im Jetzt */
    if (FILM.folgt && Math.abs(FILM.t() - FILM.jetzt()) > .05) FILM.live(); let t = FILM.t(); if (t >= FILM.bis || t <= FILM.von) { if (FILM.lauf) FILM.setzen(t, { lauf: false }); }
    if (LEBT() !== lebte) { lebte = !lebte; F.forEach(haengen); }
    if (FILM.lauf) { const m = t + VORAUS(); if (m >= WACH) F.forEach(f => { if (f.wach <= m) haengen(f); }); if (wachNeu) { wachNeu = 0; WACH = Infinity; F.forEach(f => { if (f.wach < WACH) WACH = f.wach; }); } }
    if (reihe.length) { const bis = performance.now() + 3; do eine(reihe.shift()); while (reihe.length && performance.now() < bis); if (FILM.lauf) for (const f of reihe) if (!f.anim) stelleHin(f, t); } else if (Date.now() - RECH > 120000 && !document.hidden) erneuern(); else if (t > W1 - TAG || t < W0 + VOR / 4) { fenster(t); reihe = [...F.values()]; }
    if (n - letzt > 90) { letzt = n; haltung(t); FILMZ.zeigen(t); FILMGR.zeigen(t); } FILMG.zeigen(t);
  }
  FILM.hoeren(() => { const t = FILM.t(); if (t > W1 - TAG / 2 || t < W0 + 60) springe(t); else F.forEach(f => (f.anim ? haengen(f) : stelleHin(f, t))); haltung(t); FILMZ.zeigen(t, 1); FILMGR.zeigen(t); FILMG.neu(t); });
  document.addEventListener('visibilitychange', () => { vorher = 0; });
  /* ---- Tippen und Zeigen: die Figur dort, wo sie gerade ist ---- */
  { const alt = unter; unter = (cx, cy, dick) => { const x = (cx - S.ox) / S.scale, y = (cy - S.oy) / S.scale, r = Math.max(9, (dick ? 20 : 12) / S.scale), t = FILM.t(); let b = null, bd = r; F.forEach(f => { const q = lage1(f.p, t); if (!q || q.o < .1) return; const d = Math.hypot(q.x - x, q.y - 10 - y); if (d < bd) { const zu = O[f.p.id] || O[q.s.ort || q.s.weg.nach]; if (!zu) return; bd = d; b = { ...zu, x: q.x, y: q.y, film: q.s, figur: f.p }; } }); if (b) return { o: b, n: 1, x, y }; const u = alt(cx, cy, dick); return u && /^(ma|fz)\./.test(u.o.id) ? null : u; }; }
  { const alt = zeige; zeige = (cx, cy) => { alt(cx, cy); const h = $('hinweis'); if (h.hidden || cx == null) return; const u = unter(cx, cy); if (u && u.o.film && u.o.film.text) { const s = h.querySelector('small') || h.appendChild(document.createElement('small')); s.textContent = u.o.film.text; } }; }
  { const alt = lage; lage = (...a) => { const r = alt(...a); groesse(); return r; }; }
  /* Jede geschriebene Zeile der App (Journal, dazu was es nicht hält). Sagt eine Zeile aus dem Antrag selbst, was es ist (Krankmeldung), fällt die gleiche allgemeine Zeile des Journals weg: eine Hand, eine Geste */
  let verlauf = []; function lesenVerlauf(K) { let l = []; try { l = PISTEN.ausVerlauf({ FAKT, EVT, RE, HORT, MA, gesten: (K.film || {}).gesten }); } catch (e) { console.warn('Film, Verlauf', e); } const S1 = l.filter(g => g.statt).map(g => [new RegExp('^' + g.statt + '$'), g]); return S1.length ? l.filter(e => e.statt || !S1.some(([re, g]) => re.test(e.art) && Math.abs(e.zeit - g.zeit) < 1.5 && (e.von === g.von || e.nach === g.nach || !/^ma\./.test(e.von)))) : l; }
  const eingabe = K => ({ kern: K, naechste: K.naechste && K.naechste.kern, stadt: { ma: MA, bs: BS, fz: DATEN.fz }, kmh: AN.kmh, puffer: FPUFFER(), jetzt: FILM.jetzt(), verlauf }), rechnen = () => { const K = ZUSATZ.kern; RECH = Date.now(); verlauf = lesenVerlauf(K); FILM.pisten(PISTEN.bauen(eingabe(K))); };
  /* Alle zwei Minuten neu gerechnet: Was geplant war und wo sich niemand gemeldet hat, heißt dann auch so. Die Figuren bleiben, die Uhr läuft. */
  let RECH = 0; const erneuern = () => { rechnen(); F.forEach(f => { f.p = FILM.piste(f.p.id) || f.p; }); fenster(FILM.t()); reihe = [...F.values()]; if (window.LEBENFILM && window.LEBENFILM.an) window.LEBENFILM.melden(); };
  function bauen() {
    const K = ZUSATZ.kern; if (!K || !K.welt) return; if (!VORAB) rechnen(); VORAB = 0; if (!FILM.alle.length) return;
    WEGE.clear(); plaetze(); hinstellen(); groesse(); if (!FILM.plan) FILM.live(); typeof FILMG !== 'undefined' && FILMG.bauen(); typeof FILMGR !== 'undefined' && FILMGR.bauen(); if (!R) R = requestAnimationFrame(takt1);
  }
  /* ---- Eine neue Lesung baut die Seite neu auf: Uhr, Tempo und die letzten Orte gehen mit (S.film, siehe sicht() in e1-direkt.js). Wer woanders ist als eben, gleitet hin ---- */
  const nameVon = p => p.art + '|' + ((O[p.id] ? p.name : p.id) || (O[p.id] || {}).name);
  Object.defineProperty(S, 'film', { enumerable: true, configurable: true, get() { const t = FILM.t(), o = {}; F.forEach(f => { const q = lage1(f.p, t); if (q) o[nameVon(f.p)] = [Math.round(q.x), Math.round(q.y)]; }); return { t, am: Date.now(), tempo: FILM.tempo, lauf: FILM.lauf, folgt: FILM.folgt, o, live: FILMG.live(), strom: FILMG.strom, ...(FILM.plan ? { rueck: FILM.plan.K, sek: FILM.sekunde, gespielt: [...FILMG.gespielt] } : {}) }; },
    set(v) { if (!v || !F.size) return; if (v.live) FILMG.dazu(v.live, 1); if (v.strom) FILMG.strom = v.strom; (v.gespielt || []).forEach(k => FILMG.gespielt.add(k)); if (v.rueck) FILM.rueck(v.rueck, { s: v.sek + (v.lauf ? (Date.now() - v.am) / 1000 : 0), lauf: v.lauf }); else if (v.folgt) FILM.live(); else FILM.setzen(v.t + (v.lauf ? (Date.now() - v.am) / 60000 * v.tempo : 0), v); const t = FILM.t(); F.forEach(f => { const a = (v.o || {})[nameVon(f.p)], q = lage1(f.p, t); if (a && q && Math.hypot(a[0] - q.x, a[1] - q.y) > 6) f.in.animate([{ translate: `${a[0] - q.x}px ${a[1] - q.y}px` }, { translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(.3,0,.2,1)' }); }); } });
  /* Zwei Stücke statt eines: Dazwischen kommt die sichtbare Stadt dran (teile/d4-eingabe.js) */
  let VORAB = 0; BEW.push(async () => { const K = ZUSATZ.kern; if (!K || !K.welt) return; RECH = Date.now(); verlauf = lesenVerlauf(K); await atme(); const g = PISTEN.stuecke(eingabe(K)); let q = g.next(); while (!q.done) { await atme(); q = g.next(); } FILM.pisten(q.value); VORAB = 1; }, bauen);
  return { an: true, F, get verlauf() { return verlauf; }, ort: ORT, strecke, haengen, blatt: () => blatt, lage: (id, t) => { const p = FILM.piste(id); return p && lage1(p, t); }, bauen, mass: () => { const r = { bilder: bilderN, lang }; bilderN = 0; lang = 0; return r; }, fenster: () => [W0, W1], punkt, fahrt };
})();
window.FILMSZ = FILMSZ;
/* ---------- Der Zeitregler: ein Tag von 0 bis 24 Uhr, stufenlos ---------- */
const FILMZ = (() => {
  if (!FILM.an) return { zeigen() {} };
  const TEMPI = [[1, 'Echtzeit'], [60, '1 Min/s'], [600, '10 Min/s'], [1800, '30 Min/s']], WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']; let el = null, tag = '', zieht = 0, war = '';
  const mitternacht = t => { const k = KERN.berlinTeile(Math.floor(t)), m = +k.uhr.slice(0, 2) * 60 + +k.uhr.slice(3, 5); return Math.floor(t) - m; };
  const hier = () => FILM.alle.length && S.modus === 0 && !S.live && !S.tour && !S.bezug;
  function bauen() { const z = $('zeit'); el = document.createElement('div'); el.id = 'filmz'; el.innerHTML = `<button type="button" class="fz-los" data-do="filmLos"></button><div class="fz-uhr"><small></small><b></b></div><div class="fz-mitte"><p class="fz-satz"><span></span></p><button type="button" class="fz-geste" data-do="filmGeste"><time></time><span></span></button><div class="fz-gleis"><svg class="fz-striche" viewBox="0 0 1440 10" preserveAspectRatio="none" aria-hidden="true"><path/></svg><i class="fz-jetzt" title="Jetzt"></i><input type="range" min="0" max="1440" step="0.1" aria-label="Uhrzeit im Film"></div><div class="fz-marken"></div></div><button type="button" class="fz-tag" data-do="filmTag:-1" aria-label="Ein Tag zurück">${ico('prev')}</button><button type="button" class="fz-tag" data-do="filmTag:1" aria-label="Ein Tag weiter">${ico('next')}</button><button type="button" class="fz-tempo" data-do="filmTempo"></button><button type="button" class="fz-fuenf" data-do="filmFuenf">Letzte 5 Stunden</button><button type="button" class="fz-live" data-do="filmJetzt">Jetzt</button>`; z.append(el);
    const r = el.querySelector('input'); r.addEventListener('input', e => { e.stopPropagation(); zieht = 1; FILM.setzen(A0 + +r.value, { lauf: false }); }); const los = () => { if (!zieht) return; zieht = 0; if (weiter) FILM.los(); }; r.addEventListener('pointerdown', () => { weiter = FILM.lauf; }); r.addEventListener('change', los); }
  let M0 = 0, A0 = 0, N0 = 1440, weiter = true;   /* A0, N0: Anfang und Länge des Reglers in Minuten ; im Rückblick die fünf Stunden, sonst der Tag */
  const hh = t => KERN.berlinTeile(Math.floor(t)).uhr, tagKurz = t => { const d = new Date((mitternacht(t) + 720) * 60000); return `${WT[d.getUTCDay()]} ${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.`; };
  const marken = () => { if (!FILM.plan) return [0, 6, 12, 18, 24].map(h => `<span style="left:${h / .24}%">${h}</span>`).join(''); const l = []; for (let t = Math.ceil(A0 / 60) * 60; t < A0 + N0; t += 60) if (t - A0 > 12 && A0 + N0 - t > 12) l.push(`<span class="fz-m" style="left:${((t - A0) / N0 * 100).toFixed(2)}%">${hh(t)}</span>`); return l.join(''); };
  /* Was gerade passiert, in einem Satz. Eine Fahrt ohne bekannte Dauer wird gesagt, nicht gezeigt. */
  function satz(t) { let da = 0, a = 0, f = 0, o = 0; for (const p of FILM.alle) { if (p.art !== 'person') continue; const s = FILM.stueck(p, t); if (!s) continue; da++; if (s.weg) f++; else if (s.zustand === 'unbekannt' && !s.bei) o++; } const [n, g, st] = FILMGR.zahlen(t); a = n; const l = [a ? (g === a ? `${a} gemeldet` : st ? `${a} eingeteilt, Meldungen nicht gelesen` : `${a} eingeteilt, ${g || 'niemand'} gemeldet`) : '', f ? `${f} unterwegs laut Plan` : '', o ? `bei ${o} fehlt der Ort` : '']; if (!da) return 'Nur der Verlauf, der Wochenplan ist für diesen Tag nicht geladen'; return l.filter(Boolean).join(' · ') || 'Gerade ist niemand im Einsatz'; }
  function zeigen(t, ganz) {
    if (MAL.wartet) return;
    const da = hier(); $('zeit').classList.toggle('film', !!da); document.documentElement.classList.toggle('filmt', S.modus < 2 && !S.live && !S.tour && !S.bezug && FILM.alle.length > 0); $('welt2').classList.toggle('filmt', S.modus < 2 && !S.live && !S.tour && !S.bezug); if (!da) { war = ''; return; } if (!el) bauen();
    M0 = t < M0 || t >= M0 + 1440 || !M0 ? mitternacht(t) : M0; { const q = FILM.plan; A0 = q ? q.K[0][0] : M0; N0 = q ? q.K[q.K.length - 1][0] - A0 : 1440; } const u = KERN.berlinTeile(Math.floor(t)).uhr, sek = FILM.tempo === 1 && FILM.lauf ? ':' + String(Math.floor((t % 1) * 60)).padStart(2, '0') : '', r = el.querySelector('input'); if (+r.max !== N0) r.max = N0; if (!zieht) r.value = t - A0; r.style.setProperty('--p', ((t - A0) / N0 * 100) + '%');
    const k = [FILM.gang, FILMG.stand, u, sek, FILM.tempo, FILM.lauf, FILM.folgt].join(); if (k === war && !ganz) return; war = k;
    el.querySelector('.fz-uhr small').textContent = tagKurz(t); el.querySelector('.fz-uhr b').textContent = u + sek; { const s = satz(t); el.querySelector('.fz-satz span').textContent = s; };
    { const st = FILM.folgt ? FILMG.stille(t) : null, g = st || FILMG.letzte(t), k = g ? (st ? 'still|' : '') + g.k : '', x = el.querySelector('.fz-geste'); if (x.dataset.k !== k) { x.dataset.k = k; x.hidden = !g; if (g) { x.querySelector('time').textContent = st ? '' : g.z; x.querySelector('span').textContent = st ? `Seit ${mitternacht(g.t) === mitternacht(t) ? '' : tagKurz(g.t) + ' '}${g.z} nichts Neues` : FILMG.satz(g); } } { const q = [A0, N0, FILMG.stand].join(); if (tag !== q) { tag = q; el.querySelector('.fz-striche path').setAttribute('d', FILMG.striche(A0, N0)); el.querySelector('.fz-marken').innerHTML = marken(); } } el.querySelector('.fz-fuenf').classList.toggle('an', !!FILM.plan); el.querySelector('.fz-fuenf').classList.toggle('ruft', !!(FILM.folgt && FILMG.stille(t))); }
    const b = el.querySelector('.fz-los'), bk = FILM.lauf || zieht ? 'pause' : 'play'; if (b.dataset.k !== bk) { b.dataset.k = bk; b.innerHTML = ico(bk); b.setAttribute('aria-label', bk === 'pause' ? 'Pause' : 'Abspielen'); } el.querySelector('.fz-tempo').textContent = FILM.plan ? (FILM.tempo < 45 ? 'Echtzeit' : `${Math.round(FILM.tempo / 60)} Min/s`) : (TEMPI.find(q => q[0] === FILM.tempo) || TEMPI[0])[1]; el.querySelector('.fz-live').classList.toggle('an', FILM.folgt);
    const j = (FILM.jetzt() - A0) / N0 * 100, jz = el.querySelector('.fz-jetzt'); jz.hidden = j < 0 || j > 100; jz.style.left = j + '%';
  }
  BEW.push(() => {
    if (typeof takt === 'function') { const alt = zeitleiste; zeitleiste = () => { alt(); if (FILM.alle.length) { zeigen(FILM.t(), 1); if (hier()) $('zeit').hidden = false; } }; }
    ACT.filmLos = () => (FILM.lauf ? FILM.halt() : FILM.los()); ACT.filmJetzt = () => FILM.live(); ACT.filmFuenf = () => { FILMG.karte(null); FILM.rueck(FILMG.uhr5(FILM.jetzt())); if (!FILMG.in5(FILM.jetzt()).length) toast(NE ? 'In den letzten 5 Stunden steht nichts Neues im Verlauf. Zu sehen ist, was geplant war.' : 'Der Verlauf ist hier nicht zu lesen. Zu sehen ist, was geplant war.'); };
    ACT.filmTempo = () => { if (FILM.plan) return FILM.setzen(FILM.t(), { tempo: 60, lauf: true }); const i = TEMPI.findIndex(q => q[0] === FILM.tempo); FILM.setzen(FILM.t(), { tempo: TEMPI[(i + 1) % TEMPI.length][0], lauf: true }); };
    /* Der Chat, den dieses Profil öffnen darf, geht in der App auf (JUMEAU-2, team/ziel.js) ; ohne Faden gibt es den Knopf nicht */
    ACT.filmFaden = (n, v, w, s) => { const id = String(s).slice(10); if (id && window.parent !== window) parent.postMessage({ kanal: 'josan-planspiel', v: 1, art: 'team-oeffnen', nr: 't' + Date.now().toString(36), ziel: { art: 'faden', id } }, location.origin); };
    ACT.filmGeste = () => { const t = FILM.t(), g = (FILM.folgt && FILMG.stille(t)) || FILMG.letzte(t); if (g) FILMG.karte(g); }; ACT.filmKarteZu = () => FILMG.karte(null); ACT.filmTag = n => FILM.setzen(FILM.t() + n * 1440, { lauf: FILM.lauf });
  });
  return { zeigen, satz };
})();
