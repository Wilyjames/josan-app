// ============================================================
//  V2 · C2-AUDIT-04-05 (compte 2, 19.12.2026) · ausfuehrung/tauschVerlauf.js — L'ÉCHANGE EN QUATRE ÉTAPES (concept 4.1,
//  ligne « Planning » : « Distinguer accord, inscription effective au plan, confirmation au salarié et résultat »).
//  `wirkung.js` tauschStand (aktiviert, NON modifié) s'arrête à « eingetragen » ; ce fichier AJOUTE les deux étapes qui
//  suivent. Chaque étape n'est atteinte que si la précédente l'est : jamais une confirmation sans inscription, jamais un
//  résultat sans confirmation. Un plan changé après l'accord impose une nouvelle vérification (même règle que tauschStand).
//  Clé concept:v2_audit_04_05_1219 (AUS) : aucun fichier de l'app n'importe ce moteur. PUR.
// ============================================================
import { tauschStand } from "./wirkung.js";

export const TAUSCH_SCHRITTE = Object.freeze(["zustimmung", "eingetragen", "bestaetigt", "ergebnis"]);
export const TAUSCH_TEXT = Object.freeze({
  offen: "Noch nicht genehmigt.",
  zustimmung: "Akzeptiert · einzutragen.",
  eingetragen: "Im Plan eingetragen · Bestätigung an die Mitarbeiter offen.",
  bestaetigt: "Den Mitarbeitern bestätigt · Ergebnis offen.",
  ergebnis: "Schichten wie getauscht geleistet.",
  ergebnis_nein: "Bestätigt, aber nicht wie getauscht geleistet.",
});

/**
 * @param o.akzeptiert, o.imPlan, o.planVersionBeiAnnahme, o.planVersionJetzt : comme wirkung.js tauschStand
 * @param o.bestaetigt  les DEUX Mitarbeiter ont reçu la confirmation (true) ; sinon false
 * @param o.geleistet   true (les deux Schichten faites comme échangées) | false (non) | null (nicht gelesen)
 * @returns { schritt, erreicht: [schritt], text, abschluss, offen: schritt|null }
 */
export function tauschVerlauf({ akzeptiert = false, imPlan = false, planVersionBeiAnnahme = null, planVersionJetzt = null,
  bestaetigt = false, geleistet = null } = {}) {
  const basis = tauschStand({ akzeptiert, imPlan, planVersionBeiAnnahme, planVersionJetzt });
  const r = (schritt, erreicht, text, offen, abschluss = false) => Object.freeze({ schritt, erreicht: Object.freeze(erreicht), text, offen, abschluss });
  if (basis.stand === "offen") return r("offen", [], TAUSCH_TEXT.offen, "zustimmung");
  if (basis.stand !== "eingetragen") return r("zustimmung", ["zustimmung"], basis.text, "eingetragen");   // akzeptiert_einzutragen | neu_pruefen
  if (bestaetigt !== true) return r("eingetragen", ["zustimmung", "eingetragen"], TAUSCH_TEXT.eingetragen, "bestaetigt");
  if (geleistet === true) return r("ergebnis", [...TAUSCH_SCHRITTE], TAUSCH_TEXT.ergebnis, null, true);
  if (geleistet === false) return r("bestaetigt", ["zustimmung", "eingetragen", "bestaetigt"], TAUSCH_TEXT.ergebnis_nein, "ergebnis");
  return r("bestaetigt", ["zustimmung", "eingetragen", "bestaetigt"], TAUSCH_TEXT.bestaetigt, "ergebnis");
}
