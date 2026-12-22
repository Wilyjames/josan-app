// PLANSPIEL 1222 · bild/ — la géométrie de l'artère (pure). Coordonnées (long, quer) : en largeur sur l'ordinateur, en hauteur au téléphone.
// `zellen` : [{ a0, a1 }] l'étendue de chaque maillon le long de la voie ; `fluss` : modell.js#flussVon ; `q0` : le bord fixe ; `dicke` : l'épaisseur du plein.
const R = (x) => Math.round(x * 10) / 10;
export function arterie({ zellen, fluss, q0, dicke, hoch = false, ende }) {
  const voll = fluss.reduce((m, f) => Math.max(m, f.lebt || 0, f.vorher || 0), 0) || null;
  const P = (a, q) => (hoch ? `${R(q)} ${R(a)}` : `${R(a)} ${R(q)}`), d = (h) => (h && voll ? (h / voll) * dicke : 0);
  if (!voll && zellen.length === fluss.length) { const a = zellen[0].a0, c = zellen[zellen.length - 1].a1, u = q0 + dicke * 0.6; return { voll: null, baender: [{ nr: 0, art: "ungelesen", d: `M${P(a, q0)}L${P(c, q0)}L${P(c, u)}L${P(a, u)}Z` }], verluste: [], soll: [], rand: fluss.map(() => u) }; }   // rien de lu : le lit vide
  if (!voll || zellen.length !== fluss.length) return { voll: null, baender: [], verluste: [], soll: [], rand: [] };
  const ueb = zellen.map((z) => Math.min(z.a1 - z.a0, 120) * 0.22);
  // une bande continue entre deux épaisseurs, maillon par maillon ; on coupe où la lecture s'arrête (pas lu = contour seul)
  const band = (i, von, bis, art) => {
    const z = zellen[i], u = i ? ueb[i] : 0, vor = i ? i - 1 : i;
    const o0 = q0 + d(von(fluss[vor], i ? "nach" : "in")), o1 = q0 + d(von(fluss[i], "in")), u0 = q0 + d(bis(fluss[vor], "nach")), u1 = q0 + d(bis(fluss[i], "in"));
    const a = z.a0 - (i ? 0.6 : 0), b = z.a0 + u, c = z.a1, m = (a + b) / 2;
    return { nr: fluss[i].nr, art, d: `M${P(a, i ? o0 : o1)}C${P(m, i ? o0 : o1)} ${P(m, o1)} ${P(b, o1)}L${P(c, o1)}L${P(c, u1)}L${P(b, u1)}C${P(m, u1)} ${P(m, i ? u0 : u1)} ${P(a, i ? u0 : u1)}Z` };
  };
  const baender = [];
  fluss.forEach((f, i) => {
    if (f.lebt == null) return;
    const ist = (x) => (x.ist == null ? x.lebt : x.ist) || 0;
    if (f.gelesen) { if (ist(f) > 0) baender.push(band(i, () => 0, ist, "ist")); if (f.offen > 0 || (i && fluss[i - 1].offen > 0)) baender.push(band(i, ist, (x) => x.lebt || 0, "offen")); }
    else baender.push(band(i, () => 0, (x) => x.lebt || 0, "ungelesen"));
  });
  // ce qui se perd quitte la voie par le bord mobile, à l'entrée du maillon
  const verluste = fluss.map((f, i) => {
    if (!(f.verlust > 0) || !i) return null;
    const a = zellen[i].a0, v = Math.max(3, d(f.verlust)), oben = q0 + d(f.lebt), unten = Math.max(oben + v, q0 + d(f.vorher)), w = Math.min(ueb[i] * 1.6, 34), e = Math.max(ende, unten + 14);
    return { nr: f.nr, stunden: f.verlust, a: a + w * 0.4, q: e,
      d: `M${P(a - 2, oben)}C${P(a + w * 0.7, oben)} ${P(a + w * 0.4 + v / 2, oben + 6)} ${P(a + w * 0.4 + v / 2, e)}L${P(a + w * 0.4 - v / 2, e)}C${P(a + w * 0.4 - v / 2, unten + 4)} ${P(a + 2, unten)} ${P(a - 2, unten)}Z` };
  }).filter(Boolean);
  const soll = fluss.map((f, i) => (f.soll == null || !f.gelesen ? null : { nr: f.nr, d: `M${P(zellen[i].a0 + ueb[i], q0 + d(f.soll))}L${P(zellen[i].a1 - 3, q0 + d(f.soll))}` })).filter(Boolean);
  return { voll, baender, verluste, soll, rand: fluss.map((f) => q0 + d(f.lebt)) };
}
/** Un trait doux entre deux points, avec un départ et une arrivée verticaux (`senkrecht`) ou horizontaux. */
export function bogen(a, b, senkrecht = true) {
  const k = 0.5; if (senkrecht) { const m = a.y + (b.y - a.y) * k; return `M${R(a.x)} ${R(a.y)}C${R(a.x)} ${R(m)} ${R(b.x)} ${R(m)} ${R(b.x)} ${R(b.y)}`; }
  const m = a.x + (b.x - a.x) * k; return `M${R(a.x)} ${R(a.y)}C${R(m)} ${R(a.y)} ${R(m)} ${R(b.y)} ${R(b.x)} ${R(b.y)}`;
}
