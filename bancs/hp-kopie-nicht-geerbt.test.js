// AUDIT plan-schicht · relecture hotfix Plan senden (07.11) — une copie envoyée
// n'est JAMAIS héritée par un Kasten dupliqué / une semaine copiée (sid neufs),
// ni par la porte (kopieTragen), ni par l'emballage (packWeek). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { emptyBlock, packWeek, unpackWeek } from "../../lib/woche.js";
import { blockMitNeuenSids } from "../../lib/schichtId.js";
import { kopieStempeln, kopieVon, kopieTragen, hatKopieInWoche } from "../../lib/planKopie.js";
import { namensSchluessel } from "../../lib/format.js";

const K = namensSchluessel("Hans Probe");
function mkWeek() {
  const b = emptyBlock();
  b.titles[1] = "Probe-Baustelle";
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "Probe" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[1] = { funktion: "SIPO", gemeldet: "Hans Probe", abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [b] };
}

describe("copie envoyée : jamais héritée par une copie de Kasten", () => {
  it("témoin : le Kasten envoyé porte la copie de Hans", () => {
    const w = kopieStempeln(mkWeek(), ["Hans Probe"], "2026-11-07T06:00:00.000Z");
    expect(kopieVon(w.blocks[0].days[1], K)).toBeTruthy();
  });
  it("dupliqué (sid neufs) : aucune copie valide, ni après la porte, ni après packWeek", () => {
    const w = kopieStempeln(mkWeek(), ["Hans Probe"], "2026-11-07T06:00:00.000Z");
    const dup = blockMitNeuenSids(w.blocks[0]);
    const w2 = { ...w, blocks: [w.blocks[0], dup] };
    expect(kopieVon(w2.blocks[1].days[1], K)).toBeNull();
    const getragen = kopieTragen(w, { ...w2, blocks: [w2.blocks[0], { ...dup, days: dup.days.map(({ gesendet, ...D }) => D) }] });
    expect(kopieVon(getragen.blocks[1].days[1], K)).toBeNull();
    const rund = unpackWeek(packWeek(w2));
    expect(kopieVon(rund.blocks[1].days[1], K)).toBeNull();
    expect(hatKopieInWoche({ ...rund, blocks: [rund.blocks[1]] }, K)).toBe(false);
  });
});
