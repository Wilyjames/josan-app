// ============================================================
//  V2 · GESTES DE L'EN-TÊTE DE LA LAGE (concept 10.2 : « [Voir les vacations] [Vérifier la cause] [Comparer les options] » ;
//  audit QUELLEN, lot L2). PUR. Le cas visé par les deux gestes : le premier Einsatz NON prêt de la liste (la liste est
//  déjà rangée blockiert → fragil → bereit, puis par urgence : ansicht/lage/modell.js `einsatzListe`).
//  Aucun cas non prêt → pas de cible : le geste est inactif et dit pourquoi (rien d'inventé).
// ============================================================
/** → { id, grund } : `id` du cas visé, ou null avec la raison (allemand). */
export function gestenZiel(eintraege = []) {
  const l = Array.isArray(eintraege) ? eintraege : [];
  const v = l.find((x) => x && x.zustand && x.zustand !== "bereit");
  if (v) return { id: v.id, grund: null };
  return { id: null, grund: l.length ? "Alle Einsätze in diesem Umfang sind bereit." : "Kein Einsatz in diesem Umfang." };
}
