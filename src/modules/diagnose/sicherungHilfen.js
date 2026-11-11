// ============================================================
//  REVUE diagnose-demo (11.11.2026), second tour — LES AIDES PURES DE
//  L'ÉCRAN DIAGNOSE (F05, E1, E2, E3). Fichier neuf : DiagnoseView est
//  cité par numéro de ligne, il n'y gagne aucune ligne ; ce qui se vérifie
//  au banc vit ici, sans DOM.
//  Banc : src/__tests__/rev-diagnose-demo-1111/r5-f05-hilfen.test.js
// ============================================================
import { speicherStatistik, hatSpeicherWarnung, STUFE } from "./logic.js";
import { activeLocale } from "../../i18n.js";

/** F05-1 — le Speicher de la carte, calculé sur la PHOTO du stockage que
 *  l'écran prend déjà (`schnappschuss`, refaite au seul « neu prüfen ») ; une
 *  alerte mémoire du journal élève au minimum à warn. Avant : chaque erreur
 *  arrivée pendant que l'écran est ouvert relisait tout le localStorage. */
export function speicherMitWarnung(schnappschuss, fehler) {
  const st = speicherStatistik(schnappschuss);
  if (hatSpeicherWarnung(fehler) && st.stufe === STUFE.OK) st.stufe = STUFE.WARN;
  return st;
}

/** F05-2 — « Zur Kenntnis genommen » : le bandeau ne part que si la marque
 *  est vraiment levée ; un échec se DIT (avant : promesse rejetée, bouton muet). */
export async function abbruchQuittieren(quittieren, { fertig = () => {}, melden = () => {} } = {}) {
  try { await quittieren(); }
  catch (e) { melden("Nicht möglich: " + String((e && e.message) || e)); return false; }
  fertig();
  return true;
}

/** F05-3 / E3 — un fichier de sauvegarde que le navigateur ne lit pas
 *  (supprimé entre-temps, droits, lecture interrompue) le dit, au lieu du silence. */
export const DATEI_UNLESBAR = "Die Datei konnte nicht gelesen werden.";
export function dateiFehlerMelden(leser, melden) {
  const sag = () => { try { melden(DATEI_UNLESBAR); } catch { /* le message ne casse rien */ } };
  leser.onerror = sag;
  leser.onabort = sag;
  return leser;
}

/** E1 — la date d'une photo dans les boîtes de restauration : même écriture
 *  qu'avant pour un navigateur allemand (« 16.1.2026, 00:30:00 »), mais
 *  toujours à l'heure de Berlin, et « ? » au lieu de « Invalid Date ». */
export function fotoZeit(x) {
  if (x == null || x === "") return "?";
  const d = new Date(x);
  return Number.isNaN(d.getTime()) ? "?" : d.toLocaleString(activeLocale(), { timeZone: "Europe/Berlin" });
}

/** E2 — ces contrôles ne lisent que les clés de CET appareil (localStorage),
 *  jamais le KV du serveur : hors démo, leur vert ne vaut que pour l'appareil. */
const NUR_GERAET = new Set(["demo_in_prod", "schluessel", "legacy"]);
export function geraetZusatz(pruefung, demo) {
  return !demo && NUR_GERAET.has(pruefung) ? "nur auf diesem Gerät" : "";
}
