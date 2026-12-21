// ============================================================
//  T44 · ticket écran (c) de la garde mois clos (décision M3 w4il, 18.11).
//
//  Sous `lohn:monat_zu_conf2_durchfuehrung_1118` (garde SERVEUR, 20261118140000),
//  une écriture de `state:durchfuehrung` dans un mois clos est refusée en 42501,
//  MOTIF OU PAS : un mois clos ne change que par la réouverture officielle.
//  L'écran, lui, demandait encore « Korrektur … — Grund ist Pflicht » : on
//  tapait un motif pour un geste que le serveur refuse de toute façon.
//
//  CLÉ NEUVE, ÉTEINTE : `ui:monat_zu_klartext_1119`.
//   AUS (absente, autre valeur, carte illisible) : l'écran d'aujourd'hui.
//   AN, ET la garde serveur AN : avant le motif, l'écran dit le refus du
//     serveur, mot pour mot — « Monat <AAAA-MM> ist abgeschlossen — zuerst den
//     Monat wieder öffnen » — et n'écrit rien.
//   AN, garde serveur AUS : rien ne change (le serveur accepte encore une
//     correction motivée ; l'écran ne refuse pas à sa place).
//  Interface seule : aucune porte, aucun calcul, aucune migration.
//  Fiche : docs/schalter/ui-monat-zu-klartext-1119.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const MONAT_ZU_KLARTEXT = "ui:monat_zu_klartext_1119";
export const MONAT_ZU_SERVER = "lohn:monat_zu_conf2_durchfuehrung_1118";

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function monatZuKlartextAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(MONAT_ZU_KLARTEXT) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function monatZuKlartextSetzen(an) { forciert = an == null ? null : !!an; }

/** La phrase du serveur (migration 20261118140000, l.148 et l.196), mot pour mot. */
export function monatZuSatz(monat) {
  return `Monat ${String(monat || "").slice(0, 7)} ist abgeschlossen — zuerst den Monat wieder öffnen`;
}

/** Le refus à dire AVANT le motif, ou "" (rien ne change). `monat` : « AAAA-MM »
 *  ou un jour ISO ; à n'appeler que pour un mois que l'écran sait CLOS. */
export function monatZuVorab(monat) {
  const m = String(monat || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(m)) return "";
  if (!monatZuKlartextAn()) return "";
  let server;
  try { server = schalterAn(MONAT_ZU_SERVER) === true; } catch { server = false; }
  return server ? monatZuSatz(m) : "";
}
