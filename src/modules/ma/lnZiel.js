// ============================================================
//  r363.7 · MA-PLAN — wohin die LN-Zeile des Plan-Schirms führt
//  (maPlanSchirm.jsx MaLnZeile ; App.jsx MA → zuSchichtImPlan).
// ============================================================
import { gleicherName } from "../../lib/format.js";
import { weekEinsaetze } from "../../lib/woche.js";

/** Wohin die LN-Zeile führt : Woche, Block und Tag der Schicht ohne LN
 *  (dieselbe Karte, auf der der Knopf « LN hochladen » liegt). */
export function lnZiel(weeks, f, name) {
  if (!f || !Array.isArray(weeks)) return null;
  const wi = weeks.findIndex((w) => w && w.tag === f.weekTag);
  if (wi < 0) return null;
  // FAUTE-A2-partiels-33 (audit 13.11) : deux Schichten le même jour → la carte de CETTE Schicht (bloc, sinon
  // Baustelle et Funktion, sinon celle sans LN), plus la première venue.
  const zuMir = weekEinsaetze(weeks[wi]).filter((x) => x.tag === f.tag && gleicherName(x.name, name));
  const e = (f.block != null && zuMir.find((x) => x.block === f.block))
    || zuMir.find((x) => (f.baustelle == null || x.baustelle === f.baustelle) && (f.funktion == null || x.funktion === f.funktion) && !x.ln)
    || zuMir.find((x) => !x.ln) || zuMir[0];
  return { wi, block: e ? e.block : null, tag: f.tag };
}
