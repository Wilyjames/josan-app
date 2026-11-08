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
  const e = weekEinsaetze(weeks[wi]).find((x) => x.tag === f.tag && gleicherName(x.name, name));
  return { wi, block: e ? e.block : null, tag: f.tag };
}
