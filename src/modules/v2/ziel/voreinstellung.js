// ============================================================
//  V2 · ZIEL · voreinstellung.js (compte 2, fenêtre C2-EINSTELLEN-A, lot 22, 19.12.2026) — TOUT « EINGESTELLT » (§2bis).
//  Concept 8.1 (mandat : « Robustesse recherchée », « Destinataires : décideur, profils chargés de confirmer les dépendances
//  et personnes autorisées à voir les montants »), 8.5 (niveau stratégique : direction), 9.4 (épreuve : un renfort se retire).
//  mandat.js laisse au mandat la robustesse et les destinataires : sans eux, aucune variante robuste et une question ouverte.
//  Ce fichier AJOUTE seulement des valeurs par défaut réelles et sourcées, et une enveloppe qui les pose dans le mandat
//  quand l'appelant n'en donne pas. Aucun fichier existant n'est modifié : clé concept:v2_ziel_1216 AUS → personne
//  n'importe ce fichier, sortie identique.
//  RESTE MANUEL : `grenzen.kostenObergrenze` (un plafond « approuvé », concept 8.1 : un montant, décidé par la direction ;
//  aucun chiffre du dépôt ne le donne — l'inventer serait interdit). Sans lui, mandat.js dit déjà « Freigabe nötig ».
//  Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun réglage ici ne touche la paie ni les projets.
//  PUR : importe seulement ./ (pur).
// ============================================================
import { mandatLesen } from "./mandat.js";
import { zielSuche } from "./varianten.js";

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Chaque valeur par défaut, avec sa source (fichier:ligne du dépôt ou ligne du concept). */
export const VOREINSTELLUNG = Object.freeze({
  entscheider: Object.freeze({ wert: "Geschäftsführung", quelle: "ziel/lesen/realZustand.js:86 empfaenger.entscheider ; concept 8.5 (niveau stratégique : direction)" }),
  bestaetiger: Object.freeze({ wert: Object.freeze(["Disposition"]), quelle: "concept 7.9 « Le justificatif de faisabilité remis à la Disposition » (elle bestätigt die Abhängigkeiten)" }),
  betraegeSehen: Object.freeze({ wert: Object.freeze(["Geschäftsführung"]), quelle: "= entscheider ; concept 8.1 « personnes autorisées à voir les montants », 8.5 (vue Geschäftsführung seulement)" }),
  robustheit: Object.freeze({ wert: "jede externe Verstärkung sagt einzeln ab", quelle: "concept 9.4 Zeilen 1 und 4 (E-A se retire, S1 devient indisponible) ; ziel/mandat.js:56 Beispiel « eine Verstärkung sagt ab »" }),
  kostenObergrenze: Object.freeze({ wert: null, quelle: "manuell: Freigabe der Geschäftsführung (concept 8.1 « plafonds approuvés ») — kein Betrag im Haus gemessen" }),
});

const W = (k) => VOREINSTELLUNG[k].wert;

/** Les perturbations par défaut : une par ressource de levier « verstaerkung », dans l'ordre des ids. */
export function standardStoerungen(zustand = {}) {
  const ids = [...new Set((Array.isArray(zustand.ressourcen) ? zustand.ressourcen : [])
    .filter((r) => r && r.eigenschaften && txt(r.eigenschaften.hebel) === "verstaerkung").map((r) => txt(r.id)).filter(Boolean))].sort();
  return ids.map((id) => Object.freeze({ id: `absage:${id}`, art: "ressource_weg", ids: Object.freeze([id]), text: `Verstärkung ${id} sagt ab` }));
}

/**
 * Le mandat complété : robustesse et destinataires par défaut quand l'appelant n'en donne pas. Un champ donné reste tel quel.
 * @returns { mandat, voreingestellt: [schluessel] }
 */
export function mandatVoreinstellen(m = {}, zustand = {}) {
  const v = [];
  const mandat = { ...(m || {}) };
  const rob = Array.isArray(mandat.robustheit) ? mandat.robustheit.filter((s) => s && txt(s.id)) : [];
  if (!rob.length) {
    const s = standardStoerungen(zustand);
    if (s.length) { mandat.robustheit = s; v.push("robustheit"); }
  }
  const em = { ...(mandat.empfaenger || {}) };
  if (!txt(em.entscheider)) { em.entscheider = W("entscheider"); v.push("entscheider"); }
  if (!Array.isArray(em.bestaetiger) || !em.bestaetiger.length) { em.bestaetiger = [...W("bestaetiger")]; v.push("bestaetiger"); }
  if (!Array.isArray(em.betraegeSehen) || !em.betraegeSehen.length) { em.betraegeSehen = [...W("betraegeSehen")]; v.push("betraegeSehen"); }
  mandat.empfaenger = em;
  return { mandat, voreingestellt: v };
}

/** mandatLesen sur le mandat complété ; rend aussi `voreingestellt`. */
export function mandatLesenEingestellt(m = {}, zustand = {}) {
  const { mandat, voreingestellt } = mandatVoreinstellen(m, zustand);
  return { ...mandatLesen(mandat, zustand), voreingestellt };
}

/** zielSuche sur le mandat complété ; rend aussi `voreingestellt`.
 *  C2-ROUGES-ESSAI-2 (I86) : `suche` = la recherche reçue (défaut zielSuche, sortie identique), comme strategie/gewinn/probe/rahmen :
 *  l'appelant d'écran passe `sucheFuer()` (haus/hausSchalter.js, clé concept:v2_ziel_haus_1219) — mêmes règles dans les deux sens (8.1). */
export function zielSucheEingestellt(m = {}, zustand = {}, o = {}, suche = zielSuche) {
  const { mandat, voreingestellt } = mandatVoreinstellen(m, zustand);
  return { ...suche(mandat, zustand, o), voreingestellt };
}
