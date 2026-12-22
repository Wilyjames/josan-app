// ============================================================
//  Planspiel · PLAN 1222 (clé planspiel:plan_konzept_1222) — LA PLACE DES ÉTIQUETTES de la ville, fonction pure (ni DOM, ni horloge).
//  Clé AUS : jamais appelée (p3-karte.js garde l'écart d'hier).
//  liste (la plus importante d'abord) : [{ id, stellen: [{ lg, ax, ay }], formen: [{ w, h }], muss }]
//    stellen : les places possibles autour du bâtiment, la préférée d'abord ; preis = son éloignement (0 = tout près) ; lg = le côté (o oben, u unten, l links, r rechts), v = décalée le long de ce côté (part de la largeur)
//    formen  : les tailles possibles, la plus complète d'abord (la dernière : le signe seul)
//    ab      : la première forme essayée (téléphone : les gares commencent par l'essentiel, chacune garde sa valeur)
//    muss    : jamais retirée tant qu'une place existe, même sur un bâtiment voisin
//  o : { schirm: { l, o, r, u }, hart: [boîtes interdites], weich: [{ id, n, l, o, r, u }] bâtiments à laisser voir (n = leur poids : une gare pèse plus), luft }
//  → Map id → { stelle, form } ou null (aucune place : l'étiquette attend qu'on approche). Deux étiquettes ne se touchent jamais.
// ============================================================
(() => {
  const PL = window.PL;
  const kasten = (s, f) => { const l = s.lg === "l" ? s.ax - f.w : s.lg === "r" ? s.ax : s.ax - f.w * (0.5 - (s.v || 0)), o = s.lg === "o" ? s.ay - f.h : s.lg === "u" ? s.ay : s.ay - f.h / 2; return { l, o, r: l + f.w, u: o + f.h }; };
  const trifft = (a, b, luft) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > -luft && Math.min(a.u, b.u) - Math.max(a.o, b.o) > -luft;
  PL.platzKasten = kasten;
  PL.platzWaehlen = (liste, { schirm, hart = [], weich = [], luft = 0 }) => {
    const gesetzt = [], aus = new Map();
    for (const e of liste) {
      let wahl = null;
      for (let f = e.ab || 0; f < e.formen.length && !wahl; f += 1) {
        let best = null;
        for (let s = 0; s < e.stellen.length; s += 1) {
          const b = kasten(e.stellen[s], e.formen[f]);
          if (b.l < schirm.l || b.o < schirm.o || b.r > schirm.r || b.u > schirm.u) continue;
          if (hart.some((x) => trifft(b, x, 0)) || gesetzt.some((x) => trifft(b, x, luft))) continue;
          const n = weich.reduce((a, x) => a + (x.id !== e.id && trifft(b, x, 0) ? x.n || 1 : 0), 0);
          const preis = n + (e.stellen[s].preis || 0);   // un bâtiment voisin caché coûte 1 ; s'éloigner coûte aussi
          if (!best || preis < best.preis) best = { n, preis, stelle: s, form: f, b };
          if (preis === 0) break;
        }
        // sur un bâtiment voisin : seulement une étiquette importante, ou les deux formes les plus courtes (un nom vaut mieux qu'un signe)
        if (best && (best.n === 0 || e.muss || f >= e.formen.length - 2)) wahl = best;
      }
      if (wahl) gesetzt.push(wahl.b);
      aus.set(e.id, wahl ? { stelle: wahl.stelle, form: wahl.form } : null);
    }
    return aus;
  };
})();
