// =============================================================================
// T18 · les noms des objets R2 d'un jour — PUR (aucun import node:), partagé par hochladen.mjs et
// le Worker workers/sicherung (C).
// =============================================================================
/** Les deux clés d'un jour : la quotidienne, et la mensuelle du même mois. */
export function schluesselFuer(tag) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tag)) throw new Error("T18: --tag AAAA-MM-JJ erwartet");
  return { taeglich: `taeglich/josan-sicherung-${tag}.jsc`, monatlich: `monatlich/josan-sicherung-${tag.slice(0, 7)}.jsc` };
}
