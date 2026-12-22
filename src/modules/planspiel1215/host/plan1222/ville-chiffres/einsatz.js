// ============================================================
//  PLANSPIEL 1222 · ville-chiffres — de la Schicht de l'état commun à sa place dans le plan (semaine, bloc, jour), pour ce que l'état ne porte
//  pas : l'état du LN, et deux sources qui se contredisent. Mêmes clés que kettePremium/wahrheit.js#schichtWeg. Aucun nom ne sort d'ici.
// ============================================================
import { weekEinsaetze } from "../../../../../lib/woche.js";
import { dwKey, dsKey } from "../../../../durchfuehrung/logic.js";
import { praesenzBrancheVon } from "../../../../zeitbefund/adapter.js";
import { minuteVon } from "./zeit.js";

const obj = (x) => !!x && typeof x === "object", txt = (v) => (v == null ? "" : String(v)).trim();
const LN_DA = new Set(["akzeptiert", "unterschrieben", "abgeleitet"]);
/** id de l'état commun → l'Einsatz du plan (la règle d'identité de stunde/stand.js : l'id, sinon la place). */
export function einsatzIndex(daten) {
  const je = new Map();
  for (const w of (daten && daten.weeks) || []) {
    let l; try { l = weekEinsaetze(w) || []; } catch { l = []; }
    for (const e of l) { if (!e) continue; const n = txt(e.name), id = txt(e.id), tag = e.weekTag || w.tag; je.set(id && !(n && id.includes(n)) ? id : `${tag}_${e.block}_${e.tag}_${e.pi}`, { e, weekTag: tag, week: w }); }
  }
  return je;
}
export const lnStandVon = (daten, index) => (s) => { const x = index.get(s.id), r = x && obj(daten.lnState) ? daten.lnState[`${x.weekTag}|${x.e.block}|${x.e.tag}`] : null; return obj(r) ? txt(r.st) || null : null; };

/** L'état du LN et la minute de son dernier changement (`ts`, la même date que lit conceptReste/totzeit.js). */
export const lnVon = (daten, index) => (s) => { const x = index.get(s.id), r = x && daten && obj(daten.lnState) ? daten.lnState[`${x.weekTag}|${x.e.block}|${x.e.tag}`] : null; return obj(r) ? { st: txt(r.st) || null, am: minuteVon(r.ts) } : null; };

/** Deux sources, deux réponses contraires sur la même Schicht : [{ s, a: { quelle, wert }, b: { quelle, wert } }]. */
export function widersprueche(stand, daten, index) {
  const W = daten && daten.wahr, aus = []; if (!obj(W)) return aus;
  const ln = lnStandVon(daten, index);
  for (const s of stand.schichten) {
    const x = s.gezaehlt ? index.get(s.id) : null; if (!x) continue;
    const d = obj(W.durch) ? W.durch[dwKey(x.weekTag, x.e.name)] : null, st = obj(d) && obj(d.schichten) && obj(d.schichten[dsKey(x.e)]) ? txt(d.schichten[dsKey(x.e)].st) : "";
    if (st !== "durchgefuehrt" && st !== "nicht_durchgefuehrt") continue;
    const da = obj(W.anwesen) ? praesenzBrancheVon(W.anwesen[x.e.id]).status : "offen", a = { quelle: "Durchführung", wert: st === "durchgefuehrt" ? "durchgeführt" : "nicht durchgeführt" };
    if (st === "durchgefuehrt" && da === "abwesend") aus.push({ s, a, b: { quelle: "Anwesenheit", wert: "nicht anwesend" } });
    else if (st === "nicht_durchgefuehrt" && da === "anwesend") aus.push({ s, a, b: { quelle: "Anwesenheit", wert: "anwesend" } });
    else if (st === "nicht_durchgefuehrt" && LN_DA.has(ln(s))) aus.push({ s, a, b: { quelle: "Leistungsnachweis", wert: "liegt vor" } });
  }
  return aus;
}
