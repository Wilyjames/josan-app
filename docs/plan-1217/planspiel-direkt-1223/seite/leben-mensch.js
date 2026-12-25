/* Der Mensch: ein Gelenkkörper. haltung(…) gibt die Gelenke in Metern (voraus, rechts, hoch) ; gezeichnet wird von hinten nach vorn, in jede Richtung.
   Gehen: 60 von 100 Teilen eines Schrittes steht der Fuß am Boden und bleibt dort stehen, das Knie folgt aus Hüfte und Fuß (zwei Knochen), die Arme gehen gegen die Beine. */
LEBENTEIL(L => {
  const { klemm, sanft, misch, zufall, ton } = L, PI2 = Math.PI * 2;
  const OS = .43, US = .43, OA = .29, UA = .27, SCHRITT = 1.34;   /* Oberschenkel, Unterschenkel, Oberarm, Unterarm, ein Doppelschritt */
  /* Gelenk zwischen a und b: Knie nach vorn (d = 1), Ellenbogen nach hinten (d = -1) */
  const gelenk = (a, b, l1, l2, d, r = 0) => { const v = b[0] - a[0], z = b[2] - a[2], q = b[1] - a[1], l = Math.max(.05, Math.min(l1 + l2 - .004, Math.hypot(v, z, q))), k = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), n = Math.hypot(v, z) || 1; return [a[0] + v / l * k - z / n * h * d, a[1] + q / l * k + r * h, a[2] + z / l * k + v / n * h * d]; };
  /* nur der Fuß, für den Beweis „steht fest“: Phase 0…1 → [voraus, hoch, Neigung] der Fußspitze */
  L.fuss = f => { const S = .6 * SCHRITT; f -= Math.floor(f); if (f < .6) { const u = f / .6; return [S * (.47 - u) + .1, 0, u < .16 ? -.32 * (1 - u / .16) : u > .66 ? .75 * sanft((u - .66) / .34) : 0]; } const u = (f - .6) / .4, w = sanft(u); return [S * (-.53 + w) + .1, .075 * Math.sin(Math.PI * u), misch(.75, -.32, sanft(u * 1.15))]; };
  L.SCHRITT = SCHRITT;
  const knochen = (hu, sch, hl, hr, fl, fr, kopf, dreh = 0, extra) => {   /* hu, sch = [voraus, rechts, hoch] der Mitte ; hände ; füße als [spitze v, r, z, neigung] */
    const J = { hu, sch, kopf, dreh }, bein = (f, s) => { const h = [hu[0], hu[1] + s * .1, hu[2]], n = f[3] || 0, an = [f[0] - Math.cos(n) * .17, f[1], f[2] + .075 + Math.sin(n) * .17]; return [h, gelenk(h, an, OS, US, 1), an, [f[0], f[1], f[2] + .035]]; }, arm = (h, s) => { const a = [sch[0] - s * dreh * .19, sch[1] + s * .2, sch[2]]; return [a, gelenk(a, h, OA, UA, -1, s * .25), h]; };
    J.bl = bein(fl, -1); J.br = bein(fr, 1); J.al = arm(hl, -1); J.ar = arm(hr, 1); return Object.assign(J, extra);
  };
  const HALTUNG = {
    geht(z) {
      const f = z.meter / SCHRITT + zufall(z.keim, 1), c = Math.cos(PI2 * (f - .06)), s2 = Math.cos(2 * PI2 * (f - .06)), fl = L.fuss(f), fr = L.fuss(f + .5), hz = .845 - .02 * s2, seit = .022 * Math.sin(PI2 * (f - .06)), eil = klemm(z.tempo - .6) * .05;
      const F = (q, s) => [q[0], s * .065, q[1], q[2]], arm = (k, s) => { const w = .5 * k + .06, e = .3 + .28 * klemm(k), x = Math.sin(w) * OA, y = -Math.cos(w) * OA; return [x + Math.sin(w + e) * UA + .03, s * .235, hz + .56 + y - Math.cos(w + e) * UA]; };
      return knochen([0, -seit, hz], [.03 + eil, -seit * .4, hz + .56], arm(-c, -1), arm(c, 1), F(fl, -1), F(fr, 1), [.055 + eil, -seit * .3, hz + .78], c * .3);
    },
    steht(z) {
      const t = z.zeit + zufall(z.keim, 2) * 60, g = Math.sin(t * .33) * .035, h = Math.sin(t * 1.5) * .006, um = Math.sin(t * .21) * .5 + Math.sin(t * .47 + 1) * .25;
      return knochen([0, g, .85], [.01, g * .7, 1.41 + h], [.07, -.24, .87 + h], [.07, .24, .87 + h], [.1, -.12, 0, 0], [.1, .13, 0, 0], [.03, g * .7, 1.63 + h], 0, { um });
    },
    /* Pause: sitzt auf einer Kiste, der Becher kommt ab und zu zum Mund */
    sitzt(z) {
      const t = z.zeit + zufall(z.keim, 3) * 40, h = Math.sin(t * 1.4) * .006, k = (t % 11) / 11, tr = sanft((k - .1) / .1) * (1 - sanft((k - .28) / .1)), um = Math.sin(t * .24) * .55 * (1 - tr);
      return knochen([-.08, 0, .5], [.05 + .02 * tr, 0, 1.05 + h], [.3, -.16, .56], [misch(.32, .2, tr), misch(.14, .05, tr), misch(.62, 1.17, tr)], [.42, -.14, 0, 0], [.46, .15, 0, 0], [.09 - .03 * tr, 0, 1.27 + h], 0, { um, becher: 1, kiste: 1 });
    },
    /* Schlaf: liegt im Bett, die Decke hebt und senkt sich */
    liegt(z) { const h = Math.sin((z.zeit + zufall(z.keim, 3) * 40) * 1.1) * .012; return knochen([0, 0, .52], [-.5, 0, .54 + h], [-.06, -.27, .55], [-.06, .27, .55], [.88, -.11, .6, -1.2], [.88, .11, .6, -1.2], [-.8, 0, .6], 0, { bett: 1 + h }); },
    arbeitet(z) { return (WERK[z.werkzeug] || WERK.schaufel)(z, z.zeit + zufall(z.keim, 4) * 20); },
  };
  /* Kurve durch feste Stellen: [[zeit, wert…], …], weich dazwischen, am Ende wieder am Anfang */
  const kurve = (K, u) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] <= u) i++; const a = K[i], b = K[i + 1], m = sanft((u - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => misch(v, b[j + 1], m)); };
  L.kurve = kurve;
  const WERK = {
    /* Schaufel: einstechen, heben, werfen, zurück. Werte: Blattspitze v, r, z ; Rücken vor ; Hüfte hoch */
    schaufel(z, t) {
      const [bv, br, bz, rv, hz] = kurve([[0, .8, .1, .02, .34, .76], [.16, .98, .1, 0, .42, .72], [.24, .98, .1, 0, .42, .72], [.48, .72, .3, .5, .16, .82], [.6, .62, .95, .74, .1, .84], [.68, .62, 1, .68, .1, .84], [1, .8, .1, .02, .34, .76]], (t / 2.9) % 1);
      const sc = [rv, .02, hz + Math.sqrt(.56 * .56 - rv * rv * .8)], G = [rv * .5 - .12, -.02, hz + .3], n = Math.hypot(bv - G[0], br - G[1], bz - G[2]), p = m => [misch(G[0], bv, m / n), misch(G[1], br, m / n), misch(G[2], bz, m / n)];
      return knochen([0, 0, hz], sc, p(.62), p(.08), [.34, -.2, 0, 0], [-.06, .2, 0, .1], [sc[0] + .1, .02, sc[2] + .19], 0, { stiel: [p(0), p(n - .2)], blatt: [p(n - .22), p(n)] });
    },
    /* Schrauber: beide Hände an der Maschine auf der Schiene ; sie zittert, während sie dreht, und wandert zur nächsten Schwelle */
    schrauber(z, t) {
      const u = (t / 6) % 1, an = sanft((u - .1) / .04) * (1 - sanft((u - .62) / .05)), zi = Math.sin(t * 96) * .006 * an, heb = .16 * sanft((u - .66) / .1) * (1 - sanft((u - .9) / .1)), m = .62 + zi, hz = .8;
      return knochen([0, 0, hz], [.2, 0, 1.32 + zi], [m - .04, -.2, .84 + heb + zi], [m - .04, .2, .84 + heb + zi], [.2, -.2, 0, 0], [-.06, .2, 0, .1], [.32, 0, 1.52 + zi * .5], 0, { maschine: [m, heb + zi, t * 18 * an, an] });
    },
    /* Sicherungsposten: steht, schaut die Strecke hinauf und hinunter, hebt die Fahne */
    fahne(z, t) {
      const u = (t / 12) % 1, h = sanft((u - .55) / .07) * (1 - sanft((u - .82) / .07)), um = Math.sin(t * .6) * 1.15 * (1 - h), w = Math.sin(t * 5) * .06 * h, a = Math.sin(t * 1.5) * .006;
      return knochen([0, 0, .85], [.01, 0, 1.41 + a], [.07, -.24, .87], [misch(.1, .2, h), misch(.26, .34, h) + w, misch(.88, 1.86, h)], [.1, -.13, 0, 0], [.1, .14, 0, 0], [.03, 0, 1.63 + a], 0, { um, fahne: [misch(-.5, .55, h), h, t] });
    },
    /* Tablet: liest und tippt */
    tablet(z, t) {
      const tip = Math.max(0, Math.sin(t * 5.2)) * .05 * (Math.sin(t * .7) > -.3 ? 1 : 0), a = Math.sin(t * 1.5) * .005;
      return knochen([0, 0, .85], [.02, 0, 1.41 + a], [.3, -.1, 1.1], [.28 + tip * .4, .06, 1.14 + tip], [.1, -.12, 0, 0], [.1, .12, 0, 0], [.07, 0, 1.61 + a], 0, { um: Math.sin(t * .3) * .12, tafel: [.33, -.02, 1.13] });
    },
  };
  L.HALTUNGEN = Object.keys(HALTUNG); L.WERKZEUGE = Object.keys(WERK);
  const TEILE = ['hu', 'sch', 'kopf', 'bl', 'br', 'al', 'ar'], mitte = (a, b, m) => typeof b[0] === 'number' ? b.map((v, i) => misch(a[i], v, m)) : b.map((v, i) => mitte(a[i], v, m));
  /* anlaufen und stehen bleiben: Wer langsam ist, steht schon halb ; bei Tempo 0 ist Gehen genau Stehen, darum gibt es dazwischen keinen Ruck */
  const gehen = HALTUNG.geht; HALTUNG.geht = z => { const a = sanft(z.tempo * 2.2), g = gehen(z); if (a >= 1) return g; const s = HALTUNG.steht(z); for (const k of TEILE) g[k] = mitte(s[k], g[k], a); g.dreh *= a; g.um = s.um * (1 - a); return g; };
  L.gelenke = z => {
    const jetzt = (HALTUNG[z.haltung] || HALTUNG.steht)(z), m = z.vorher && z.vorher !== z.haltung ? sanft(z.misch == null ? 1 : z.misch) : 1; if (m >= 1) return Object.assign(jetzt, { m: 1 });
    const alt = (HALTUNG[z.vorher] || HALTUNG.steht)(z), J = { alt, m, neu: jetzt, um: misch(alt.um || 0, jetzt.um || 0, m), dreh: misch(alt.dreh, jetzt.dreh, m) };
    for (const k of TEILE) J[k] = mitte(alt[k], jetzt[k], m);
    /* das Gerät gehört zu einer der beiden Haltungen: es bleibt in der Hand und blendet aus oder ein */
    for (const q of [alt, jetzt]) for (const k of ['stiel', 'blatt', 'maschine', 'fahne', 'tafel', 'becher', 'kiste', 'bett']) if (q[k] && !J[k]) { J[k] = q[k]; J['a_' + k] = alt[k] && jetzt[k] ? 1 : q === alt ? 1 - m : m; }
    return J;
  };
  const HAUT = ['#e9b48f', '#d79b75', '#a8714e', '#f0c4a4', '#7c5138'], HAAR = ['#2a211c', '#4a3526', '#7a5a3c', '#1b1a1d', '#8d8478'];
  /* z.farbe: Jacke. helm = Warnweste mit Helm, sonst Alltag */
  L.mensch = (c, z, Li, helm) => {
    Li = Object.assign({}, Li, { nacht: Li.nacht * .74 });   /* nachts bleibt ein Mensch zu erkennen */
    const m = L.MASS[z.art] * z.sz, R = L.rahmen(z.x, z.y, z.blick, m), J = L.gelenke(z), k = z.keim % 12, haut = HAUT[Math.floor(zufall(k, 5) * 5)], haar = HAAR[Math.floor(zufall(k, 6) * 5)], hose = helm ? '#2b3746' : ['#34404f', '#3d3a44', '#2c3a4d'][Math.floor(zufall(k, 7) * 3)], jacke = z.farbe || (helm ? '#f2803a' : ['#8fa3b5', '#b9a688', '#7f8fa8', '#a9b2b8'][Math.floor(zufall(k, 8) * 4)]), P = q => R.p(q[0], q[1], q[2]);
    c.lineCap = c.lineJoin = 'round';
    /* Schatten: derselbe Körper, auf den Boden gelegt ; dazu ein weicher Fleck unter den Füßen */
    const o = P([J.hu[0], J.hu[1], 0]); c.fillStyle = `rgba(3,12,20,${misch(.3, .42, Li.nacht)})`; c.beginPath(); c.ellipse(o[0], o[1], .34 * m, .17 * m, 0, 0, PI2); c.fill();
    if (Li.ss > .01) { const s = q => R.sch(q[0], q[1], q[2], Li), zug = K => { K.forEach((q, i) => { const p = s(q); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); }; c.beginPath(); zug([J.bl[0], J.bl[1], J.bl[2]]); zug([J.br[0], J.br[1], J.br[2]]); zug([J.hu, J.sch]); zug([J.sch, J.kopf]); zug(J.al); zug(J.ar); c.strokeStyle = `rgba(3,12,20,${Li.ss})`; c.lineWidth = .17 * m; c.stroke(); }
    const st = (K, w, f) => { c.beginPath(); K.forEach((q, i) => { const p = P(q); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.lineWidth = w * m; c.strokeStyle = f; c.stroke(); };
    const T = [], tu = (q, f) => T.push([R.t(q[0], q[1], q[2]), f]), seite = s => .93 + .12 * klemm(R.hell(0, s, 0, Li) - .74, -.2, .2) * 4;
    const bein = (b, s) => tu([(b[0][0] + b[1][0]) / 2, b[1][1], .2], () => { const h = seite(s); st([b[2], b[3]], .1, ton('#1a1f27', h, Li)); st([b[0], b[1]], .19, ton(hose, h, Li)); st([b[1], b[2]], .145, ton(hose, h * .94, Li)); if (helm && m * z.k > 13) { const q = [misch(b[1][0], b[2][0], .5), misch(b[1][1], b[2][1], .5), misch(b[1][2], b[2][2], .5)], q2 = [misch(b[1][0], b[2][0], .66), misch(b[1][1], b[2][1], .66), misch(b[1][2], b[2][2], .66)]; c.lineCap = 'butt'; st([q, q2], .155, ton('#dfe6ea', 1.02 + .5 * Li.nacht, Li)); c.lineCap = 'round'; } });
    const arm = (a, s) => tu([a[1][0], a[1][1] + s * .1, a[1][2]], () => { const h = seite(s); st([a[0], a[1]], .13, ton(jacke, h, Li)); st([a[1], a[2]], .11, ton(jacke, h * .95, Li)); st([a[2], a[2]], .1, ton(helm ? '#3a4450' : haut, 1, Li)); });
    bein(J.bl, -1); bein(J.br, 1); arm(J.al, -1); arm(J.ar, 1);
    tu([(J.hu[0] + J.sch[0]) / 2, (J.hu[1] + J.sch[1]) / 2, 1.1], () => {
      const d = J.dreh, q = (g, b, dr) => [P([g[0] + dr * b, g[1] - b, g[2]]), P([g[0] - dr * b, g[1] + b, g[2]])], [a, b] = q(J.sch, .15, d), [e, f] = q(J.hu, .1, -d * .6);
      const v = c.createLinearGradient(a[0], a[1], b[0] + .01, b[1]), h = R.hell(.3, 0, .3, Li); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(f[0], f[1]); c.lineTo(e[0], e[1]); c.closePath(); v.addColorStop(0, ton(jacke, h * seite(-1), Li)); v.addColorStop(1, ton(jacke, h * seite(1), Li)); c.fillStyle = c.strokeStyle = v; c.lineWidth = .16 * m; c.stroke(); c.fill();
      if (helm && m * z.k > 13) { const w = (u, o2) => [misch(a[0], e[0], u) + (a[0] - b[0]) * o2, misch(a[1], e[1], u) + (a[1] - b[1]) * o2], w2 = (u, o2) => [misch(b[0], f[0], u) - (a[0] - b[0]) * o2, misch(b[1], f[1], u) - (a[1] - b[1]) * o2]; c.lineCap = 'butt'; c.strokeStyle = ton('#eef3f5', 1.04 + .6 * Li.nacht, Li); c.lineWidth = .055 * m; for (const u of [.5, .78]) { const p = w(u, .16), r = w2(u, .16); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(r[0], r[1]); c.stroke(); } c.lineCap = 'round'; }
    });
    tu([J.kopf[0], J.kopf[1], J.kopf[2] + .1], () => {
      const p = P(J.kopf), r = .118 * m, w = z.blick + (J.um || 0), G = L.rahmen(p[0], p[1], w, m), n = P([J.sch[0], J.sch[1], J.sch[2] + .03]); c.beginPath(); c.moveTo(n[0], n[1]); c.lineTo(p[0], p[1]); c.lineWidth = .1 * m; c.strokeStyle = ton(haut, .82, Li); c.stroke();
      c.beginPath(); c.arc(p[0], p[1], r, 0, PI2); c.fillStyle = ton(haut, 1, Li); c.fill();
      /* Haar und Helm sitzen am Kopf, das Gesicht schaut nach vorn: der Blick dreht beides mit */
      const vorn = G.sicht(1, 0, 0), h = G.p(-.03, 0, .025), g = G.p(.05, 0, -.03); c.fillStyle = ton(helm ? '#f4f1e8' : haar, 1, Li); c.beginPath(); c.arc(h[0], h[1], r * 1.06, 0, PI2); c.fill();
      if (vorn > -.35) { c.save(); c.beginPath(); c.arc(p[0], p[1], r * 1.02, 0, PI2); c.clip(); c.beginPath(); c.ellipse(g[0], g[1] + r * .12, r * .8, r * .92, 0, 0, PI2); c.fillStyle = ton(haut, 1, Li); c.fill(); c.restore(); }
      if (helm) { const o = G.p(-.01, 0, .05); c.fillStyle = ton('#f4f1e8', 1, Li); c.beginPath(); c.ellipse(o[0], o[1], r * 1.12, r * 1.02, 0, Math.PI * .98, PI2 * 1.01); c.fill(); const b = [G.p(.2, -.05, .045), G.p(.2, .05, .045), G.p(.08, .12, .05), G.p(-.1, .12, .05), G.p(-.15, 0, .05), G.p(-.1, -.12, .05), G.p(.08, -.12, .05)]; c.fillStyle = c.strokeStyle = ton('#e4e0d4', .97, Li); c.beginPath(); b.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); c.lineWidth = .02 * m; c.stroke(); c.fillStyle = ton('#f4f1e8', 1, Li); c.beginPath(); c.ellipse(o[0], o[1] + r * .1, r * 1.02, r * 1.06, 0, Math.PI, PI2); c.fill(); }
    });
    /* Geräte */
    const mit = (n, q, f) => J[n] && tu(q, () => { const a = J['a_' + n]; c.save(); if (a != null) c.globalAlpha *= a; f(J[n]); c.restore(); });
    if (J.stiel) { const b = J.stiel, q = [misch(b[0][0], b[1][0], .6), misch(b[0][1], b[1][1], .6), .9]; mit('stiel', q, () => { st(b, .045, ton('#b98a55', 1, Li)); st(J.blatt, .17, ton('#aab6bf', 1, Li)); }); }
    mit('maschine', J.maschine ? [J.maschine[0], 0, .7] : 0, ([v, h, w, an]) => { st([[v, 0, .06 + h], [v, 0, .3 + h]], .07, ton('#c9d1d6', 1, Li)); st([[v, 0, .34 + h], [v, 0, .62 + h]], .24, ton('#e8b23a', 1, Li)); st([[v - .04, -.21, .84 + h], [v - .04, .21, .84 + h]], .045, ton('#2a313a', 1, Li)); st([[v, 0, .62 + h], [v - .04, 0, .84 + h]], .045, ton('#2a313a', 1, Li)); const q = R.p(v, 0, .1 + h); c.beginPath(); c.ellipse(q[0], q[1], .1 * m, .05 * m, 0, w, w + 4); c.lineWidth = .03 * m; c.strokeStyle = ton('#eef3f5', 1, Li, .4 + .5 * an); c.stroke(); });
    mit('fahne', J.fahne ? [.3, .4, 1.7] : 0, ([n, h, t]) => { const a = J.ar[2], e = [a[0] + .1, a[1] + .02, a[2] + n]; st([a, e], .035, ton('#d9dfe3', 1, Li)); const w = i => Math.sin(t * 5 - i * 1.1) * .05 * (.3 + h), d = n > 0 ? -1 : 1, Q = [], U = []; for (let i = 0; i <= 5; i++) { Q.push(R.p(e[0] - i * .08, e[1] + w(i), e[2])); U.unshift(R.p(e[0] - i * .08, e[1] + w(i), e[2] + d * .32)); } L.flaeche(c, [...Q, ...U], ton('#d9483b', 1.05, Li)); });
    mit('tafel', J.tafel || 0, ([v, r, h]) => { const q = [R.p(v - .06, r - .15, h - .05), R.p(v - .06, r + .15, h - .05), R.p(v + .07, r + .15, h + .07), R.p(v + .07, r - .15, h + .07)]; L.flaeche(c, q, ton('#1c2530', 1, Li)); c.lineWidth = .02 * m; c.strokeStyle = `rgba(170,215,235,${.45 + .4 * Li.nacht})`; c.stroke(); });
    if (J.becher) { const a = J.ar[2]; mit('becher', [a[0] + .1, a[1] + .05, a[2]], () => st([[a[0] + .05, a[1], a[2] - .02], [a[0] + .05, a[1], a[2] + .09]], .075, ton('#e9e2d2', 1, Li))); }
    if (J.kiste) mit('kiste', [-.4, 0, -.6], () => L.quader(c, R, Li, -.33, .13, -.27, .27, 0, .4, '#8a7a63'));
    if (J.bett) { mit('bett', [-3, 0, -3], () => { L.quader(c, R, Li, -1, 1.02, -.44, .44, .12, .4, '#6f665a'); L.quader(c, R, Li, -.98, 1, -.42, .42, .4, .47, '#e4e2dc'); L.quader(c, R, Li, -.95, -.62, -.3, .3, .47, .54, '#f3f1ec'); }); mit('bett', [3, 0, 3], h => L.quader(c, R, Li, -.42, 1, -.41, .41, .47, .66 * h, '#7d8ea3', .06)); }
    T.sort((a, b) => a[0] - b[0]); for (const q of T) q[1]();
  };
});
