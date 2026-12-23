// A6-LEITUNG · lot 3 (23.12.) : même mot, même chiffre. Données inventées.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lvCockpitStand } from "../../modules/projekte/lvCockpit.js";
import { abteilungsKacheln } from "../../modules/koordination/logic.js";
import { zieleIstBefund } from "../../modules/zwillingRegler/verhalten/zieleZwilling.js";
import { DIGEST_AUSSERHALB, digestSicht } from "../../modules/koordination/sichten.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("LV & Nachträge : das knappste Los ist das Los im Alarm", () => {
  const los = (nr, positionen, mengen) => ({ id: nr, projektNr: nr, titel: nr, zeitraum: { von: "2026-12-01", bis: "2027-12-31" },
    positionen, abrufe: [{ rechnungNr: "R-" + nr, mengen }], rechnungsSchluessel: [] });
  const pos = (nr, preis) => ({ nr, kurztext: "[h] x", preis, mengeLV: 100 });
  it("eine kleine Position bei 10 % Rest schlägt das volle Budget des anderen Loses", () => {
    const s = lvCockpitStand({ projekte: [{ id: "p", titel: "Muster", lose: [los("M-1", [pos("1", 1), pos("2", 1000)], { 1: 90 }), los("M-2", [pos("1", 10)], { 1: 5 })] }],
      reg: [{ nr: "R-M-1", anr: "M-1", netto: 90, von: "2027-01-01" }, { nr: "R-M-2", anr: "M-2", netto: 50, von: "2027-01-01" }],
      zuordnung: { a: { nr: "R-M-1", bestaetigt: true }, b: { nr: "R-M-2", bestaetigt: true } } });
    expect(s).toMatchObject({ alarmLose: 1, knappstePosition: { los: "M-1", nr: "1" } });
    const m = abteilungsKacheln({ lvLose: s }).find((x) => x.titel === "LV & Nachträge").metriken;
    expect(m.find((x) => x.label === "knappstes Los M-1")).toMatchObject({ wert: "10 % Rest (Position 1)", alarm: true });
  });
});

describe("Digest", () => {
  it("Einzahl und Mehrzahl statt « (e) » und « (n) »", () => {
    for (const z of DIGEST_AUSSERHALB) expect(z.text + (z.eins || "")).not.toMatch(/\((e|n)\)/);
    const zeile = (n) => digestSicht("chefin", {}, { baustellenMinus: n }).ausserhalb[0].text;
    expect([zeile(1), zeile(3)]).toEqual(["Baustelle im Minus", "Baustellen im Minus"]);
  });
});

describe("Ziele : eine Woche beginnt am Montag", () => {
  it("Ziel vom Mittwoch 23.12. : Woche 21.12.–27.12.", () => {
    const b = zieleIstBefund({ ziele: [{ id: "z", titel: "Probe", periode: "woche", datum: "2026-12-23", rolle: "einsatzleiter", status: "offen" }], todos: [], jetzt: new Date("2026-12-23T10:00:00Z") });
    expect(JSON.stringify(b)).toContain("Woche 21.12.–27.12.");
  });
});

describe("Kosten & Erlöse, Wochenbilanz", () => {
  it("die Karten folgen dem Kalender, nicht dem Text der Woche", () => {
    expect(APP).toContain("sort((a,b)=>moB(a)-moB(b)||a.title.localeCompare(b.title))");
    expect(["21.12-27.12.26", "30.11-06.12.26"].sort((a, b) => a.localeCompare(b))[0]).toBe("21.12-27.12.26");
  });
  it("was eingegangen ist, heißt eingegangen ; « Einnahmen » steht nicht mehr daneben", () => {
    expect(APP).not.toContain('tt("Einnahmen")');
    expect(APP).toContain('l="Eingegangen (netto)"');
  });
  it("die Bilanz nennt, was sie nicht zählt : abgelehnt und abwesend", () => {
    expect(APP).toContain('l="Abgelehnt (nicht gezählt)"');
    expect(APP).toContain('l="Abwesend (nicht gezählt)"');
  });
});
