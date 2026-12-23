// A6 lot 8 (23.12.2026) — der Kopf « Monat / Jahr » eines LN trägt den Monat SEINES Blattes (clé ln:monat_je_blatt_1223, AUS).
import { afterEach, describe, expect, it } from "vitest";
import { lnwEntwurf } from "../../lib/lnw.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const TAGE = ["2026-07-30", "2026-07-31", "2026-08-03", "2026-12-28"];
const einsaetze = (n = 5) => TAGE.flatMap((datum, k) => Array.from({ length: n }, (_, i) => ({ sid: `s${k}${i}`, datum, name: `Test Mensch${i}`, funktion: "100 SI", von: "07:00", bis: "15:00", pause: 30, status: "ok" })));
const baue = (typ, n) => lnwEntwurf({ kunde: { name: "Kunde Muster", lnwTyp: typ }, periode: { von: "2026-07-30", bis: "2027-01-08" }, einsaetze: einsaetze(n), kopf: { baustelle: "Musterstadt" } });
const werte = (e, feld) => Object.entries(e.entwurf.felder).filter(([k]) => k.endsWith("_" + feld)).map(([, v]) => v.wert);
afterEach(() => schalterLeserSetzen(null));
describe("LN : Monat je Blatt", () => {
  it("AUS : wie bisher der ganze Zeitraum auf jedem Blatt", () => {
    expect(new Set(werte(baue("FWD"), "monatJahr"))).toEqual(new Set(["07 / 08 / 09 / 10 / 11 / 12 / 01 / 2026 / 2027"]));
  });
  it("AN : jedes Blatt seinen Monat, sechs Ziffern", () => {
    schalterLeserSetzen(() => ({ "ln:monat_je_blatt_1223": "an" }));
    const e = baue("FWD"), m = werte(e, "monatJahr"), d = werte(e, "datum");
    expect(m).toHaveLength(d.length);
    m.forEach((x, i) => { expect(x.replace(/\D/g, "")).toHaveLength(6); expect(x).toBe(`${d[i].slice(3, 5)} / ${d[i].slice(6)}`); });
    expect(new Set(m).size).toBe(3);
  });
  it("AN : dieselben Zeilen, nur der Kopf ändert sich", () => {
    const aus = baue("FWD"); schalterLeserSetzen(() => ({ "ln:monat_je_blatt_1223": "an" })); const an = baue("FWD");
    expect(an.entwurf.tabellen).toEqual(aus.entwurf.tabellen);
    const ohne = (e) => Object.fromEntries(Object.entries(e.entwurf.felder).filter(([k]) => !k.endsWith("_monatJahr")));
    expect(ohne(an)).toEqual(ohne(aus));
  });
});

describe("LN : jede Baustelle behält ihren eigenen Nachweis", () => {
  const mit = (akte) => lnwEntwurf({ kunde: { name: "Kunde Muster", lnwTyp: "FWD" }, periode: { von: "2026-07-30", bis: "2026-08-03" }, einsaetze: einsaetze(2), kopf: { baustelle: "Musterstadt" }, akte }).entwurf.akte;
  it("die Akte kommt als Fiche oder als Nummer : gespeichert wird die Nummer, nie « [object Object] »", () => {
    expect(mit({ nummer: "AKTE-2026-0007", namen: ["Musterstadt"] })).toBe("AKTE-2026-0007");
    expect(mit("AKTE-2026-0008")).toBe("AKTE-2026-0008");
    for (const leer of [null, "", {}, { nummer: null }]) expect(mit(leer)).toBe(null);
  });
});
