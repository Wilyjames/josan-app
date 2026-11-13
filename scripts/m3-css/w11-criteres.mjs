// =============================================================================
//  M3.css-finir · 12.11.2026 — CRITÈRES VERTS des deux mesures navigateur de W11 (chat-sticky), en fonctions PURES.
//  Elles ne mesurent rien : elles jugent la sortie des instruments (sticky-peinture.mjs, sonde.mjs + messen.js).
//  Elles sont testées sans navigateur (w11-criteres.test.js : un cas vert, et chaque condition violée → rouge).
//  Source des critères : RAPPORT-m3-css-chat-cls-1112.md §B.5 (20 cases sur 20) et §B.8 (sticky-transparent 100 → 0).
// =============================================================================

/** sticky-peinture.json → { vert, raisons[] }. Attendu : `attendues` cases (10 largeurs × 2 thèmes par défaut). */
export function stickyVert(cas, { attendues = 20 } = {}) {
  const r = [];
  if (!Array.isArray(cas)) return { vert: false, raisons: ["sortie illisible (pas un tableau)"] };
  if (cas.length !== attendues) r.push(`cases : ${cas.length} au lieu de ${attendues}`);
  for (const c of cas) {
    const k = `${c.largeur}/${c.theme}`;
    if (c.err || c.erreur) { r.push(`${k} : erreur ${c.err || c.erreur}`); continue; }
    if (!c.ouvreur || !c.ouvreur.trouve) r.push(`${k} : ouvreur « Neue Nachricht » non trouvé`);
    // (1) la pile : aucun élément d'arrière-plan visible au-dessus du premier fond opaque, aucun texte
    const pile = Array.isArray(c.pile) ? c.pile : [];
    if (!pile.length) r.push(`${k} : pile vide (aucun point de texte mesuré)`);
    for (const p of pile) if (p.derriereVisible || p.derriereAvecTexte) r.push(`${k} : pile, ${p.derriereVisible} élément(s) derrière visibles, ${p.derriereAvecTexte} avec texte`);
    // (2) les pixels : zones de texte IDENTIQUES ; le témoin d'arrière-plan CHANGE (sinon la case est nulle)
    const zones = Array.isArray(c.zones) ? c.zones : [];
    const texte = zones.filter((z) => !z.temoin), temoins = zones.filter((z) => z.temoin);
    if (!texte.length) r.push(`${k} : aucune zone de texte photographiée`);
    if (texte.some((z) => !z.identique)) r.push(`${k} : ${texte.filter((z) => !z.identique).length} zone(s) de texte changent — le fond passe à travers`);
    if (!temoins.length) r.push(`${k} : pas de témoin d'arrière-plan`);
    else if (temoins.some((z) => z.identique)) r.push(`${k} : témoin d'arrière-plan inchangé — case NULLE`);
    // (3) la vraie bande collante .mx-sh-h : épinglée, pixels identiques, témoin dessous qui change
    const b = c.bandeCollante || {};
    if (b.note || b.epinglee === undefined) r.push(`${k} : bande collante non mesurée (${b.note || "absente"})`);
    else {
      if (!b.epinglee) r.push(`${k} : bande .mx-sh-h non épinglée`);
      if (!b.bandeIdentique) r.push(`${k} : bande .mx-sh-h change — le contenu passe à travers`);
      if (!b.TEMOIN_sousLaBande_change) r.push(`${k} : témoin sous la bande inchangé — case NULLE`);
    }
  }
  return { vert: r.length === 0, raisons: r };
}

/** Le nom d'une case : écran et onglet (la sonde écrit `view` et `pfad`). */
const nom = (l) => [l.view, l.pfad].filter(Boolean).join(" › ");
const ECRANS_MA = [/neue-nachricht/, /antraege-belege/, /urlaub-beantragen/];
/** lignes JSONL de la sonde (profil ma) → { vert, total, parEcran, raisons[] }. Attendu : sticky-transparent = 0, les 3 écrans mesurés. */
export function maVert(lignes) {
  const r = [], parEcran = {};
  const ma = lignes.filter((l) => l && l.profil === "ma");
  if (!ma.length) return { vert: false, total: null, parEcran, raisons: ["aucune ligne du profil ma"] };
  let total = 0;
  for (const l of ma) {
    const n = Array.isArray(l.sticky) ? l.sticky.length : 0;
    total += n;
    if (n) parEcran[nom(l)] = (parEcran[nom(l)] || 0) + n;
  }
  if (total) r.push(`sticky-transparent : ${total} (attendu 0) — ${Object.entries(parEcran).map(([v, n]) => `${v} ${n}`).join(", ")}`);
  for (const re of ECRANS_MA) if (!ma.some((l) => re.test(nom(l)) && !l.fehler && !l.err && !l.erreur)) r.push(`écran ${re.source} jamais mesuré — la mesure ne prouve rien`);
  return { vert: r.length === 0, total, parEcran, raisons: r };
}
