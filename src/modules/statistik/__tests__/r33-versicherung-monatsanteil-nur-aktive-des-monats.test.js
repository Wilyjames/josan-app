// R3.3 Statistik — Eine Jahresprämie (Kfz-Versicherung 01.01.–31.12.) wird seit
// S191-5 in zwölf Monatsanteile zerlegt. Jeder Anteil trug aber weiter von/bis
// des GANZEN Jahres — und `verteileKostenPositionen` verteilt einen Pauschal-
// posten mit von/bis auf die Baustellen, die IN DIESEM FENSTER aktiv waren.
// Der Januar-Anteil landete damit auch auf einer Baustelle, die erst im Juli
// arbeitete: im Monat Januar erschien sie mit Kosten und ohne einen Einsatz.
//
// Rechenbeispiel: Prämie 1.200 € → 100 €/Monat.
//   Baustelle A: 2 Einsatztage im Januar.  Baustelle B: 2 Einsatztage im Juli.
//   Monat Januar soll: A 100 €, B erscheint nicht.
//   Vorher:            A 50 €,  B 50 € (ohne einen einzigen Januar-Einsatz).
//   Jahr: Summe bleibt 1.200 € auf den Cent.
import { describe, it, expect } from "vitest";
import { kostenAusFuhrpark } from "../hooks.js";
import { rentabilitaetJeBaustelle } from "../logic.js";

const einsatz = (id, iso, baustelle) => ({ id, date: new Date(iso + "T08:00:00"), baustelle,
  wirk: { zaehlt: true }, wi: iso.slice(0, 7), tag: iso });

const fp = {
  fahrzeuge: [{ id: "f1", kennzeichen: "B-JS 1" }],
  versicherungen: [{ id: "v1", fahrzeugId: "f1", beitrag: 1200, von: "2026-01-01", bis: "2026-12-31" }],
};
const einsaetze = [
  einsatz("a1", "2026-01-12", "A"), einsatz("a2", "2026-01-13", "A"),
  einsatz("b1", "2026-07-14", "B"), einsatz("b2", "2026-07-15", "B"),
];

describe("R3.3 Statistik — Monatsanteil einer Jahresprämie", () => {
  it("der Monatsanteil trägt das Fenster seines Monats", () => {
    const pos = kostenAusFuhrpark(fp);
    expect(pos).toHaveLength(12);
    const jan = pos.find((p) => p.datum === "2026-01-01");
    expect(jan.betrag).toBe(100);
    expect(jan.von).toBe("2026-01-01");
    expect(jan.bis).toBe("2026-01-31");
    const feb = pos.find((p) => p.datum === "2026-02-01");
    expect(feb.bis).toBe("2026-02-28");
  });

  it("Monat Januar: 100 € gehen ganz auf A, B erscheint nicht", () => {
    const res = rentabilitaetJeBaustelle({ einsaetze, kostenPositionen: kostenAusFuhrpark(fp),
      periode: "monat", ankerIso: new Date("2026-01-15T12:00:00") });
    const a = res.zeilen.find((z) => z.baustelle === "A");
    expect(a.kosten).toBe(100);
    expect(res.zeilen.find((z) => z.baustelle === "B")).toBeUndefined();
    expect(res.summe.kosten).toBe(100);
  });

  it("Jahr: die Summe bleibt 1.200 € auf den Cent", () => {
    const res = rentabilitaetJeBaustelle({ einsaetze, kostenPositionen: kostenAusFuhrpark(fp),
      periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00") });
    expect(res.summe.kosten).toBe(1200);
  });

  it("ein Fenster, das mitten im Monat beginnt, bleibt angeschnitten", () => {
    const pos = kostenAusFuhrpark({ fahrzeuge: [], versicherungen: [{ id: "v2", beitrag: 300, von: "2026-03-15", bis: "2026-05-10" }] });
    expect(pos.map((p) => [p.von, p.bis])).toEqual([
      ["2026-03-15", "2026-03-31"], ["2026-04-01", "2026-04-30"], ["2026-05-01", "2026-05-10"]]);
  });
});
