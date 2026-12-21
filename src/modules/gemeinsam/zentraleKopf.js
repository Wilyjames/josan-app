// ============================================================
//  13.11.2026 · T32 (M3.css37b) — LE KOPF DES ZENTRALEN QUI N'EN AVAIENT PAS.
//
//  Six Zentralen (Fuhrpark, Verwaltung, Lohn, Statistik, LN, Dokumentation)
//  s'ouvraient sans <ModulKopf> : pas de titre de Ressort, pas d'état en une
//  phrase (« 3 von 8 erledigt »). Ici, l'interrupteur et la phrase ; chaque
//  Zentrale donne SES chiffres, déjà comptés (ModulKopf ne compte rien).
//
//  Interrupteur `read_from["ui:zentrale_kopf"] = "an"`, STANDARD AUS :
//  AUS, aucune Zentrale ne rend de kopf (l'app d'aujourd'hui à l'identique).
//  Fiche : docs/schalter/ui-zentrale-kopf.md
//  Banc : src/modules/gemeinsam/__tests__/t32-zentrale-kopf.test.jsx
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { tt } from "../../i18n.js";

export const ZENTRALE_KOPF_SCHALTER = "ui:zentrale_kopf";

/** Le seul lecteur de l'interrupteur (standard AUS). */
export function zentraleKopfAn() {
  try { return schalterAn(ZENTRALE_KOPF_SCHALTER) === true; } catch { return false; }
}

const zahl = (x) => (x == null || x === "" || typeof x === "boolean" || !Number.isFinite(+x) || +x < 0 ? null : Math.floor(+x));

/** « 3 von 8 erledigt » ; rien (« ») si un chiffre manque ou si le total est 0 et rien n'est fait. */
export function vonSatz(teil, ganz, wort = "erledigt") {
  const a = zahl(teil), b = zahl(ganz);
  if (a == null || b == null || b === 0 || a > b) return "";
  return `${a} ${tt("von")} ${b} ${tt(wort)}`;
}

/** La pastille : { wert, label } seulement pour un chiffre lu. */
export function kennzahl(wert, label) {
  const w = zahl(wert);
  return w == null ? null : { wert: String(w), label };
}
