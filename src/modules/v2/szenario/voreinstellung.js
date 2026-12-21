// ============================================================
//  V2 · SZENARIO · voreinstellung.js (compte 2, fenêtre C2-EINSTELLEN-A, lot 22, 19.12.2026) — TOUT « EINGESTELLT » (§2bis).
//  Concept 9.3 (« Écart contre P0 : Référence »), 7.9 (première échéance à risque).
//  krise.js `planeVergleichen` laisse la référence « à l'appelant » : sans elle, aucun écart n'est calculé (« nicht
//  gemessen » partout). Ce fichier AJOUTE seulement la valeur par défaut réelle et sourcée, et l'enveloppe qui l'applique.
//  Déjà réglés dans le moteur (non refaits, seulement listés) : stresstest referenz = "P0" (krise.js:123), échéance du
//  justificatif = début de la vacation (nachweis.js:64), termineAusFenster wochenende = false (neueBaustelle.js:23).
//  Aucun fichier existant n'est modifié : clé concept:v2_szenario_1216 AUS → personne n'importe ce fichier, sortie identique.
//  Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun réglage ici ne touche la paie ni les projets.
//  PUR : importe seulement ./ (pur).
// ============================================================
import { planeVergleichen } from "./krise.js";

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Chaque valeur par défaut, avec sa source (fichier:ligne du dépôt ou ligne du concept). */
export const VOREINSTELLUNG = Object.freeze({
  referenz: Object.freeze({ wert: "P0", quelle: "szenario/krise.js:123 stresstest referenz = \"P0\" ; concept 9.3 « P0 · Maintenir A et B » = Référence" }),
  frist: Object.freeze({ wert: "Beginn der Schicht", quelle: "szenario/nachweis.js:64 (bereits gesetzt) ; concept 7.9 « première échéance à risque »" }),
  wochenende: Object.freeze({ wert: false, quelle: "szenario/neueBaustelle.js:23 (bereits gesetzt)" }),
});

/** planeVergleichen avec la référence par défaut (P0) quand l'appelant n'en donne pas. Rend aussi `voreingestellt`. */
export function planeVergleichenEingestellt(plaene = [], { referenz = null } = {}) {
  const ok = !!txt(referenz);
  return { ...planeVergleichen(plaene, { referenz: ok ? referenz : VOREINSTELLUNG.referenz.wert }), voreingestellt: ok ? [] : ["referenz"] };
}
