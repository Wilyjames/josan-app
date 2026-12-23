// 23.12.2026 · MA-3 — wann « nicht geladen » gilt, und mit welchen Worten (gezeigt von NichtGeladen.jsx).
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { freiUngewiss } from "../../lib/planUngelesen.js"; import { usePlanUngelesen } from "../../lib/planUngelesenHaken.js";
import { DEMO, istGlobalDemo, istTeamModus } from "../../lib/storage.js";

export const NICHT_GELADEN = Object.freeze({
  tank: "Deine Tankanfragen und dein Konto konnten gerade nicht geladen werden.",
  material: "Dein Material konnte gerade nicht geladen werden. Es kann trotzdem etwas bei dir sein.",
  lohn: "Deine Lohnabrechnungen konnten gerade nicht geladen werden.",
  nachweise: "Deine Nachweise konnten gerade nicht geladen werden.",
  verfuegbarkeit: "Deine Verfügbarkeit konnte gerade nicht geladen werden. Du kannst sie ändern, sobald sie da ist.",
});
/** Statt einer Zahl, die niemand gelesen hat. */
export const STRICH = "–";

/** Die Lohnabrechnungen kommen über eine eigene Tür : `null` heißt « ich weiß es nicht » (nur mit Server). */
export function lohnStand(vomServer, anzahl) {
  if (anzahl > 0 || Array.isArray(vomServer) || DEMO || istGlobalDemo() || !istTeamModus()) return "da";
  return vomServer === undefined ? "laedt" : "fehlt";
}

/** Verfügbarkeit : nicht gelesen → keine Tage zeigen, nichts antippen (sonst ginge der alte Eintrag verloren). */
export const verfNichtGeladen = (verf, maId) => !!leseFehlerFuer(["state:verf"]) && !((verf || {})[maId]);

/** Keine Schicht zu sehen — aber ist der Tag wirklich frei ? true : Plan oder Bestätigungen nicht gelesen. */
export function useFreiUngewiss(weeks, datum) { usePlanUngelesen(); return freiUngewiss(weeks, datum); }
