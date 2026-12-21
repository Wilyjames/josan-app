// ============================================================
//  T30 (12.11.2026) — DIE REGELN DES KNOPFS « ERNEUT LADEN » AUF DEM LEEREN
//  PLAN-SCHIRM (App.jsx:3092-3093). Ohne JSX, damit sie ohne DOM prüfbar sind
//  (und damit `PlanLeerNeuLaden.jsx` nur seinen Schirmteil ausführt).
//
//  WARUM NEU LADEN UND NICHT NACHLESEN : `data` wird NUR vom Start gebaut
//  (App.jsx:1527, `useEffect(…,[])`). Die Nachlesung (`frischLesen` →
//  `refresh`) schreibt jedes Mal `setData(d=>d?{…}:d)` (App.jsx:1754-1756) :
//  ist `data` null, bleibt es null — eine gezielte Nachlesung baut den Plan
//  von diesem Schirm aus NICHT. Die Seite neu zu laden lässt den Start noch
//  einmal laufen ; das ist hier die einzige Tür.
//
//  HILFE OHNE NETZ : dieser Schirm kehrt VOR `OfflineLeiste` zurück
//  (App.jsx:3089 gegen 3150), und `NetzBand` lebt nur in der Schale vor `App`
//  (AuthGate.jsx:1050). Kein Band sagt hier also die Trennung — der Satz unter
//  dem Knopf tut es, in einfachem Deutsch. Die Regel n°117 (« ein einziges
//  Band sagt den Netzstand ») bleibt unberührt : hier ist kein Band.
//
//  SCHALTER : `read_from["ui:plan_leer_neu_laden"] = "an"` (app_config).
//  Fehlt er — Standard, und der Stand der Prod — zeigt das Stück NICHTS.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

/** Der Schalter dieses Schirmstücks (AUS, solange er fehlt). */
export const PLAN_LEER_SCHALTER = "ui:plan_leer_neu_laden";

/** Ist der Schalter an ? Eine gefallene Lesung zählt als AUS. */
export function planLeerAn() {
  try { return schalterAn(PLAN_LEER_SCHALTER) === true; } catch { return false; }
}

/** Ist dieses Gerät gerade ohne Netz ? (`navigator.onLine === false`, wie lib/files.js) */
export function planLeerOhneNetz() {
  try { return typeof navigator !== "undefined" && !!navigator && navigator.onLine === false; } catch { return false; }
}

/** Der Satz unter dem Knopf — einfaches Deutsch, ein Satz pro Fall. */
export function planLeerHinweis(ohneNetz) {
  return ohneNetz
    ? "Du bist gerade offline. Der Plan liegt auf dem Server. Verbinde dich mit WLAN oder mobilen Daten und lade dann erneut."
    : "Der Plan liegt auf dem Server. Hier kannst du ihn noch einmal holen.";
}

/** Die Tür : die Seite neu laden (der Start baut `data` wieder auf). */
export function planLeerTuer(fenster = (typeof window !== "undefined" ? window : null)) {
  try { if (fenster && fenster.location && typeof fenster.location.reload === "function") fenster.location.reload(); }
  catch { /* ohne Fenster nichts zu tun */ }
}
