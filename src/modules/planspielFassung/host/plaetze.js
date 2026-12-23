// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — LES MAISONS NEUVES SOUS LES ANCIENS FÄLLE (C2-PLAN-BILD, 23.12.2026). PUR.
//  À la réouverture, les maisons (D1) sont relues bien avant le reste. Mais D2 et D3 désignent personnes, chantiers et choses par leur RANG dans D1 : une ville
//  neuve posée telle quelle sous d'anciens Fälle montrerait la mauvaise chose.
//  Ici, la ville neuve reprend les rangs de l'ancienne ; ce qui est nouveau vient après. Une chose se reconnaît comme dans la page (teile/e1-direkt.js, SL.obj) :
//  figure, nom, sous-titre ; plusieurs fois la même : dans l'ordre, et seulement si leur nombre n'a pas changé.
//  Une seule chose, personne ou Baustelle d'avant introuvable, un Raum ou une colonne qui a changé, une forme inconnue : null. L'ancienne ville reste alors entière jusqu'à la fin du passage.
// ============================================================
/** Tout ce que D1 contient ; ce qui porte un rang de `o` est traité plus bas. Un champ nouveau : null, jusqu'à ce que quelqu'un dise s'il porte des rangs. */
export const D1_FELDER = Object.freeze(['bauStand', 'o', 'n', 'h', 'def', 'bs', 'ma', 'fz', 'achseBs', 'achseMa', 'bahn', 'bruecke', 'ng'])
const dingName = (x) => `${x.a}|${x.n}|${x.u}`, anfang = (alt, neu) => alt.length <= neu.length && alt.every((x, i) => x.n === neu[i].n)
const gleich = (a, b, f) => a.length === b.length && a.every((x, i) => f(x) === f(b[i]))   // Räume und Achsen: die Fälle nennen sie nach ihrer Nummer

/** @returns la ville neuve, aux rangs de l'ancienne, ou null */
export function aufAltePlaetze(alt, neu) {
  if (!alt || !neu || !Array.isArray(alt.o) || !Array.isArray(neu.o) || !Object.keys(neu).every((k) => D1_FELDER.includes(k))) return null
  if (!anfang(alt.bs, neu.bs) || !anfang(alt.ma, neu.ma)) return null
  if (!['achseBs', 'achseMa'].every((k) => gleich(alt[k], neu[k], (x) => x[0])) || !Object.entries(alt.h).every(([k, x]) => neu.h[k] && gleich(x.r, neu.h[k].r, (q) => q.n))) return null
  const stapel = new Map(); neu.o.forEach((x, i) => { const k = dingName(x); if (!stapel.has(k)) stapel.set(k, []); stapel.get(k).push(i) })
  const zahl = new Map(); for (const x of alt.o) { const k = dingName(x); zahl.set(k, (zahl.get(k) || 0) + 1) }
  for (const [k, n] of zahl) { const da = stapel.get(k); if (!da || (n === 1 ? da.length !== 1 : da.length !== n)) return null }
  const von = alt.o.map((x) => stapel.get(dingName(x)).shift()), drin = new Set(von); neu.o.forEach((_, i) => { if (!drin.has(i)) von.push(i) })   // Platz → Rang in `neu`
  if (von.every((x, i) => x === i)) return neu
  const nach = new Array(von.length); von.forEach((x, i) => { nach[x] = i })
  const l = (d) => d.map((i) => nach[i]), ll = (r) => r.map(l)
  return {
    ...neu, o: von.map((i) => ({ ...neu.o[i], l: neu.o[i].l.map((x) => (typeof x === 'number' ? nach[x] : x)) })),
    h: Object.fromEntries(Object.entries(neu.h).map(([k, x]) => [k, { ...x, r: x.r.map((q) => ({ ...q, d: l(q.d) })) }])),
    bs: neu.bs.map((x) => ({ ...x, r: ll(x.r) })), ma: neu.ma.map((x) => ({ ...x, r: ll(x.r) })), fz: neu.fz.map((x) => ({ ...x, i: nach[x.i] })),
    bahn: neu.bahn.map(ll), bruecke: Object.fromEntries(Object.entries(neu.bruecke).map(([k, x]) => [k, { ...x, r: ll(x.r) }])),
  }
}
