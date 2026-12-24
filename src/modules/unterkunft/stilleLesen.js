// ============================================================
//  UNTERKUNFT · « RESERVIERT, NOCH NICHT MITGETEILT », LA LECTURE SEULE (24.12.2026, sortie de stilleBetten.js).
//  Une feuille sans import : les calculs des Workers la lisent (schichtKern.js → nurIch1219.js). Dans le même fichier que l'envoi, qui charge le
//  magasin, elle amenait toute l'app dans chaque Worker : 3 558 fichiers au lieu de 254, un cercle entre deux Workers, et la construction tombait.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : []);

/** Les maisons sans les séjours pas encore annoncés : ce que la personne peut lire. Rien de muet → la même liste. */
export function ohneStille(unterkuenfte) {
  if (!L(unterkuenfte).some((u) => L(u && u.belegungen).some((b) => b && b.still))) return unterkuenfte;
  return unterkuenfte.map((u) => (L(u && u.belegungen).some((b) => b && b.still) ? { ...u, belegungen: u.belegungen.filter((b) => !(b && b.still)) } : u));
}
