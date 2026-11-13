// FAUTE-A2-modules-03 · la garde pure : quels jours l'annulation réécrit, et le refus au mois clos.
import { describe, it, expect } from "vitest";
import { beruehrteTage, rueckgaengigGesperrt } from "../monatGarde.js";
import { emptyBlock } from "../../../lib/woche.js";

const kasten = (aenderung) => { const b = emptyBlock(); aenderung(b); return b; };

describe("FAUTE-A2-modules-03 · monatGarde", () => {
  it("① seuls les jours changés comptent", () => {
    const vorher = kasten((b) => { b.titles[2] = "Montage"; b.pers = [{ perDay: Array(7).fill(null).map(() => ({ gemeldet: "" })) }]; b.pers[0].perDay[2].gemeldet = "MA-1"; });
    const nachher = JSON.parse(JSON.stringify(vorher)); nachher.titles[2] = ""; nachher.pers[0].perDay[2].gemeldet = "";
    expect(beruehrteTage(vorher, nachher)).toEqual([2]);
    expect(beruehrteTage(vorher, JSON.parse(JSON.stringify(vorher)))).toEqual([]);
  });
  it("② Kasten né du geste (vorher absent) : comparé à un Kasten vide", () => {
    const nachher = kasten((b) => { b.titles[0] = "Dupliziert"; });
    expect(beruehrteTage(null, nachher)).toEqual([0]);
  });
  it("③ un jour touché dans un mois clos refuse, avec un seul appel qui dit oui", () => {
    const vorher = kasten((b) => { b.titles[1] = "A"; b.titles[5] = "B"; });
    const nachher = kasten(() => {});
    const gefragt = [];
    const sperrt = (d) => { gefragt.push(d); return d === 1; };
    expect(rueckgaengigGesperrt([{ wi: 3, bi: 0, vorher, nachher }], 3, sperrt)).toBe(true);
    expect(gefragt).toEqual([1]);
  });
  it("④ mois ouvert, autre semaine, ou jour non touché : on laisse défaire", () => {
    const vorher = kasten((b) => { b.titles[1] = "A"; });
    const nachher = kasten(() => {});
    expect(rueckgaengigGesperrt([{ wi: 3, vorher, nachher }], 3, () => false)).toBe(false);
    expect(rueckgaengigGesperrt([{ wi: 4, vorher, nachher }], 3, () => true)).toBe(false);
    expect(rueckgaengigGesperrt([{ wi: 3, vorher, nachher }], 3, (d) => d === 6)).toBe(false);
    expect(rueckgaengigGesperrt([], 3, () => true)).toBe(false);
  });
});
