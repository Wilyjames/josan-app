// ============================================================
//  K1-UNTERKUNFT-ADRESSEN · 30.10.2026 — Unterkunft KW für KW: KW-Schalter,
//  Belegung je KW, Bedarf aus dem Plan, Konflikte, Suche und Filter.
//  Inhaber 30.10 ~22:55 : « dans le module Unterkunft aussi un excellent
//  système de navigation Kalenderwoche par Kalenderwoche ».
// ============================================================
import { describe, it, expect } from "vitest";
import { kwBelegung, kwTage, planImKw, KW_SUCHFELDER, KW_PRUEFER, BEDARF_SUCHFELDER, BEDARF_PRUEFER } from "../../modules/unterkunft/kwBelegung.js";
import { kwVerschieben, kwVon, navStart, navReduzieren, treffer, gruppieren } from "../../modules/gemeinsam/modulNavigation.js";

const KW44 = { jahr: 2026, kw: 44 };               // 26.10.–01.11.2026
const MONTAG44 = new Date(2026, 9, 26).toISOString();   // so speichert die App den Montag (lokale Mitternacht)
const leer = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const block = (titel, personen, tage = [0, 1, 2]) => ({ addr: "", titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array(7).fill({ ...leer, uhrzeit: "07:00-15:00" }),
  pers: personen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { funktion: "100 SI", gemeldet: n, abgerechnet: n } : { funktion: "", gemeldet: "" })) })), mat: [] });
const WEEKS = [{ tag: "26.10-01.11.26", monday: MONTAG44, blocks: [block("Hbf Speyer", ["Anna", "Bilal", "Carlo"]), block("Gleis Nord", ["Dora"], [3])] },
  { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [block("Hbf Speyer", ["Emil"])] }];
const MA = [{ id: "m1", name: "Anna", start: "Fernstr. 2, 10115 Berlin" }, { id: "m2", name: "Bilal", start: "Fernstr. 3, 10115 Berlin" },
  { id: "m3", name: "Carlo", start: "Fernstr. 4, 10115 Berlin" }, { id: "m4", name: "Dora", start: "Ringweg 9, 67346 Speyer" },
  { id: "m5", name: "Emil", start: "Fernstr. 5, 10115 Berlin" }];
const ADR = { "Hbf Speyer": "Bahnhofplatz 1, 67346 Speyer", "Gleis Nord": "Nordweg 3, 67346 Speyer" };
const UK = [
  { id: "u1", name: "Haus Rhein", adresse: "Rheinstr. 5, 67346 Speyer", baustelle: "Hbf Speyer", plaetze: 2,
    belegungen: [{ maId: "m1", name: "Anna", von: "2026-10-25", bis: "2026-10-29", bett: "B1" },
      { maId: "m2", name: "Bilal", von: "2026-10-26", bis: "2026-10-28", bett: "B1" },
      { name: "Fremd", von: "2026-10-27", bis: "2026-10-28", bett: "B2" }] },
  { id: "u2", name: "Pension Dom", adresse: "Domplatz 1, 67346 Speyer", baustelle: "Gleis Nord", plaetze: 4,
    belegungen: [{ maId: "m2", name: "Bilal", von: "2026-10-27", bis: "2026-10-27" }] },
  { id: "u3", name: "Wohnung Ost", adresse: "Ostweg 1, 68159 Mannheim", plaetze: 3, belegungen: [{ name: "Emil", von: "2026-11-02", bis: "2026-11-06" }] },
];
const lage = () => kwBelegung({ kw: KW44, unterkuenfte: UK, zuordnungen: [], weeks: WEEKS, mitarbeiter: MA, baustellenAdr: ADR });

describe("K1 · Unterkunft KW für KW", () => {
  it("① KW-Schalter: ◀ ▶ über die Jahresgrenze, „Heute“ = laufende Woche, Tage Mo–So", () => {
    expect(kwTage(KW44)).toEqual(["2026-10-26", "2026-10-27", "2026-10-28", "2026-10-29", "2026-10-30", "2026-10-31", "2026-11-01"]);
    expect(kwVerschieben({ jahr: 2026, kw: 53 }, 1)).toEqual({ jahr: 2027, kw: 1 });
    expect(kwVerschieben({ jahr: 2027, kw: 1 }, -1)).toEqual({ jahr: 2026, kw: 53 });
    let z = navStart({ kw: KW44 });
    z = navReduzieren(z, { typ: "kwSchritt", n: 1 });
    expect(z.kw).toEqual({ jahr: 2026, kw: 45 });
    z = navReduzieren(z, { typ: "kwHeute" });
    expect(z.kw).toEqual(kwVon(new Date()));
    expect(kwBelegung({ kw: { jahr: 2026, kw: 45 }, unterkuenfte: UK }).haeuser.find((h) => h.id === "u3").schlaefer.map((s) => s.name)).toEqual(["Emil"]);
    expect(lage().haeuser.find((h) => h.id === "u3").schlaefer).toEqual([]);
  });

  it("② Belegung je KW: wer wo schläft, Nächte in der Woche, Belegung je Nacht, freie Plätze, Status", () => {
    const L = lage();
    const rhein = L.haeuser.find((h) => h.id === "u1");
    expect(rhein.schlaefer.map((s) => [s.name, s.bett, s.naechte])).toEqual([["Anna", "B1", 4], ["Bilal", "B1", 3], ["Fremd", "B2", 2]]);
    expect(rhein.jeNacht).toEqual([2, 3, 3, 1, 0, 0, 0]);
    expect(rhein).toMatchObject({ belegtMax: 3, plaetze: 2, frei: 0, status: "ueberbelegt", ort: "Speyer" });
    expect(L.haeuser.find((h) => h.id === "u2")).toMatchObject({ belegtMax: 1, frei: 3, status: "frei" });
    expect(L.haeuser.find((h) => h.id === "u3")).toMatchObject({ belegtMax: 0, frei: 3, status: "leer", ort: "Mannheim" });
    expect(L.summe).toMatchObject({ haeuser: 3, plaetze: 9, schlaefer: 4 });
  });

  it("③ Bedarf aus dem Plan: eingeplant, mit Bett, ohne Bett — nur die KW", () => {
    expect(planImKw(WEEKS, KW44).map((p) => [p.baustelle, p.name, p.tage.length])).toEqual([
      ["Hbf Speyer", "Anna", 3], ["Hbf Speyer", "Bilal", 3], ["Hbf Speyer", "Carlo", 3], ["Gleis Nord", "Dora", 1]]);
    const hbf = lage().bedarf.find((b) => b.baustelle === "Hbf Speyer");
    expect(hbf.eingeplant).toEqual(["Anna", "Bilal", "Carlo"]);
    expect(hbf.mitBett).toEqual(["Anna", "Bilal"]);
    expect(hbf.ohneBett).toEqual(["Carlo"]);   // Berlin → Speyer: fern, und kein Bett in der Woche
    expect(lage().bedarf.find((b) => b.baustelle === "Gleis Nord")).toMatchObject({ ohneBett: [], ohneBedarf: ["Dora"], ort: "Speyer" });
  });

  it("④ Konflikte: überbelegt, dasselbe Bett, derselbe Mann in zwei Häusern, ohne Bett", () => {
    const arten = lage().konflikte.map((k) => k.art).sort();
    expect(arten).toEqual(["bett", "doppelt", "ohne_bett", "ueberbelegt"]);
    expect(lage().konflikte.find((k) => k.art === "bett").text).toBe("Haus Rhein · B1: Anna und Bilal");
    expect(lage().konflikte.find((k) => k.art === "doppelt").text).toMatch(/m2|Bilal/);
  });

  it("⑤ Suche (Person, Unterkunft, Baustelle, Ort) und Filter (Baustelle, Unterkunft, Status)", () => {
    const H = lage().haeuser;
    const such = (s, filter = {}) => treffer(H, { suche: s, filter }, { felder: KW_SUCHFELDER, pruefer: KW_PRUEFER }).map((h) => h.id);
    expect(such("anna")).toEqual(["u1"]);
    expect(such("pension")).toEqual(["u2"]);
    expect(such("gleis nord")).toEqual(["u2"]);
    expect(such("mannheim")).toEqual(["u3"]);
    expect(such("", { baustelle: "Hbf Speyer" })).toEqual(["u1"]);
    expect(such("", { unterkunft: "u2" })).toEqual(["u2"]);
    expect(such("", { status: "konflikt" })).toEqual(["u1"]);
    expect(such("", { status: "leer" })).toEqual(["u3"]);
    expect(such("speyer", { status: "frei" })).toEqual(["u2"]);
    const B = lage().bedarf;
    expect(treffer(B, { suche: "carlo" }, { felder: BEDARF_SUCHFELDER, pruefer: BEDARF_PRUEFER }).map((b) => b.baustelle)).toEqual(["Hbf Speyer"]);
    expect(treffer(B, { filter: { status: "konflikt" } }, { felder: BEDARF_SUCHFELDER, pruefer: BEDARF_PRUEFER }).map((b) => b.baustelle)).toEqual(["Hbf Speyer"]);
  });

  it("⑥ Gruppierung je Baustelle und je Ort", () => {
    const H = lage().haeuser;
    expect(gruppieren(H, "baustelle").map((g) => [g.label, g.anzahl])).toEqual([["Gleis Nord", 1], ["Hbf Speyer", 1], ["Ohne Zuordnung", 1]]);
    expect(gruppieren(H, "ort").map((g) => [g.label, g.anzahl])).toEqual([["Mannheim", 1], ["Speyer", 2]]);
  });
});
