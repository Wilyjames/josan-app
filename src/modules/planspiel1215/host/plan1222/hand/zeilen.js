// PLAN 1222 · HAND — les cases d'une Schicht, telles que le Wochenplan les porte. PUR.
import { txt } from "./form.js";
import { wocheEntpacken } from "../../../../v2/ziel/lesen/wocheEntpacken.js";
import { zellePerson } from "../../../../v2/personal/lesen/wocheLesen.js";
import { normFunktion } from "../../../../../lib/funktionen.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const rid = (p) => p.maId || (p.name ? `name:${p.name.toLowerCase()}` : "");

/** Les lignes d'une Schicht (« weekTag|block|tag ») : [{ pi, funktion, name, id }] ; null : cette semaine n'est pas chargée. */
export function zeilenVon(wochen, schichtId) {
  const [weekTag, bi, d] = String(schichtId).split("|"), roh = liste(wochen).find((y) => y && y.tag === weekTag), w = roh ? wocheEntpacken(roh) : null;
  if (!w || !w.blocks || !w.blocks[Number(bi)]) return null;
  return { weekTag, block: Number(bi), tag: Number(d), zeilen: liste(w.blocks[Number(bi)].pers).map((p, pi) => ({ pi, z: p && p.perDay && p.perDay[Number(d)] })).filter((x) => x.z).map(({ pi, z }) => { const p = zellePerson(z); return { pi, funktion: normFunktion(z.funktion), name: txt(p.name), id: txt(rid(p)) }; }) };
}
