// ============================================================
//  24.12.2026 · Lohn-Lektüre (Los 4) — DIE FESTSTELLUNG « NICHT DURCHGEFÜHRT » LESEN.
//  Schlüssel `kraftstoff:nicht_durchgefuehrt_lesen_1224` (AUS). Fiche : docs/schalter/kraftstoff-nicht-durchgefuehrt-lesen-1224.md.
//
//  Die Durchführung schreibt `st` unter dwKey (Name über namensSchluessel) ; gelesen wurde `status` unter dem Namen wie
//  im Plan : nie ein Treffer. AN : derselbe Leser wie in der Durchführung (statusVon). AUS : die Lesung von gestern.
//  Die Zeile im Plan entscheidet, nicht die `maId` der Feststellung : das Board sucht sie über den Namen und nimmt bei
//  zwei gleichen Namen immer die erste Person.
// ============================================================
import { statusVon } from "../durchfuehrung/logic.js";
import { schalterAn } from "../../lib/schalterKarte.js";

export const NICHT_DURCHGEFUEHRT_SCHALTER = "kraftstoff:nicht_durchgefuehrt_lesen_1224";
export const nichtDurchgefuehrtAn = () => { try { return schalterAn(NICHT_DURCHGEFUEHRT_SCHALTER) === true; } catch { return false; } };

/** Der Rückruf für faelleHeute, für den Leitstand und die Fragen. `stand` = state:durchfuehrung. */
export function nichtDurchgefuehrtLeser(stand) {
  const neu = nichtDurchgefuehrtAn();
  return ({ tag, bi, d, pi, name }) => {
    const platz = `b${bi}:t${d}:p${pi}`;
    if (neu) return statusVon(stand, tag, name, platz) === "nicht_durchgefuehrt";
    const wk = (stand || {})[`${tag}_${name}`], rec = wk && wk.schichten && wk.schichten[platz];
    return !!(rec && rec.status === "nicht_durchgefuehrt");
  };
}
