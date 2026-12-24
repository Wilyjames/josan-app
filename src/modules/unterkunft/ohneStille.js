// Seul et pur, exprès : les écrans et les lecteurs partagés (maHeute/nurIch1219.js, zwillingMa/quellen.js) le prennent en statique.
// Dans stilleBetten.js, qui charge le dépôt, il tirait tout l'Unterkunft dans ces modules et dans les Worker : `vite build` passait de 6 à plus de 13 Go et était tué (train 34, 24.12.2026).
const L = (x) => (Array.isArray(x) ? x : []);

/** Les maisons sans les séjours pas encore annoncés : ce que la personne peut lire. Rien de muet → la même liste. */
export function ohneStille(unterkuenfte) {
  if (!L(unterkuenfte).some((u) => L(u && u.belegungen).some((b) => b && b.still))) return unterkuenfte;
  return unterkuenfte.map((u) => (L(u && u.belegungen).some((b) => b && b.still) ? { ...u, belegungen: u.belegungen.filter((b) => !(b && b.still)) } : u));
}
