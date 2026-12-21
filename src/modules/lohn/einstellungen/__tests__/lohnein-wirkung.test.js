// P1 P49 (14.11.2026, train 42, LE-b) — les Lohn-Einstellungen arrivent au calcul.
// AUS (défaut) : le calcul garde ses constantes, même avec des versions posées.
// EIN : F1 (minijob.grenze) et A9 (fz.ganzeSchicht) se lisent « gültig ab ».
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { lohnEinstellungenAnwenden, lohnEinstellungWert, monatVonDatum } from "../../../../lib/lohnEinstellungenWirkung.js";
import { minijobGrenze, zuschlagStundenOpt, MINIJOB_GRENZE_EUR, FZ_GANZE_SCHICHT } from "../../../../lib/lnOptimierung.js";
import { netMinutes, normSd } from "../../../../lib/lohn.js";
import { berechneLohnMonat } from "../../logic.js";

const AN = () => schalterLeserSetzen(() => ({ "lohn:einstellungen": "ein" }));
const AUS = () => schalterLeserSetzen(() => ({}));
const V = (schluessel, wert, gueltigAb, ts = "2026-11-14T10:00:00Z") => ({ schluessel, wert, gueltigAb, ts });

afterEach(() => { lohnEinstellungenAnwenden([]); schalterLeserSetzen(null); });

describe("P49 · la feuille lohnEinstellungenWirkung", () => {
  it("AUS : le standard, même avec des versions posées", () => {
    AUS(); lohnEinstellungenAnwenden([V("minijob.grenze", 700, "2026-01")]);
    expect(lohnEinstellungWert("minijob.grenze", "2026-12", 603)).toBe(603);
    schalterLeserSetzen(() => ({ "lohn:einstellungen": "an" }));   // seul « ein » allume
    expect(lohnEinstellungWert("minijob.grenze", "2026-12", 603)).toBe(603);
  });
  it("EIN : la version « gültig ab » ≤ mois ; avant, sans date, illisible = standard", () => {
    AN(); lohnEinstellungenAnwenden([V("minijob.grenze", 650, "2027-01"), V("minijob.grenze", 620, "2026-12"), V("minijob.grenze", 630, "2026-12", "2026-11-14T11:00:00Z"), V("minijob.grenze", "x", "2028-01"), { schluessel: "minijob.grenze", wert: 1, gueltigAb: "kaputt" }]);
    expect(lohnEinstellungWert("minijob.grenze", "2026-11", 603)).toBe(603);
    expect(lohnEinstellungWert("minijob.grenze", "2026-12", 603)).toBe(630);   // même mois : la plus récente
    expect(lohnEinstellungWert("minijob.grenze", new Date(2027, 5, 3), 603)).toBe(650);
    expect(lohnEinstellungWert("minijob.grenze", "2028-02", 603)).toBe(603);   // illisible → standard
    expect(lohnEinstellungWert("minijob.grenze", null, 603)).toBe(603);
    expect(monatVonDatum("2026-12-31")).toBe("2026-12"); expect(monatVonDatum("2026-13")).toBe(null);
  });
});

describe("P49 · F1 minijobGrenze", () => {
  it("AUS et sans mois : comme avant (sd.minijobGrenze, sinon 603)", () => {
    AUS(); lohnEinstellungenAnwenden([V("minijob.grenze", 700, "2026-01")]);
    expect(minijobGrenze({}, "2026-12")).toBe(MINIJOB_GRENZE_EUR);
    expect(minijobGrenze({ minijobGrenze: "556,5" }, "2026-12")).toBe(556.5);
    AN();
    expect(minijobGrenze({}, undefined)).toBe(MINIJOB_GRENZE_EUR);
    expect(minijobGrenze({ minijobGrenze: 520 })).toBe(520);
  });
  it("EIN : la version du mois l'emporte", () => {
    AN(); lohnEinstellungenAnwenden([V("minijob.grenze", 700, "2027-01")]);
    expect(minijobGrenze({ minijobGrenze: 520 }, "2026-12")).toBe(520);
    expect(minijobGrenze({ minijobGrenze: 520 }, "2027-01")).toBe(700);
  });
  it("EIN : une version illisible ou 0 retombe sur sd.minijobGrenze, puis sur 603 (relecture a2-droits)", () => {
    AN();
    for (const w of ["x", 0, -5, null, ""]) {
      lohnEinstellungenAnwenden([{ schluessel: "minijob.grenze", wert: w, gueltigAb: "2026-01", ts: "t" }]);
      expect(minijobGrenze({ minijobGrenze: 520 }, "2026-12"), String(w)).toBe(520);
      expect(minijobGrenze({}, "2026-12"), String(w)).toBe(MINIJOB_GRENZE_EUR);
    }
  });
});

describe("P49 · A9 fz.ganzeSchicht", () => {
  const sd = { feiertagGanzeSchichtAb: "2026-01-01", lnAbgleichAb: "2026-01-01" };
  const r = { typ: "feiertag" }, base = new Date(2026, 11, 25);
  const ctx = { m: 300, mNach: 0, mitternacht: false, pauseMin: 0, net: 480, fey: new Set(["2026-12-25"]), startTag: "2026-12-25", fensterLos: true };
  it("AUS : la constante du code", () => {
    AUS(); lohnEinstellungenAnwenden([V("fz.ganzeSchicht", !FZ_GANZE_SCHICHT, "2026-01")]);
    const aus = zuschlagStundenOpt(sd, r, base, ctx, 3);
    AN(); lohnEinstellungenAnwenden([]);
    expect(zuschlagStundenOpt(sd, r, base, ctx, 3)).toBe(aus);
  });
  it("EIN : la version « aus » rend les heures d'avant (alt)", () => {
    AN(); lohnEinstellungenAnwenden([V("fz.ganzeSchicht", false, "2026-12")]);
    expect(zuschlagStundenOpt(sd, r, base, ctx, 3)).toBe(3);
    expect(zuschlagStundenOpt(sd, r, new Date(2026, 10, 1), { ...ctx, fey: new Set(["2026-11-01"]), startTag: "2026-11-01" }, 3))
      .toBe(zuschlagStundenOpt(sd, r, new Date(2026, 10, 1), { ...ctx, fey: new Set(["2026-11-01"]), startTag: "2026-11-01" }, 3));
  });
});

describe("P49 · AUS identique sur un mois entier", () => {
  it("berechneLohnMonat : AUS avec versions = sans versions ; EIN sans version = AUS", () => {
    const sd = normSd({ mitarbeiter: [{ id: "a", name: "MA Eins", vertrag: "vollzeit_168" }, { id: "b", name: "MA Zwei", vertrag: "geringfuegig" }], loehne: { a: { std: 20 }, b: { std: 15 } } });
    const E = (iso, von, bis, i, name = "MA Eins") => { const d = new Date(iso + "T00:00:00"); return { id: "e" + i, name, date: d, von, bis, uhrzeit: `${von}-${bis}`, net: netMinutes(von, bis, d, `${von}-${bis}`), funktion: "100 SI", status: "", baustelle: "B1" }; };
    const es = [E("2026-12-11", "08:00", "12:00", 1), E("2026-12-24", "22:00", "06:00", 2), E("2026-12-25", "08:00", "18:00", 3), E("2026-12-26", "06:00", "18:00", 4, "MA Zwei")];
    const K = { nurBestaetigt: false, rundung: "none" };
    AUS(); lohnEinstellungenAnwenden([]);
    const ref = JSON.stringify(berechneLohnMonat({ einsaetze: es, sd, konfig: K, monat: "2026-12" }));
    lohnEinstellungenAnwenden([V("fz.ganzeSchicht", !FZ_GANZE_SCHICHT, "2026-01"), V("minijob.grenze", 100, "2026-01")]);
    expect(JSON.stringify(berechneLohnMonat({ einsaetze: es, sd, konfig: K, monat: "2026-12" }))).toBe(ref);
    AN(); lohnEinstellungenAnwenden([]);
    expect(JSON.stringify(berechneLohnMonat({ einsaetze: es, sd, konfig: K, monat: "2026-12" }))).toBe(ref);
  });
});
