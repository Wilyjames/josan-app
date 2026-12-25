/* ---------- LEBEN im Zeitfilm (MAQUETTE, 25.12.2026 ; Schalter zwilling:zeitfilm_1225) ----------
   Uhr, Pisten und Plätze kommen aus film-uhr.js und film-szene.js ; hier wird nur gezeichnet: je Bild FILM.t() → alle Figuren auf eine Fläche.
   Gleiche Zeit und gleiche Gangart → gleiches Bild. Ohne diese Datei zeigt film-szene.js ihre eigenen Figuren. */
const LEBENFILM = (() => {
  if (!FILM.an || !FILMSZ.an) return { an: false };
  const L = LEBEN, { klemm, sanft, misch, zufall } = L, BAHN = new Map(), WERK = ['schaufel', 'schrauber', 'schaufel', 'fahne', 'tablet'], HALT = { arbeitet: 'arbeitet', pause: 'sitzt', schlaeft: 'liegt', geht: 'geht' }, TON = { abwesend: .35, unbekannt: .5, werkstatt: .5, frei: .75 };
  let fl = null, c = null, dichte = 1, TUERME = null, letzte = [], bilder = 0, lang = 0, vor = 0, schnell = 0, rech = 0;
  /* Wer schläft, ist im Haus: Die Figur blendet aus, ihr Schild bleibt und antwortet auf den Finger */
  const ton = (s, auto) => (s.zustand === 'schlaeft' ? 0 : TON[s.zustand] && (!auto || s.zustand !== 'frei') ? TON[s.zustand] : 1);
  const nr = id => { let h = 7; for (const x of id) h = (h * 31 + x.charCodeAt(0)) % 9973; return h; };
  const amBau = s => /^bs\./.test(s.ort || '') || (s.weg && (/^bs\./.test(s.weg.von) || /^bs\./.test(s.weg.nach)));
  /* Fahrzeuge halten ein Stück vor der Baustelle, damit niemand unter ihnen arbeitet */
  const punkt = (ort, p) => { const q = FILMSZ.punkt(ort, p.id); return q && p.art === 'fahrzeug' && /^bs\./.test(ort || '') ? [q[0] - 26, q[1] + 17] : q; };
  const bahn = (p, s, art) => { const k = p.id + '|' + s.weg.von + '>' + s.weg.nach + art; if (BAHN.has(k)) return BAHN.get(k); const a = punkt(s.weg.von, p), z = punkt(s.weg.nach, p); let b = null; if (a && z) { const r = Wege.route(O[s.weg.von] || O[p.id], O[s.weg.nach] || O[p.id]).pts; b = L.bahn([a, ...r.slice(1, -1), z], art); } BAHN.set(k, b); return b; };
  /* Wo steht jemand, wenn er an einem Ort ist? Blick: dorthin, wo er herkam, sonst fest nach seiner Nummer. Fahrzeuge stehen in Reihe. */
  const platz = (p, s, art, vorige) => { const q = punkt(s.ort, p); if (!q) return null; if (vorige && vorige.weg && vorige.weg.nach === s.ort) { const b = bahn(p, vorige, art); if (b) { const e = L.bei(b, 1); return { x: q[0], y: q[1], blick: e.blick }; } } return { x: q[0], y: q[1], blick: art === 'mensch' ? .3 + zufall(nr(p.id), 11) * 1.4 : 0 }; };
  const imWagen = s => s.zustand === 'faehrt' && (s.mit || []).some(m => FILM.piste(m));
  /** Ein Ding zur Minute t. sek = Filmsekunden je echter Sekunde (die Gangart) */
  function ding(p, t, sek, k) {
    const s = FILM.stueck(p, t); if (!s) return null; const i = p.s.indexOf(s), v = p.s[i - 1], n = p.s[i + 1], auto = p.art === 'fahrzeug', keim = nr(p.id), dm = x => x * sek / 60;   /* dm: echte Sekunden → Filmminuten */
    if (auto ? !s.ort && !s.weg : imWagen(s)) return null; const faehrt = !auto && s.zustand === 'faehrt', art = auto || faehrt ? 'wagen' : amBau(s) ? 'helm' : 'mensch', gang = art === 'wagen' ? 'wagen' : 'mensch', z = { art, keim, id: p.id, zeit: S.ruhig ? 0 : t * 60 / sek, sz: Math.min(L.groesse(k, art), gang === 'mensch' ? 2.8 : 1.9), stueck: s, deck: ton(s, auto) };
    if (faehrt) z.farbe = '#8b98a3', z.band = '#8b98a3';   /* unterwegs, aber kein Fahrzeug eingetragen: ein graues ohne Linie */
    const D = s.bis - s.de, seit = t - s.de, bis = s.bis - t;
    if (s.weg) { const b = bahn(p, s, gang); if (!b) return null; const q = L.bei(b, seit / D); Object.assign(z, q, { haltung: 'geht', meter: S.ruhig ? 0 : L.meter(b, q.strecke, D * 60, sek, z.sz) }); if (faehrt) z.deck *= sanft(seit / Math.min(dm(.5), D / 4)) * sanft(bis / Math.min(dm(.5), D / 4)); return z; }
    const q = platz(p, s, gang, v); if (!q) return null; Object.assign(z, q, { tempo: 0, meter: 0, haltung: HALT[s.zustand] || 'steht', werkzeug: WERK[keim % 5], licht: auto ? 0 : 1 });
    /* Übergang aus dem Stück davor: Haltung, Blick und Deckkraft wechseln in 0,8 echten Sekunden */
    const m = klemm(seit / Math.min(dm(.8), D / 3)); if (v && m < 1) { const da = v.ort === s.ort || (v.weg && v.weg.nach === s.ort), tv = ton(v, auto); if (da) { z.misch = m; z.vorher = v.weg ? 'steht' : HALT[v.zustand] || 'steht'; if (v.weg && !auto && v.zustand === 'faehrt') z.deck *= sanft(m); else z.deck = misch(tv, z.deck, m); if (auto && v.weg) z.licht = 1 - m; } else z.deck *= sanft(m); }
    /* Wechselt der Ort ohne bekannten Weg, blendet die Figur hier aus und dort ein: es wird keine Fahrt erfunden */
    if (n) { const e = Math.min(dm(.8), D / 3), fort = (n.weg && n.weg.von === s.ort ? !auto && n.zustand === 'faehrt' : !n.weg && n.ort !== s.ort); if (fort && bis < e) z.deck *= sanft(bis / e); else if (n.weg && bis < e) { const b = bahn(p, n, gang), u = sanft(1 - bis / e); if (b) { let d = L.bei(b, 0).blick - z.blick; d = Math.atan2(Math.sin(d), Math.cos(d)); z.blick += d * u; } if (z.haltung !== 'steht' && !auto) Object.assign(z, { vorher: z.haltung, haltung: 'steht', misch: 1 - bis / e }); if (auto) z.licht = u; } }
    /* Fahrzeugtür: auf, solange gerade jemand ein- oder aussteigt */
    if (auto) { const auf = x => sanft(x / dm(.8)) * (1 - sanft((x - dm(3)) / dm(.8))); z.tuer = Math.max(v && v.weg ? auf(seit) : 0, n && n.weg ? auf(bis) : 0); }
    return z;
  }
  function liste(t, sek, k) { const l = []; for (const f of FILMSZ.F.values()) { if (f.p.art !== 'person' && f.p.art !== 'fahrzeug') continue; const z = ding(f.p, t, sek, k); if (z) l.push(z); }
    for (const p of FILM.alle) if (p.art === 'baustelle') { const s = FILM.stueck(p, t), o = O[p.id]; if (!o || !s || s.zustand !== 'arbeitet') continue; const e = Math.min(5, (s.bis - s.de) / 4), deck = sanft((t - s.de) / e) * sanft((s.bis - t) / e); l.push({ art: 'mast', x: o.x + 46, y: o.y + 4, blick: 2.4, keim: nr(p.id), sz: Math.min(1.5, L.groesse(k, 'wagen')), weit: 13, deck }); }
    return l; }
  /* Die Kamera ist die der Karte ; im Flug wird sie Bild für Bild abgelesen */
  const kamera = () => { if ($('welt').classList.contains('flug')) { const m = new DOMMatrixReadOnly(getComputedStyle($('welt')).transform); return { x: m.e, y: m.f, k: m.a }; } return { x: S.ox, y: S.oy, k: S.scale }; };
  function malen1(t = FILM.t()) {
    const R = $('szene'), w = R.clientWidth, h = R.clientHeight; if (!w || !h) return; const W = Math.round(w * dichte), H = Math.round(h * dichte); if (fl.width !== W || fl.height !== H) { fl.width = W; fl.height = H; fl.style.width = w + 'px'; fl.style.height = h + 'px'; }
    const K = kamera(), Li = L.licht(t * 60000), l = liste(t, Math.max(1, FILM.tempo), K.k); letzte = l; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); L.bild(c, { x: K.x * dichte, y: K.y * dichte, k: K.k * dichte, dichte }, Li, l, W, H, TUERME);
  }
  /* Wird das Gerät langsam, wird feiner Strich geopfert, nicht die Bewegung: 2 → 1,5 → 1 */
  const MAX = Math.min(2, window.devicePixelRatio || 1); dichte = MAX;
  let R = 0; const takt2 = n => { R = requestAnimationFrame(takt2); if (document.hidden) { vor = 0; return; } if (vor) { const d = n - vor; lang = Math.max(lang, d); schnell = schnell * .95 + d * .05; if (bilder > 300 && schnell > 21 && dichte > 1) { dichte = Math.max(1, dichte - .5); schnell = 16; bilder = 0; } } vor = n; bilder++; const a = performance.now(); malen1(); rech = rech * .95 + (performance.now() - a) * .05; };
  BEW.push(() => {
    if (!FILMSZ.F.size) return; TUERME = L.haeuser(O); if (!fl) { fl = document.createElement('canvas'); fl.id = 'leben'; fl.setAttribute('aria-hidden', 'true'); $('welt2').after(fl); c = fl.getContext('2d'); document.documentElement.classList.add('leben'); } BAHN.clear(); if (!R) R = requestAnimationFrame(takt2);
    const alt = unter; unter = (cx, cy, dick) => { const K = kamera(), x = (cx - K.x) / K.k, y = (cy - K.y) / K.k, z = L.treffer(letzte.filter(q => q.id && q.deck > .1), x, y, (dick ? 10 : 3) / K.k); return z ? { o: { ...O[z.id], x: z.x, y: z.y, film: z.stueck }, n: 1, x, y } : alt(cx, cy, dick); };
  });
  return { an: true, liste, ding, malen: malen1, mass: () => { const r = { bilder, lang: +lang.toFixed(1), rechnen: +rech.toFixed(2), dichte }; lang = 0; return r; } };
})();
window.LEBENFILM = LEBENFILM;
