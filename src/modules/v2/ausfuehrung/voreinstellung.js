// ============================================================
//  V2 · AUSFÜHRUNG · voreinstellung.js (compte 2, fenêtre C2-EINSTELLEN-B, lot 23, 18.12.2026) — TOUT « EINGESTELLT » (§2bis).
//  Concept 14.6 (ce qui est autorisé pour chaque geste). Le moteur (tore.js) laisse les niveaux `stufen` « à l'appelant » :
//  sans eux, chaque geste répond « Stufe nicht gelesen ». Ce fichier AJOUTE seulement le niveau par défaut de la maison,
//  celui que le serveur applique déjà quand rien n'est réglé : 2 (« Josan schlägt vor »). Un défaut ne donne donc JAMAIS
//  plus d'autonomie : le mode reste « vorschlag », seule la raison est dite. Délai d'opposition : EINSPRUCH_MINUTEN (24 Std.),
//  déjà posé dans tore.js:35. Aucun fichier existant n'est modifié : moteur aktiviert, clé concept:v2_ausfuehrung_1216 AUS →
//  personne n'importe ce fichier, sortie identique.
//  Lohn/Projekte : manuell, auf Wunsch des Chefs — la paie reste « verboten » (tore.js), Geld/Lexoffice restent humains.
//  PUR : importe ./tore.js et ../autonomie/zulaessigkeit.js.
// ============================================================
import { autopilotLage, torPruefen, AUTOPILOT_DOMAENEN, EINSPRUCH_MINUTEN } from "./tore.js";
import { STANDARD_STUFE, STANDARD_STUFE_REAL, REAL_STANDARD_SCHLUESSEL } from "../autonomie/zulaessigkeit.js";

export const VOREINSTELLUNG = Object.freeze({
  stufe: Object.freeze({ wert: STANDARD_STUFE._sonst, quelle: "autonomie/zulaessigkeit.js:40 STANDARD_STUFE { _sonst: 2 } = serveur coalesce(…, 2) (zwilling_selbst_stufe_mit)" }),
  einspruchMinuten: Object.freeze({ wert: EINSPRUCH_MINUTEN, quelle: "ausfuehrung/tore.js:35 EINSPRUCH_MINUTEN = 24 Std." }),
});

const lesbar = (s) => !!s && typeof s === "object";

/** Paquet 2 (planspiel:eingestellt_real_1221 AN dans la carte) : le défaut est 4 ; AUS : 2. */
export const standardWert = (karte = null) => (karte && typeof karte === "object" && karte[REAL_STANDARD_SCHLUESSEL] === "an" ? STANDARD_STUFE_REAL._sonst : VOREINSTELLUNG.stufe.wert);

/** Les niveaux par domaine : ceux lus, sinon le défaut (2 ; 4 sous la clé du paquet 2). */
export function stufenEingestellt(stufen = null, karte = null) {
  const standard = standardWert(karte);
  const out = {};
  for (const d of AUTOPILOT_DOMAENEN) {
    const n = lesbar(stufen) ? stufen[d] : undefined;
    out[d] = Number.isInteger(n) && n >= 1 && n <= 5 ? n : standard;
  }
  return out;
}

/** autopilotLage avec les niveaux par défaut quand ils ne sont pas lus. Rend aussi `voreingestellt`. */
export function autopilotLageEingestellt({ karte = {}, stufen = null } = {}) {
  return { ...autopilotLage({ karte, stufen: stufenEingestellt(stufen, karte) }), voreingestellt: lesbar(stufen) ? [] : ["stufen"] };
}

/** torPruefen avec les niveaux par défaut quand ils ne sont pas lus. Les clés, le droit et les protections restent ceux de tore.js. */
export function torPruefenEingestellt(op, lage = {}, o = {}) {
  const L = lage && typeof lage === "object" ? lage : {};
  return { ...torPruefen(op, { ...L, stufen: stufenEingestellt(L.stufen, L.karte) }, o), voreingestellt: lesbar(L.stufen) ? [] : ["stufen"] };
}
