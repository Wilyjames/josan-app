// ============================================================
//  Planspiel · PLAN 1222 (clé planspiel:plan_konzept_1222) — LA PLACE DES ÉTIQUETTES de la ville, fonction pure (ni DOM, ni horloge).
//  Clé AUS : jamais appelée (p3-karte.js garde l'écart d'hier).
//  liste (la plus importante d'abord) : [{ id, stellen: [{ lg, ax, ay }], formen: [{ w, h }], muss }]
//    stellen : les places possibles autour du bâtiment, la préférée d'abord ; preis = son éloignement (0 = tout près) ; lg = le côté (o oben, u unten, l links, r rechts), v = décalée le long de ce côté (part de la largeur)
//    formen  : les tailles possibles, la plus complète d'abord (la dernière : le signe seul)
//    ab      : la première forme essayée (téléphone : les gares commencent par l'essentiel, chacune garde sa valeur)
//    pflicht : jamais absente (gares, ponts, anneau) : si la place manque, elle passe devant, en version courte ; fest : garde son rang
//    muss    : jamais retirée tant qu'une place existe, même sur un bâtiment voisin
//  o : { schirm: { l, o, r, u }, hart: [boîtes interdites], weich: [{ id, n, l, o, r, u }] bâtiments à laisser voir (n = leur poids : une gare pèse plus), luft }
//  → Map id → { stelle, form } ou null (aucune place : l'étiquette attend qu'on approche). Deux étiquettes ne se touchent jamais.
// ============================================================
(() => {
  const PL = window.PL;
  const kasten = (s, f) => { const l = s.lg === "l" ? s.ax - f.w : s.lg === "r" ? s.ax : s.ax - f.w * (0.5 - (s.v || 0)), o = s.lg === "o" ? s.ay - f.h : s.lg === "u" ? s.ay : s.ay - f.h / 2; return { l, o, r: l + f.w, u: o + f.h }; };
  const trifft = (a, b, luft) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > -luft && Math.min(a.u, b.u) - Math.max(a.o, b.o) > -luft;
  PL.platzKasten = kasten;
  PL.platzWaehlen = (liste, o) => {
    // chaque tour met devant une étiquette obligatoire restée sans place, mais derrière celles qui priment (`fest` : 2 = l'Engpass et le
    // choix, 1 = la tour). Place très rare (téléphone, carte d'accueil ouverte), par paliers : ① tout prime ; ② la tour se raccourcit ;
    // ③ l'Engpass dit nom et perte, les autres leur signe ; ④ plus rien ne prime. Le premier palier où personne ne manque est pris.
    // `mind` : la forme la plus courte qui dit encore le nom ; un signe seul ne suffit qu'au palier ④
    let aus = null, rest = Infinity; const lager = new Map();   // ce qui ne dépend pas des autres étiquettes n'est compté qu'une fois
    for (const [stufe, knapp] of [[1, 2], [2, 2], [2, 1], [3, 1]]) {
      const vorn = new Map(), da = liste.map((e) => (knapp === 1 && e.fest === 2 ? { ...e, ab: Math.max(e.ab || 0, Math.min(1, e.formen.length - 1)) } : e)), fest = (e) => (e.fest || 0) >= stufe;
      const lauf = () => einmal([...da.filter(fest), ...vorn.values(), ...da.filter((e) => !fest(e) && !vorn.has(e.id))], o, lager); let W = lauf();
      const ohne = (e) => e.pflicht && !W.get(e.id), nurZeichen = (e) => e.pflicht && e.mind != null && !!W.get(e.id) && W.get(e.id).form > e.mind, fehlt = () => da.filter((e) => ohne(e) || (stufe < 3 && nurZeichen(e)));
      for (let n = 0; n < 12; n += 1) { const F = fehlt().filter((e) => !vorn.has(e.id) && !fest(e)); if (!F.length) break; F.forEach((e) => vorn.set(e.id, { ...e, muss: true, ab: Math.max(0, e.mind != null && stufe < 3 ? e.mind : e.formen.length - knapp) })); W = lauf(); }
      const m = da.filter(ohne).length * 100 + da.filter(nurZeichen).length; if (m < rest) { rest = m; aus = W; } if (!m) break;
    }
    return aus;
  };
  const einmal = (liste, { schirm, hart = [], weich = [], luft = 0 }, lager) => {
    const gesetzt = [], aus = new Map();
    for (const e of liste) {
      let wahl = null;
      for (let f = e.ab || 0; f < e.formen.length && !wahl; f += 1) {
        let P = lager.get(`${e.id}|${f}`);
        if (!P) {   // les places libres de cette forme, la moins chère d'abord (à prix égal : l'ordre donné)
          P = []; lager.set(`${e.id}|${f}`, P);
          for (let s = 0; s < e.stellen.length; s += 1) {
            const b = kasten(e.stellen[s], e.formen[f]);
            if (b.l < schirm.l || b.o < schirm.o || b.r > schirm.r || b.u > schirm.u || hart.some((x) => trifft(b, x, 0))) continue;
            const n = weich.reduce((a, x) => a + (x.id !== e.id && trifft(b, x, 0) ? x.n || 1 : 0), 0);
            P.push({ n, preis: n + (e.stellen[s].preis || 0), stelle: s, form: f, b });   // un bâtiment voisin caché coûte 1 ; s'éloigner coûte aussi
          }
          P.sort((p, q) => p.preis - q.preis || p.stelle - q.stelle);
        }
        const best = P.find((p) => !gesetzt.some((x) => trifft(p.b, x, luft))) || null;
        // sur un bâtiment voisin : seulement une étiquette importante, ou les deux formes les plus courtes (un nom vaut mieux qu'un signe)
        if (best && (best.n === 0 || e.muss || f >= e.formen.length - 2)) wahl = best;
      }
      if (wahl) gesetzt.push(wahl.b);
      aus.set(e.id, wahl ? { stelle: wahl.stelle, form: wahl.form } : null);
    }
    return aus;
  };
})();
