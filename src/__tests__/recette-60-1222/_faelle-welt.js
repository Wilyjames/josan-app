// RECETTE-60 (22.12.2026) — les scènes INVENTÉES communes aux deux bancs (app, ville) et l'épingle d'un défaut.
import { it, expect } from "vitest";
import { kasten, woche, P, verfuegbar, quali, stand } from "../c2-echt-r-serie-1219/_welt.js";

export { kasten, woche, P, verfuegbar, quali, stand };
export const H = "2026-12-14";
export const NACHT = [[0, "22:00-06:00"]];
export const wo = (blocks, personen, frei, qualis, extra) => stand({ weeks: [woche("KW51", blocks)], personen, verf: verfuegbar("KW51", frei), qualis, ...extra });
/** La V1 (Wochenplan, Machbarkeit) rapproche par le nom : `gemeldet` = le nom de la fiche, comme l'app l'écrit. */
export function mitNamen(s) {
  const nm = new Map(s.sd.mitarbeiter.map((m) => [m.id, m.name]));
  for (const w of s.weeks) for (const b of w.blocks) for (const p of b.pers) for (const d of p.perDay) if (d && d.maId) d.gemeldet = nm.get(d.maId);
  return s;
}
export const abwesend = (n, von, bis = von) => ({ id: `a${n}`, typ: "krank", status: "genehmigt", mitarbeiterId: P(n)[1], name: `Person ${P(n)[0]}`, von, bis });

/**
 * Un DÉFAUT constaté sur l'app d'aujourd'hui, jamais corrigé ici : deux tests.
 *  1) « constat » : la valeur que l'app rend aujourd'hui, exactement ;
 *  2) `it.fails` : la valeur que le concept demande. Le jour où l'app est corrigée, les deux deviennent rouges :
 *     remplacer alors l'appel par un `it` ordinaire sur `soll` et mettre le verdict de tabelle.js à « passe ».
 */
export function defekt(titel, rechnen, { ist, soll }) {
  it(`${titel} · constat du défaut`, async () => { expect(await rechnen()).toEqual(ist); });
  it.fails(`${titel} · attendu du concept`, async () => { expect(await rechnen()).toEqual(soll); });
}
