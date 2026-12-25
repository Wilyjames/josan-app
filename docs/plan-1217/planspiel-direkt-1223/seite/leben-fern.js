/* Von weitem: Ein Mensch ist dann keine 30 Punkte hoch. Statt ihn 60-mal je Sekunde aus zwanzig Strichen zu zeichnen, wird seine Haltung einmal gezeichnet
   und danach nur noch hingelegt. Der Bogen merkt sich fertige Zeichnungen, keinen Zustand: Was auf dem Bild steht, folgt allein aus den (gerundeten) Eingaben.
   Rundung: 32 Richtungen, 24 Bilder je Doppelschritt, 24 Lichtstufen (jeder Mensch wechselt zu seinem eigenen Zeitpunkt, damit nicht alle zugleich neu gezeichnet werden). */
LEBENTEIL(L => {
  const { klemm, zufall } = L, PI2 = Math.PI * 2;
  /* Ein Bogen: kleine Flächen, je Haltung eine (eine große würde bei jeder neuen Zeichnung ganz kopiert) ; ist er voll, wird die am längsten nicht gebrauchte neu belegt. m0 = Punkte je Meter, für die gezeichnet ist */
  const bogen = (br, ho, fx, fy, N) => { let m0 = 0, w, h; const M = new Map(); return {
    fuer(m) { const s = Math.pow(1.25, Math.ceil(Math.log(m) / Math.log(1.25) - .02)); if (Math.abs(s - m0) > 1e-6) { m0 = s; w = Math.ceil(br * s) + 2; h = Math.ceil(ho * s) + 2; M.clear(); } },
    /* z, Li = einfache Werte: Im Film zeichnet ein ZWEITER Rechner das Blatt (L.bestellen), denn ein frisches Blatt zu lesen wartet im Browser auf die Seite. Bis es da ist, wird ohne Blatt gezeichnet: gleiches Bild, kein Warten */
    lege(ziel, k, x, y, m, typ, z, Li) { let e = M.get(k); if (e) { M.delete(k); M.set(k, e); } else { const auf = { typ, k, m0, w, h, ax: 1 + fx * br * m0, ay: 1 + fy * ho * m0, z, Li }; if (!L.bestellen) { this.nimm(k, m0, e = L.vorlage(auf)); } else { if (e === undefined) { this.nimm(k, m0, 0); L.bestellen(auf); } ziel.save(); ziel.translate(x, y); ziel.scale(m / m0, m / m0); male(ziel, typ, z, m0, Li); ziel.restore(); return; } }
      const f = m / m0; ziel.drawImage(e, x - (1 + fx * br * m0) * f, y - (1 + fy * ho * m0) * f, w * f, h * f); },
    nimm(k, q, e) { if (q !== m0) return e && e.close && e.close(); M.delete(k); if (M.size >= N) { const [a, b] = M.entries().next().value; M.delete(a); if (b && b.close) b.close(); } M.set(k, e); } }; };
  const male = (g, typ, z, q, Li) => { const y = { ...z, x: 0, y: 0, k: 1, sz: q / L.MASS[z.art] }; if (typ === 'mensch') L.mensch(g, y, Li, z.art === 'helm'); else L.wagen(g, y, Li); };
  L.vorlage = a => { const e = L.blatt(a.w, a.h), g = e.getContext('2d'); g.translate(a.ax, a.ay); male(g, a.typ, a.z, a.m0, a.Li); return e; };
  L.geliefert = a => (a.typ === 'mensch' ? MENSCHEN : WAGEN).nimm(a.k, a.m0, a.bild);
  const MENSCHEN = bogen(1.9, 2.15, .5, .82, 1400), WAGEN = bogen(7.4, 6.2, .5, .62, 260);
  const grob = (licht, keim) => { const n = klemm(Math.floor(licht.nacht * 24 + zufall(keim, 9)) / 24), w = Math.round(licht.warm * 4) / 4, a = n > .95 ? 0 : Math.round(Math.atan2(licht.sy, licht.sx) / PI2 * 16) / 16 * PI2; return { nacht: n, warm: n > .95 ? 0 : w, sx: Math.cos(a) * 1.2, sy: Math.sin(a) * 1.2, ss: 0, k: n + '|' + (n > .95 ? 0 : w) + '|' + a.toFixed(2) }; };
  /* Reicht das Bild von weitem? q = Punkte je Meter auf dem Schirm (Gerätepunkte ÷ dichte) */
  L.fernGut = (z, q) => (z.art === 'mensch' || z.art === 'helm') ? q < 20 && (z.haltung === 'geht' || z.haltung === 'steht') && (!z.vorher || z.vorher === z.haltung || z.misch >= 1) : (z.art === 'wagen' || z.art === 'bus') && q < 12;
  /* k = Maß der Karte auf der Fläche (mit Gerätedichte) */
  L.fern = (c, z, licht, k) => {
    const Li = grob(licht, z.keim), n = 32, b = ((Math.round(z.blick / PI2 * n) % n) + n) % n, m = L.MASS[z.art] * z.sz, blick = b / n * PI2;
    if (z.art === 'mensch' || z.art === 'helm') {
      const g = z.haltung === 'geht' && z.tempo > .04, a = z.keim % 12, t = g ? Math.ceil(klemm(z.tempo) * 3) / 3 : 0, f = g ? Math.floor((((z.meter / L.SCHRITT + zufall(z.keim, 1)) % 1) + 1) % 1 * 24) : 0; MENSCHEN.fuer(m * k);
      MENSCHEN.lege(c, z.art[0] + a + '|' + b + '|' + f + '|' + t.toFixed(1) + '|' + (z.farbe || '') + Li.k, z.x, z.y, m, 'mensch', { art: z.art, blick, meter: (f / 24 - zufall(a, 1)) * L.SCHRITT, tempo: t, zeit: 0, haltung: g ? 'geht' : 'steht', keim: a, farbe: z.farbe }, Li); return; }
    const br = Math.round(z.bremst * 2) / 2, tu = Math.round(z.tuer * 6) / 6, li = z.licht == null ? 1 : Math.round(z.licht * 3) / 3; WAGEN.fuer(m * k);
    WAGEN.lege(c, z.art + b + '|' + br + '|' + tu + '|' + li + (z.farbe || '') + (z.band || '') + Li.k, z.x, z.y, m, 'wagen', { art: z.art, blick, meter: 0, tempo: 0, schub: 0, lenk: 0, bremst: br, tuer: tu, licht: li, zeit: 0, keim: 0, farbe: z.farbe, band: z.band }, Li);
  };
  /* Schatten aller fernen Dinge in einem Zug */
  L.fernSchatten = (c, D, Li) => { if (Li.ss < .01 || !D.length) return; const X = (Li.sx - Li.sy) * L.A, Y = (Li.sx + Li.sy) * L.B; c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = `rgba(3,12,20,${Li.ss})`; for (const art of [['mensch', 'helm'], ['wagen', 'bus']]) { let w = 0; c.beginPath(); for (const z of D) if (art.includes(z.art)) { const m = L.MASS[z.art] * z.sz; if (art[0] === 'mensch') { w = .32 * m; c.moveTo(z.x, z.y); c.lineTo(z.x + X * 1.6 * m, z.y + Y * 1.6 * m); } else { const R = L.rahmen(z.x, z.y, z.blick, m), l = z.art === 'bus' ? 3.3 : 2.4, h = z.art === 'bus' ? 2.5 : 2; L.huelle([[-l, -.8], [l, -.8], [l, .8], [-l, .8]].flatMap(q => { const p = R.p(q[0], q[1], 0); return [p, [p[0] + X * h * m, p[1] + Y * h * m]]; })).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); } } if (art[0] === 'mensch') { c.lineWidth = w || 1; c.stroke(); } else c.fill(); } c.restore(); };
});
