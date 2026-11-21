// ============================================================
//  r363.7 · MA-PLAN — wohin die LN-Zeile des Plan-Schirms führt
//  (maPlanSchirm.jsx MaLnZeile ; App.jsx MA → zuSchichtImPlan).
// ============================================================
import { gleicherName } from "../../lib/format.js";
import { weekEinsaetze } from "../../lib/woche.js"; import { sakraMaIdAn } from "../../lib/sakraMaId.js";   // n°148

/** Wohin die LN-Zeile führt : Woche, Block und Tag der Schicht ohne LN
 *  (dieselbe Karte, auf der der Knopf « LN hochladen » liegt). */
export function lnZiel(weeks, f, name) {
  if (!f || !Array.isArray(weeks)) return null;
  const wi = weeks.findIndex((w) => w && w.tag === f.weekTag);
  if (wi < 0) return null; if (f.block != null && sakraMaIdAn()) return { wi, block: f.block, tag: f.tag };   // n°148 (clé AUS) : l'entrée est déjà celle de la personne (maId) — son Kasten, pas le premier homonyme
  const alle = weekEinsaetze(weeks[wi]); const e = (f.block != null && alle.find((x) => x.tag === f.tag && x.block === f.block && gleicherName(x.name, name))) || alle.find((x) => x.tag === f.tag && gleicherName(x.name, name));   // FAUTE-A2-partiels-33 (13.11) : deux Schichten le même jour — le LN manquant porte son bloc (ln/logic.js lnOffenFuerMa), le lien vise CETTE carte
  return { wi, block: e ? e.block : null, tag: f.tag };
}
