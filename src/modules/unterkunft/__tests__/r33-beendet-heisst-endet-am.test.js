// ============================================================
//  R33 · UNTERKUNFT — « BEENDET » HIESS « HAT NIE BESTANDEN ».
//
//  Rolle Unterkunft / Verwaltung, Ansicht Verträge & Zahlungen bzw.
//  Baustellen. « ⏹ Vertrag beenden » setzt `status: "Beendet"` UND
//  `bis` ; `vertragAktivAm` filterte auf den Status allein — das Soll ALLER
//  vergangenen Monate fiel auf 0 : offene Mieten verschwanden aus
//  « OFFENE MIETEN », die Statistik verlor die Unterkunftskosten, auch in
//  geschlossenen Monaten (der Monatsverschluss prüfte nur ab dem Ende).
//  Dasselbe bei « Zuordnung beenden » : ihr Anteil vergangener Monate fiel
//  rückwirkend in den Leerstand.
// ============================================================
import { describe, it, expect } from "vitest";
import { sollKostenMonat, zahlungsStand, vertragAktivAm, aufteilungJeBaustelle,
  kuendigungsEmpfehlung } from "../logic.js";

const u = { id: "u1", name: "Haus A", plaetze: 4, belegungen: [], zahlungen: [] };
const v = { id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "", betrag: 1000, nebenkosten: 0, status: "Aktiv" };
const vBeendet = { ...v, status: "Beendet", bis: "2026-10-27", beendetVorherBis: "" };

describe("R33 — ein beendeter Vertrag zählt bis zu seinem Ende", () => {
  it("das Soll vergangener Monate bleibt", () => {
    expect(sollKostenMonat(u, [v], "2026-03")).toBe(1000);
    expect(sollKostenMonat(u, [vBeendet], "2026-03")).toBe(1000);
    expect(sollKostenMonat(u, [vBeendet], "2026-10")).toBe(1000);
  });
  it("nach dem Ende kostet er nichts", () => {
    expect(sollKostenMonat(u, [vBeendet], "2026-11")).toBe(0);
    expect(vertragAktivAm([vBeendet], "u1", "2026-10-28")).toBe(null);
  });
  it("die offene März-Miete bleibt offen", () => {
    const z3 = { id: "uz:v1:2026-03", unterkunftId: "u1", vertragId: "v1", monat: "2026-03", betragSoll: 1000, betragIst: 0 };
    const vor = zahlungsStand(u, "2026-10", [z3], [v]);
    const nach = zahlungsStand(u, "2026-10", [z3], [vBeendet]);
    expect(vor.summeOffen).toBeGreaterThan(0);
    expect(nach.summeOffen).toBe(vor.summeOffen);
    expect(nach.zeilen.find((r) => r.monat === "2026-03")).toBeTruthy();
  });
  it("ein beendeter Vertrag ohne Terme (Altbestand) bleibt aus", () => {
    expect(vertragAktivAm([{ ...v, status: "Beendet", bis: "" }], "u1", "2026-03-15")).toBe(null);
  });
  it("ein beendeter Vertrag empfiehlt keine Kündigung", () => {
    const vZukunft = { ...v, status: "Beendet", bis: "2027-06-30" };
    const zu = [{ id: "z1", unterkunftId: "u1", baustelle: "BS", von: "2026-10-01", bis: "2026-11-30", geplant: 2 }];
    expect(kuendigungsEmpfehlung(u, zu, [vZukunft], { datum: new Date("2026-10-27T12:00:00"), monat: "2026-10" })).toBe(null);
  });
});

describe("R33 — eine beendete Zuordnung trägt ihre vergangenen Monate", () => {
  const z = { id: "z1", unterkunftId: "u1", baustelle: "BS-A", von: "2026-09-01", bis: "2026-09-30", geplant: 4, tatsaechlich: 4 };
  const zBeendet = { ...z, beendet: true, beendetVorherBis: "" };
  it("September bleibt auf BS-A", () => {
    const vor = aufteilungJeBaustelle({ unterkunft: u, zuordnungen: [z], monat: "2026-09", vertraege: [v] });
    const nach = aufteilungJeBaustelle({ unterkunft: u, zuordnungen: [zBeendet], monat: "2026-09", vertraege: [v] });
    expect(vor.teile).toHaveLength(1);
    expect(nach.teile).toEqual(vor.teile);
    expect(nach.leerstand).toEqual(vor.leerstand);
  });
  it("nach dem Ende trägt sie nichts", () => {
    const okt = aufteilungJeBaustelle({ unterkunft: u, zuordnungen: [zBeendet], monat: "2026-10", vertraege: [v] });
    expect(okt.teile).toEqual([]);
  });
});
