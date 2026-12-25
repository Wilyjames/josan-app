// 25.12.2026 · A4 (Ordre du Chef : « changer les dates pour voir les changements dans chaque module ») — die gewählte Woche in Unterkunft.
// `wf` kommt aus useWochenFilter (kraftstoff/kopfWoche1225.js) : in der laufenden Woche ist nichts gefiltert.
import { berlinTagPlus } from "../../lib/dates.js";
const grenzen = (wf) => [wf.kopf.montag, berlinTagPlus(wf.kopf.montag, 6)];
/** Ein Zeitraum { von, bis } berührt die gewählte Woche ; ohne Ende läuft er weiter. PUR. */
export function spanneInWoche(wf, z) {
  if (!wf || !wf.an) return true; const [mo, so] = grenzen(wf), von = String((z && z.von) || "").slice(0, 10), bis = String((z && z.bis) || "").slice(0, 10);
  return (!von || von <= so) && (!bis || bis >= mo);
}
/** Ein Fall mit einzelnen Tagen hat einen Tag in der gewählten Woche. PUR. */
export function inWoche(wf, tage) { if (!wf || !wf.an) return true; const [mo, so] = grenzen(wf); return (tage || []).some((t) => { const d = String(t).slice(0, 10); return d >= mo && d <= so; }); }
