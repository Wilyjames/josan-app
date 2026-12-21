// ============================================================
//  V2 · R-C — LE COUPLAGE COMMUN DES RESSOURCES (concept 7.2 étape 6, 7.6).
//  Même algorithme que `zuteilen` de src/lib/zwilling/paar1215.js (chemins augmentants, ordre d'entrée = ordre de
//  priorité, déterministe). POURQUOI une copie : paar1215.js importe unterkunft/entscheidung.js, qui tire
//  (transitivement) src/supabase.js et src/modules/lohn/** — un moteur V2 doit rester pur (CONTRAT §1) et ne pas
//  toucher la paie (CONTRAT §3). La règle est la même ; R-A/REPRISE pourra la remonter dans kern.
//  PUR.
// ============================================================

/**
 * `plaetze` : Map(slot → nombre de places) ; `kandidaten` : Map(demandeur → [slots]) dans l'ordre de priorité.
 * Un chemin augmentant ne désaffecte jamais un demandeur déjà servi : traiter les demandeurs protégés d'abord
 * garantit qu'ils gardent une place (ils peuvent seulement changer de slot).
 * → Map(slot → [demandeurs]).
 */
export function zuteilen(plaetze, kandidaten) {
  const belegt = new Map([...plaetze.keys()].map((s) => [s, []]));
  const versuch = (p, besucht) => {
    for (const s of kandidaten.get(p) || []) {
      if (besucht.has(s) || !belegt.has(s)) continue;
      besucht.add(s);
      const l = belegt.get(s);
      if (l.length < (plaetze.get(s) || 0)) { l.push(p); return true; }
      for (let i = 0; i < l.length; i += 1) {
        if (versuch(l[i], besucht)) { l[i] = p; return true; }
      }
    }
    return false;
  };
  for (const p of kandidaten.keys()) versuch(p, new Set());
  return belegt;
}

/** Les groupes d'éléments liés par `kollidiert(a, b)` (union-find). → [[indices]] */
export function gruppen(liste, kollidiert) {
  const vater = liste.map((_, i) => i);
  const wurzel = (i) => (vater[i] === i ? i : (vater[i] = wurzel(vater[i])));
  for (let i = 0; i < liste.length; i += 1)
    for (let j = i + 1; j < liste.length; j += 1) if (kollidiert(liste[i], liste[j])) vater[wurzel(i)] = wurzel(j);
  const g = new Map();
  liste.forEach((_, i) => { const r = wurzel(i); if (!g.has(r)) g.set(r, []); g.get(r).push(i); });
  return [...g.values()];
}
