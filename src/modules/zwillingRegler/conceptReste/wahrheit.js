// ============================================================
//  Z1 · C-reste (13.12.2026) — « ALLES ERLEDIGT » SEULEMENT SI C'EST VRAI, AUSSI DANS LE NETZ-COCKPIT (mission Z1 §4.1 :
//  « "Alles erledigt" seulement si vrai pour ce profil » ; concept ch. 15 ; clé zwilling:concept_reste_1213).
//  Hier, le Netz-Cockpit écrivait « Alles erledigt 🎉 » dès que rien n'attendait l'utilisateur — même avec des Abläufe
//  en problème, même quand une lecture avait échoué. Vrai seulement si : rien n'attend, aucun problème, aucune source
//  en échec. Pur.
// ============================================================
export function netzAllesErledigtWahr(sicht) {
  if (!sicht || typeof sicht !== "object") return false;
  const z = sicht.zahlen || {};
  const fehler = Array.isArray(sicht.fehler) ? sicht.fehler.length : 0;
  return (Number(z.warten) || 0) === 0 && (Number(z.probleme) || 0) === 0 && fehler === 0;
}
