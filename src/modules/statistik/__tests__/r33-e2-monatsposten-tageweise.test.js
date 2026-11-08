// R3.3 Etappe 2 · Inhaber-Entscheid (3) — MONATSPOSTEN TAGEWEISE AUF DIE WOCHEN.
// Vorher trugen Monatsposten (Unterkunft-Miete, Versicherungs-Monatsanteil,
// monatlich wiederkehrende Kosten) das Datum ihres Monatsersten bzw. ihrer
// Fälligkeit: die Woche mit dem 1. trug den ganzen Monat, die anderen nichts —
// Gewinn/Woche zeigte Ausschläge, die es nicht gibt.
//
// Rechenbeispiel: Unterkunft Oktober 2026, 310 € (31 Tage → 10 €/Tag), Baustelle A.
//   KW 40 (28.09.–04.10.): 1.–4.10. = 4 Tage → 40 €   (vorher 310 €)
//   KW 41, 42, 43: je 7 Tage → 70 €                    (vorher 0 €)
//   KW 44 (26.10.–01.11.): 26.–31.10. = 6 Tage → 60 €  (vorher 0 €)
//   Summe 40 + 3×70 + 60 = 310 € — centgenau; Monat und Jahr bleiben 310 €.
// Und mit krummen Centbeträgen: 100 € auf 31 Tage → die fünf Wochen ergeben 100,00 €.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../logic.js";
import { kostenAusUnterkunft } from "../sammler.js";

const woche = (pos, iso) => rentabilitaetJeBaustelle({ kostenPositionen: pos, periode: "woche",
  ankerIso: new Date(iso + "T12:00:00") }).summe.kosten;
const WOCHEN = ["2026-10-01", "2026-10-07", "2026-10-14", "2026-10-21", "2026-10-28"];
const miete = (betrag) => [{ id: "u1", kategorie: "unterkunft", betrag, datum: "2026-10-01",
  baustelle: "A", monatsposten: true, quelle: "unterkunft" }];

describe("R3.3 E2 (3) — Monatsposten tageweise anteilig", () => {
  it("310 € Oktober: 40 / 70 / 70 / 70 / 60 €", () => {
    expect(WOCHEN.map((t) => woche(miete(310), t))).toEqual([40, 70, 70, 70, 60]);
  });
  it("Monat und Jahr unverändert 310 €", () => {
    const monat = rentabilitaetJeBaustelle({ kostenPositionen: miete(310), periode: "monat", ankerIso: new Date("2026-10-15T12:00:00") });
    const jahr = rentabilitaetJeBaustelle({ kostenPositionen: miete(310), periode: "jahr", ankerIso: new Date("2026-10-15T12:00:00") });
    expect(monat.summe.kosten).toBe(310);
    expect(jahr.summe.kosten).toBe(310);
  });
  it("100 € auf 31 Tage: die Wochen ergeben zusammen genau 100,00 €", () => {
    const summe = WOCHEN.map((t) => woche(miete(100), t)).reduce((a, b) => a + Math.round(b * 100), 0);
    expect(summe).toBe(10000);
  });
  it("die Unterkunft-Monatsposition trägt das Kennzeichen", () => {
    const pos = kostenAusUnterkunft({ unterkuenfte: [{ id: "h1", name: "Haus", baustelle: "A", plaetze: 4 }] }, { bisMonat: "2026-10",
      unterkunftVertraege: [{ id: "v1", unterkunftId: "h1", von: "2026-09-01", bis: "2026-12-31", betrag: 300, nebenkosten: 10 }] });
    expect(pos.length).toBeGreaterThan(0);
    expect(pos.every((p) => p.monatsposten === true)).toBe(true);
  });
  it("monatlich wiederkehrende Kosten werden ebenso anteilig gerechnet", () => {
    const pos = [{ id: "r1", kategorie: "leasing", betrag: 310, datum: "2026-10-15", rhythmus: "monatlich", baustelle: "A" }];
    expect(woche(pos, "2026-10-14")).toBe(70);
  });
});
