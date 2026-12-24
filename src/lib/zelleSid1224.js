// ============================================================
//  24.12.2026 · clé AUS `zeitbefund:abrechnung_folgt_schicht_1224` (fiche docs/schalter/zeitbefund-abrechnung-folgt-schicht-1224.md)
//  Le décompte du Lohn-Manager est rangé sous le `sid` de la Schicht ; la paie le cherchait par la PLACE du Kasten
//  (`ort.bi`), que « Duplizieren » décale sans toucher l'entrée. AN : l'Einsatz porte le sid de sa cellule (`zelleSid`) et
//  ceux de sa semaine (`wocheSids`) ; la paie cherche par le sid d'abord. Rien n'est écrit. AUS : la liste telle quelle.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { clean } from "./format.js";

export const FOLGT_SCHICHT_SCHALTER = "zeitbefund:abrechnung_folgt_schicht_1224";
export const folgtSchichtAn = () => { try { return schalterAn(FOLGT_SCHICHT_SCHALTER) === true; } catch { return false; } };
const sidDer = (b, d) => clean(b && b.days && b.days[d] && b.days[d].sid);

export function mitZelleSid(liste, week) {
  if (!folgtSchichtAn() || !week || !Array.isArray(liste)) return liste;
  const blocks = week.blocks || [], wocheSids = new Set(), mehrfach = new Set();   // un sid écrit sur deux cellules : un seul décompte, la place tranche comme aujourd'hui
  for (const b of blocks) for (let d = 0; d < 7; d++) { const s = sidDer(b, d); if (s) (wocheSids.has(s) ? mehrfach : wocheSids).add(s); }
  for (const e of liste) { const s = sidDer(blocks[e.block], e.tag); if (s && !mehrfach.has(s)) { e.zelleSid = s; e.wocheSids = wocheSids; } }
  return liste;
}

/** Une entrée de `state:zeitbefunde`, son `ort.bi` remis là où sa Schicht se trouve dans la semaine donnée : supprimer la copie
 *  d'un Kasten n'emporte plus le décompte du Kasten qu'elle avait poussé. AUS, ou sid introuvable : l'entrée telle quelle. */
export function ortNachSid(z, wochen) {
  const o = z && z.ort, s = clean(z && z.sid);
  if (!o || !s || !folgtSchichtAn()) return z;
  const w = (wochen || []).find((x) => x && x.tag === o.weekTag);
  const stellen = w ? (w.blocks || []).map((b, i) => (sidDer(b, o.d) === s ? i : -1)).filter((i) => i >= 0) : [], bi = stellen.length === 1 ? stellen[0] : -1;
  return bi < 0 || bi === o.bi ? z : { ...z, ort: { ...o, bi } };
}
