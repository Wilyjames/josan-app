// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG, Los A2 — EINE GELÖSCHTE LN-ABGLEICH-VERSION KOMMT NICHT WIEDER.
//  lib/lohn.js#lnZuschlagVersionen verspricht : « einmal gespeichert, trägt die Stammdaten-Zeile `lnAbgleichRegeln` :
//  eine danach gelöschte Version kommt nicht wieder ». Niemand schrieb diese Zeile. Die einzige wirkliche Sperre war
//  « eine Regel mit herkunft ln-abgleich ist noch da » : löscht der Lohnmanager die LETZTE eingespielte Version,
//  spielt normSd beim nächsten Laden ALLE wieder ein (NZ 20–06, FZ 150 %, ÜZ) — die Löschung hielt nicht.
//  Unter dem Schalter : wer im Editor (Stammdaten › Zuschläge) eine eingespielte Version löscht, schreibt die Marke mit.
//  Schalter lohn:ln_versionen_marke_1117 (app_config.read_from = "an") ; AUS = dieselben Stammdaten wie heute.
// ============================================================
import { LN_ZUSCHLAG_MARKE } from "../../lib/lohn.js";
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";

export const LN_VERSIONEN_MARKE_SCHALTER = "lohn:ln_versionen_marke_1117";

/** `sdNeu` = die Stammdaten NACH dem Löschen ; `regel` = die gelöschte Regel. Ohne Wirkung : dasselbe Objekt. */
export function mitLnMarkeNachLoeschen(sdNeu, regel) {
  if (!sdNeu || !regel || regel.herkunft !== "ln-abgleich" || !lohnEntscheidAn(LN_VERSIONEN_MARKE_SCHALTER)) return sdNeu;
  if (sdNeu.lnAbgleichRegeln) return sdNeu;   // « eingespielt » steht schon, « aus » bleibt « aus »
  return { ...sdNeu, lnAbgleichRegeln: LN_ZUSCHLAG_MARKE };
}
