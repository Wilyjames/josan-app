// AUDIT-1111 Flotte — FAUTES K-01 à K-07 (calculs Kraftstoff, porteur M2/M1 selon module kraftstoff).
// Cas inventés. Rouge sur la prod 32i @c15b37dde7.
// K-01 buchhaltung.js:23 (+ wochenPrognose.js:217) : schichtInfo.datum est un libellé d'écran
//      (dateLabel « 07.10.26 ») lu par new Date() → mois/jour inversés ou Invalid.
// K-02 meineWoche.js:37 kwLabel : semaine à cheval sur l'an → KW fausse.
// K-03 logic.js mitAutoRecap : son « belegFehlt » ignore les gardes de belegFehlt().
// K-04 plausibilitaet.js:316 : jour du Beleg coupé en UTC.
// K-05 doppelbeleg.js datumDe : date du refus coupée en UTC.
// K-06 logic.js belegFehltSeit : ignore `jetzt` (horloge réelle).
// K-07 logic.js ocrBetragAusText : prend le max (BAR 100 au lieu de SUMME).
import { describe, it, expect, vi, afterEach } from "vitest";
import { kraftstoffBuchhaltung } from "../../modules/kraftstoff/buchhaltung.js";
import { kwLabel } from "../../modules/kraftstoff/meineWoche.js";
import * as L from "../../modules/kraftstoff/logic.js";
import { plausibilitaet } from "../../modules/kraftstoff/plausibilitaet.js";
import { doppelSperrText } from "../../modules/kraftstoff/doppelbeleg.js";
const weeks = [{ tag: "05.10-11.10.26", monday: "2026-10-05", blocks: [] }, { tag: "12.10-18.10.26", monday: "2026-10-12", blocks: [] }];
const A = (id, datum, sid) => ({ id, status: "angenommen", maId: "m1", name: "Erika Beispiel", schichtId: sid,
  schichtInfo: { baustelle: "Nord", datum }, betragFreigegeben: 30, transaktion: { betrag: 30 } });

describe("K-01 buchhaltung: schichtInfo.datum « JJ.MM.AA » (dateLabel)", () => {
  it("Oktober-Buch enthält die Oktober-Schichten", () => {
    const b = kraftstoffBuchhaltung({ anfragen: [A("x1", "07.10.26", "05.10-11.10.26_0_2_0"), A("x2", "13.10.26", "12.10-18.10.26_0_1_0")],
      weeks, von: "2026-10-01", bis: "2026-10-31" });
    expect(b.summe).toEqual({ anzahl: 2, betrag: 60 });
  });
  it("posten.datumIso = Schichttag", () => {
    const b = kraftstoffBuchhaltung({ anfragen: [A("x1", "07.10.26", "05.10-11.10.26_0_2_0")], weeks });
    expect(b.posten[0].datumIso).toBe("2026-10-07");
  });
  it("zwei Schichten an verschiedenen Tagen sind keine Doppelten", () => {
    const b = kraftstoffBuchhaltung({ anfragen: [A("x2", "13.10.26", "12.10-18.10.26_0_1_0"), A("x3", "14.10.26", "12.10-18.10.26_0_2_0")], weeks });
    expect(b.analyse.anomalien.doppelt).toEqual([]);
  });
});

describe("K-02 meineWoche.kwLabel: Woche über den Jahreswechsel", () => {
  it("28.12-03.01.27 ist KW 53 (2026)", () => expect(kwLabel("28.12-03.01.27")).toBe("KW 53"));
  it("29.12-04.01.26 ist KW 1 (2026)", () => expect(kwLabel("29.12-04.01.26")).toBe("KW 1"));
});

describe("K-03 mitAutoRecap.belegFehlt ≠ belegFehlt()", () => {
  it("0 € freigegeben / Belegverlust: kein « Beleg fehlt »", () => {
    const jetzt = new Date("2026-11-11T10:00:00Z");
    const a = { id: "a1", schichtId: "02.11-08.11.26_0_1_0", status: "angenommen", betragFreigegeben: 0, transaktion: { betrag: 0 }, beleg: { status: "fehlt" } };
    const b = { id: "a2", schichtId: "02.11-08.11.26_0_2_0", status: "angenommen", betragFreigegeben: 20, transaktion: { betrag: 20 }, beleg: { status: "fehlt" }, belegVerlust: true };
    const r = L.mitAutoRecap({ fahrten: [{ schichtId: a.schichtId, name: "A", datumIso: "2026-11-03", auto: true }, { schichtId: b.schichtId, name: "B", datumIso: "2026-11-04", auto: true }],
      anfragen: [a, b], periode: "woche", ankerIso: "2026-11-03T12:00:00", jetzt });
    expect([L.belegFehlt(a, jetzt), L.belegFehlt(b, jetzt)]).toEqual([false, false]);
    expect(r.summe.belegFehlt).toBe(0);
  });
});

describe("K-04 plausibilitaet ③: Beleg-Zeitpunkt UTC abgeschnitten", () => {
  it("Beleg 09.10 00:30 Berlin, Schicht 06.10 → 3 Tage", () => {
    const p = plausibilitaet({ id: "q", betragFreigegeben: 20, kmBerechnet: 100 }, { belegDatum: "2026-10-08T22:30:00Z", schichtDatum: "06.10.26" });
    expect(p.punkte.length).toBe(1);
  });
});

describe("K-05 doppelSperrText: Datum in UTC", () => {
  it("Eingang 05.11 00:30 Berlin heißt « am 05.11.2026 »", () => {
    expect(doppelSperrText({ rang: "datei", grund: "gleiche Datei", andere: { createdAt: "2026-11-04T23:30:00.000Z" } })).toContain("am 05.11.2026");
  });
});

describe("K-06 tankbelegMahnungen/belegFehltSeitTagen ignorieren `jetzt` in belegFehltSeit", () => {
  afterEach(() => vi.useRealTimers());
  it("Schicht 15.11, Geld 10.11, jetzt 20.11 → 10 Tage, Stufe 7", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-11T10:00:00Z"));
    const a = { id: "x", maId: "m", schichtInfo: { datum: "15.11.26" }, transaktion: { betrag: 20, gesendetAm: "2026-11-10T08:00:00Z" }, beleg: { id: "b", status: "fehlt" } };
    expect(L.belegFehltSeitTagen(a, new Date("2026-11-20T12:00:00Z"))).toBe(10);
  });
});

describe("K-07 OCR: Barzahlung", () => {
  it("SUMME 69,45 / BAR 100,00 / RÜCKGELD 30,55 → 69,45", () => {
    expect(L.ocrBetragAusText("ARAL\nSUMME EUR 69,45\nBAR EUR 100,00\nRUECKGELD EUR 30,55")).toBe(69.45);
  });
});

