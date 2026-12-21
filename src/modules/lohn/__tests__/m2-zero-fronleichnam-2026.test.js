// ============================================================
//  11.11.2026 · M2 ZÉRO LOHN-LIB ① — FRONLEICHNAM 04.06.2026.
//
//  Der Code trägt 2026 OHNE Fronleichnam — mit Absicht, nicht aus Versehen :
//   · LN-ABGLEICH 04.11.2026 : Fronleichnam gilt ab dem Stichtag 01.09.2026 (lib/lohn.js#deutscheFeiertage) ;
//   · Inhaber 09.11.2026 (lib/feiertagListe.js) : « pas de Fronleichnam en dur — les Feiertage doivent être
//     CONFIGURABLES … rien ne change à l'octet sans action » ; Juni 2026 ist ausgezahlt.
//  Dieser Banc ändert also KEINE Regel. Er beweist den Weg, den die Maison hat, falls der Inhaber den
//  04.06.2026 doch bezahlen will : Lohn › Konditionen › Feiertage « hinzufügen » (feiertagHinzufuegen).
//  Danach behandelt die Paie den Tag wie Christi Himmelfahrt (14.05.2026, auch ein Donnerstag) —
//  gearbeitet : FZ ; nicht gearbeitet : wie die anderen Feiertage desselben Zeitraums.
//
//  MONDE INVENTÉ : « Probe Vollzeit », Satz erfunden.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, lohnVoll, netMinutes, statusWirkung, deutscheFeiertage, feiertageFuerJahr, ZUSCHLAG_DEF } from "../../../lib/lohn.js";
import { feiertagHinzufuegen, feiertageJahr } from "../../../lib/feiertagListe.js";
import { kategorienAusDaten } from "../nachweis.js";

const VZ = { id: "m2z-vz", name: "Probe Vollzeit", vertrag: "vollzeit_168" };
const roh = () => ({ mitarbeiter: [VZ], loehne: { [VZ.id]: { std: 15 } }, funktionsZusaetze: {},
  zuschlaege: { regeln: ZUSCHLAG_DEF.regeln.map((r) => ({ ...r })), feiertage: [...ZUSCHLAG_DEF.feiertage] } });
const wirk = statusWirkung("");
const schicht = (datum) => ({ id: `s-${datum.toISOString()}`, name: VZ.name, funktion: "100 SI", von: "07:00", bis: "15:00",
  net: netMinutes("07:00", "15:00", datum), wirk, status: "" });
const R2 = (x) => Math.round(x * 100) / 100;
const fz = (sd, datum) => { const z = lohnVoll(sd, schicht(datum), datum, null).zu.list.filter((x) => x.name === "Feiertagszuschlag");
  return { h: R2(z.reduce((s, x) => s + x.h, 0)), eur: R2(z.reduce((s, x) => s + x.eur, 0)) }; };
const FRONLEICHNAM = new Date(2026, 5, 4), HIMMELFAHRT = new Date(2026, 4, 14);
const feiertagKats = (sd, monat) => kategorienAusDaten({ monat, ma: VZ, feiertage: sd.zuschlaege.feiertage, einsaetze: [], sd, buero: [] })
  .filter((k) => k.kuerzel === "Feiertag");

describe("① ohne Eingriff : 04.06.2026 bleibt ein Werktag (Stichtag 01.09.2026, Entscheid des Inhabers)", () => {
  const sd = normSd(roh());
  it("weder die Liste noch der Kalender tragen ihn ; 2027 rechnet der Kalender Ostern + 60", () => {
    expect(feiertageFuerJahr(sd.zuschlaege.feiertage, 2026, sd)).not.toContain("2026-06-04");
    expect(deutscheFeiertage(2026)).not.toContain("2026-06-04");
    expect(deutscheFeiertage(2027)).toContain("2027-05-27");   // Ostern 28.03.2027 + 60
  });
  it("eine Schicht am 04.06.2026 trägt keinen FZ, am 14.05.2026 schon", () => {
    expect(fz(sd, FRONLEICHNAM).h).toBe(0);
    expect(fz(sd, HIMMELFAHRT).h).toBeGreaterThan(0);
  });
  it("2027 (nach dem Stichtag) : Fronleichnam nicht gearbeitet = 8 h wie Christi Himmelfahrt ; gearbeitet = FZ wie dort", () => {
    const k = feiertagKats(sd, "2027-05").map((x) => [x.datum, x.stunden]);
    expect(k).toEqual(expect.arrayContaining([["2027-05-06", 8], ["2027-05-27", 8]]));
    expect(fz(sd, new Date(2027, 4, 27))).toEqual(fz(sd, new Date(2027, 4, 6)));
    expect(fz(sd, new Date(2027, 4, 27)).h).toBeGreaterThan(0);
  });
});

describe("① nach « Feiertag hinzufügen » (04.06.2026, Fronleichnam) : wie die anderen Feiertage", () => {
  const r = feiertagHinzufuegen(normSd(roh()), "2026-06-04", "Fronleichnam");
  const sd = normSd(r.sd);
  it("der Tag steht in der Liste 2026, mit seinem Kalendernamen, die übrigen Tage bleiben", () => {
    expect(r.fehler).toBeUndefined();
    const j = feiertageJahr(sd, 2026);
    expect(j.tage.find((t) => t.datum === "2026-06-04").name).toBe("Fronleichnam");
    for (const d of ZUSCHLAG_DEF.feiertage) expect(j.tage.some((t) => t.datum === d)).toBe(true);
  });
  it("gearbeitet : FZ wie am 14.05.2026 (gleiche Stunden, gleicher Betrag)", () => {
    const f = fz(sd, FRONLEICHNAM), h = fz(sd, HIMMELFAHRT);
    expect(f.h).toBeGreaterThan(0);
    expect(f).toEqual(h);
  });
  it("nicht gearbeitet : wie die anderen Feiertage vor dem Stichtag (Mai und Juni gleich behandelt)", () => {
    const juni = feiertagKats(sd, "2026-06"), mai = feiertagKats(sd, "2026-05");
    expect(juni.map((k) => k.stunden)).toEqual(mai.filter((k) => k.datum === "2026-05-14").map((k) => k.stunden));
  });
});
