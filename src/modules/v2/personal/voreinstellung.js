// ============================================================
//  V2 · PERSONAL · voreinstellung.js (compte 2, fenêtre C2-EINSTELLEN-A, lot 22, 19.12.2026) — TOUT « EINGESTELLT » (§2bis).
//  Concept 7.6 (personnes, qualifications, disponibilité, Sperren) et 7.3 « Une donnée obligatoire absente empêche le
//  verdict « prêt » ». Moteur AKTIVIERT : motor.js n'est pas touché, ce fichier est un VOISIN.
//  motor.js laisse `pflichtQuellen` à l'appelant (défaut : toutes les sources DONNÉES) : un appelant qui oublie une source
//  ne la rend pas obligatoire. Ce fichier AJOUTE la liste par défaut réelle (celle que le lecteur de l'app produit) et
//  l'enveloppe qui l'applique. Déjà réglés dans le moteur (non refaits) : repos 660 min (RUHE_STANDARD, motor.js:53),
//  borne 200 000 nœuds (GRENZE_KNOTEN, motor.js:54).
//  Aucun fichier existant n'est modifié : clé concept:v2_personal_1216 AUS → personne n'importe ce fichier, sortie identique.
//  Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun réglage ici ne touche la paie ni les projets.
//  PUR : importe seulement ./motor.js (pur).
// ============================================================
import { personalPruefen, RUHE_STANDARD, GRENZE_KNOTEN } from "./motor.js";

/** Chaque valeur par défaut, avec sa source (fichier:ligne du dépôt ou ligne du concept). */
export const VOREINSTELLUNG = Object.freeze({
  pflichtQuellen: Object.freeze({
    wert: Object.freeze(["Abwesenheiten", "Mitarbeiter-Dokumente", "Qualifikationen", "Schulungen", "Stammdaten", "Verfügbarkeit", "Wochenplan"]),
    quelle: "personal/lesen/quellen.js:41 (Wochenplan) + personal/lesen/personenLesen.js:50-57 (sechs Quellen) ; concept 7.6 ; concept 7.3 « Une donnée obligatoire absente empêche le verdict « prêt » »",
  }),
  ruheMinuten: Object.freeze({ wert: RUHE_STANDARD, quelle: "personal/motor.js:53 RUHE_STANDARD = ARBZG_MINUTEN.ruhe (bereits gesetzt)" }),
  grenzeKnoten: Object.freeze({ wert: GRENZE_KNOTEN, quelle: "personal/motor.js:54 GRENZE_KNOTEN (bereits gesetzt)" }),
});

/** personalPruefen avec les sources obligatoires par défaut quand l'appelant n'en donne pas. Rend aussi `voreingestellt`. */
export function personalPruefenEingestellt(eingabe = {}) {
  const e = eingabe || {};
  const ok = Array.isArray(e.pflichtQuellen);
  return { ...personalPruefen({ ...e, pflichtQuellen: ok ? e.pflichtQuellen : [...VOREINSTELLUNG.pflichtQuellen.wert] }), voreingestellt: ok ? [] : ["pflichtQuellen"] };
}
