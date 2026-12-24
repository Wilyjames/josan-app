// UNTERKUNFT · was die Person von stillen Betten sieht. Rein, ohne Import : auch die Lohnrechnung (nurIch1219) liest es, und sie darf die Datenschicht nicht erreichen.
const L = (x) => (Array.isArray(x) ? x : []);

/** Les maisons sans les séjours pas encore annoncés : ce que la personne peut lire. Rien de muet → la même liste. */
export function ohneStille(unterkuenfte) {
  if (!L(unterkuenfte).some((u) => L(u && u.belegungen).some((b) => b && b.still))) return unterkuenfte;
  return unterkuenfte.map((u) => (L(u && u.belegungen).some((b) => b && b.still) ? { ...u, belegungen: u.belegungen.filter((b) => !(b && b.still)) } : u));
}
