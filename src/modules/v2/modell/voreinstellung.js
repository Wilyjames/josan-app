// ============================================================
//  V2 · MODELL · voreinstellung.js (compte 2, fenêtre C2-EINSTELLEN-A, lot 22, 19.12.2026) — TOUT « EINGESTELLT » (§2bis).
//  Concept 6.2 (second axe : « fraîche, vieillissante, périmée… »), 13.1 (horizon « Prochaines 24 h »), 6.6/11 (récurrence).
//  messung.js `frische` et entscheidung.js `wiederkehr` laissent leurs seuils « à l'appelant » (frischMin, veraltetMin,
//  fensterMin) : sans eux, « unbekannt » ou aucune fenêtre. Ce fichier AJOUTE seulement des valeurs par défaut réelles et
//  sourcées, et des enveloppes qui les appliquent quand l'appelant n'en donne pas. Aucun fichier existant n'est modifié :
//  clé concept:v2_modell_1218 AUS → personne n'importe ce fichier, sortie identique.
//  Les sources ne sont pas importées (elles tirent l'app) : le banc relit leur TEXTE et échoue si une valeur y change.
//  Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun réglage ici ne touche la paie ni les projets.
//  PUR : importe seulement ./ (pur).
// ============================================================
import { frische } from "./messung.js";
import { wiederkehr } from "./entscheidung.js";
import { rechtzeitig } from "./ressourcen.js";

/** Chaque valeur par défaut, avec sa source (fichier:ligne du dépôt ou ligne du concept). */
export const VOREINSTELLUNG = Object.freeze({
  frischMin: Object.freeze({ wert: 30, quelle: "zwillingRegler/conceptReste/frische.js:22 REGELKREIS_FRISCH_MIN = 30 (Ist nach 30 Min. nicht mehr sicher) ; concept 6.2" }),
  veraltetMin: Object.freeze({ wert: 24 * 60, quelle: "zwillingRegler/stundenKette.js:115 FRISCH_STUNDEN = 24 (Q1 #66 « veraltet ab 24 Std. ») ; concept 13.1 « Prochaines 24 h »" }),
  wiederkehrFensterMin: Object.freeze({ wert: 28 * 24 * 60, quelle: "koordination/logic.js:2396 WIEDERKEHR_TAGE = 28 (vier Wochen) ; concept 11 Qualitätsmanagement « Récurrence des écarts »" }),
  vorbereitungMin: Object.freeze({ wert: 0, quelle: "modell/ressourcen.js:103 Standard des Motors (bereits gesetzt) — keine Vorbereitungszeit im Haus gemessen" }),
});

const W = (k) => VOREINSTELLUNG[k].wert;
const ganz = (n) => Number.isInteger(n) && n >= 0;

/** frische avec les seuils par défaut (≤ 30 Min. frisch, < 24 Std. alternd, sinon veraltet). Rend { stufe, voreingestellt }. */
export function frischeEingestellt(o = {}) {
  const v = [];
  const frischMin = ganz(o.frischMin) ? o.frischMin : (v.push("frischMin"), W("frischMin"));
  const veraltetMin = ganz(o.veraltetMin) ? o.veraltetMin : (v.push("veraltetMin"), W("veraltetMin"));
  return { stufe: frische({ ...o, frischMin, veraltetMin }), voreingestellt: v };
}

/** wiederkehr avec la fenêtre de quatre semaines par défaut. Sans `jetzt`, la fenêtre ne s'applique pas (comme avant). */
export function wiederkehrEingestellt(ereignisse = [], { fensterMin = null, jetzt = null } = {}) {
  const ok = ganz(fensterMin);
  return { liste: wiederkehr(ereignisse, { fensterMin: ok ? fensterMin : W("wiederkehrFensterMin"), jetzt }), voreingestellt: ok ? [] : ["wiederkehrFensterMin"] };
}

/** rechtzeitig avec la préparation par défaut (0, déjà celle du moteur) : rend aussi `voreingestellt`. */
export function rechtzeitigEingestellt(o = {}) {
  const ok = ganz(o.vorbereitungMin);
  return { ...rechtzeitig({ ...o, vorbereitungMin: ok ? o.vorbereitungMin : W("vorbereitungMin") }), voreingestellt: ok ? [] : ["vorbereitungMin"] };
}
