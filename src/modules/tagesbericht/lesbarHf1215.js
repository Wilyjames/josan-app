// ============================================================
//  HOTFIX 15.12 (hotfix:lesbar_1215) — (e) la carte de l'autopilote (Cockpit) : une permission n'est pas une exécution.
//  Le compteur vient de netz_automatik_heute() : actions `ausgefuehrt` du Motor et propositions `automatisch` — une trace
//  existe pour chacune ; « erledigt » promettait un problème résolu. Affichage seul ; AUS : rien n'est appelé.
//  (La partie « Alles erledigt » hors Leitstand est à AUTO-KOMM : src/lib/lesbarErledigt1215.js.)
// ============================================================
export const AUTOPILOT_LESBAR = Object.freeze({
  satz: "Eingestellt: Das Netz darf von allein handeln – nur deine eigenen Entscheidungen, neue noch nicht geprüfte Abläufe und laufende Einsprüche warten auf dich.",
  erledigt: "Heute automatisch ausgeführt (laut Protokoll)",
});
