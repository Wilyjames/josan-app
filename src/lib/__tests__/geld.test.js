// Tests de CARACTÉRISATION : comportement ACTUEL de src/lib/geld.js
// (appariement Rechnungsregister ↔ Einsätze, forderungen, kostenmodell).
import { describe, it, expect, beforeEach } from "vitest";
import { isRegStorno, nrmBst, buildGeld, kostenmodellRechnen, normFin, FIN_DEF } from "../geld.js";
import { normSd, setPausenregel, PAUSE_DEF } from "../lohn.js";

beforeEach(() => setPausenregel(PAUSE_DEF()));

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function mkData() {
  const b = {
    addr: "", rechnr: "R-100", titles: ["Köln Süd", "", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" })),
    pers: [mkPers()], mat: [],
  };
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB Netz", anr: "A123" };
  b.pers[0].perDay[0] = { funktion: "100 SiPO", gemeldet: "Max Muster", abgerechnet: "", auto: "x" };
  const sd = normSd({ mitarbeiter: [{ id: "m1", name: "Max Muster" }], loehne: { m1: { std: 18, "100 SiPO": 21 } } });
  return { weeks: [{ tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] }], stammdaten: sd };
}
const EID = "13.07-19.07.26_0_0_0";

describe("isRegStorno / nrmBst", () => {
  it("toute racine 'storn' (insensible à la casse) = annulée", () => {
    expect(isRegStorno("Storniert")).toBe(true);
    expect(isRegStorno("STORNO")).toBe(true);
    expect(isRegStorno("Stornierung")).toBe(true);
    expect(isRegStorno("offen")).toBe(false);
    expect(isRegStorno(null)).toBe(false);
  });
  it("nrmBst : trim + minuscules + espaces compactés", () => {
    expect(nrmBst("  Köln   HBF  ")).toBe("köln hbf");
    expect(nrmBst(null)).toBe("");
  });
});

describe("normFin — valeurs par défaut", () => {
  it("marge cible 20, listes vides", () => {
    const F = normFin(null);
    expect(F.margeZiel).toBe(20);
    expect(F.rechnungen).toEqual([]);
    expect(FIN_DEF.margeZiel).toBe(20);
  });
});

describe("buildGeld — moteur d'appariement facture ↔ Einsatz", () => {
  it("Rechnungs-Nr du Kasten = maßgeblich : l'eingNetto est alloué à l'Einsatz", () => {
    const g = buildGeld(mkData(), null, { rechnreg: { rows: [{ nr: "R-100", eingNetto: 1000, offen: 0, status: "", anr: "", baustelle: "", von: null, bis: null }] } });
    expect(g.erloes[EID]).toBeCloseTo(1000, 5);
    expect(g.unmatched).toEqual([]);
    expect(g.forderungen).toEqual([]);
  });
  it("le Lohn est calculé au passage : 450 min × 21 €/h = 157,50 €", () => {
    const g = buildGeld(mkData(), null, {});
    expect(g.lohnBy[EID]).toBeCloseTo(157.5, 5);
    expect(g.netBy[EID]).toBe(450);
  });
  it("facture storno du register → ignorée (pas d'allocation)", () => {
    const g = buildGeld(mkData(), null, { rechnreg: { rows: [{ nr: "R-100", eingNetto: 1000, offen: 0, status: "storniert" }] } });
    expect(g.erloes[EID]).toBeUndefined();
  });
  it("offen > 0 → forderung ; eingNetto sans correspondance → unmatched", () => {
    const g = buildGeld(mkData(), null, { rechnreg: { rows: [
      { nr: "R-100", eingNetto: 0, offen: 500, status: "" },
      { nr: "R-999", eingNetto: 200, offen: 0, status: "", anr: "", baustelle: "" },
    ] } });
    expect(g.forderungen).toHaveLength(1);
    expect(g.forderungen[0].nr).toBe("R-100");
    expect(g.unmatched).toHaveLength(1);
    expect(g.unmatched[0].nr).toBe("R-999");
  });
  it("BIZARRERIE : une A-Nummer réglée via Rechnungs-Nr reste listée dans anrOffen (seul r.anr est comparé)", () => {
    const g = buildGeld(mkData(), null, { rechnreg: { rows: [{ nr: "R-100", eingNetto: 1000, offen: 0, status: "", anr: "", baustelle: "" }] } });
    expect(g.erloes[EID]).toBeCloseTo(1000, 5); // bien alloué…
    expect(g.anrOffen.map(x => x.anr)).toEqual(["A123"]); // …mais A123 apparaît quand même « offen »
  });
  it("repli sur l'A-Nummer quand la Rechnungs-Nr ne matche pas", () => {
    const data = mkData();
    data.weeks[0].blocks[0].rechnr = ""; // pas de nr au Kasten
    const g = buildGeld(data, null, { rechnreg: { rows: [{ nr: "R-777", eingNetto: 300, offen: 0, status: "", anr: "A123", baustelle: "" }] } });
    expect(g.erloes[EID]).toBeCloseTo(300, 5);
  });
});

describe("kostenmodellRechnen — répartition des coûts fixes", () => {
  it("10 €/Einsatztag sur 2 Einsätze même fonction → soll 20, réparti au prorata du net", () => {
    const pe = [
      { id: "a", funktion: "100 SiPO", name: "Max", net: 450, auto: false, wirk: { fuel: true } },
      { id: "b", funktion: "100 SiPO", name: "Eva", net: 450, auto: false, wirk: { fuel: true } },
    ];
    const r = kostenmodellRechnen({ kostenmodell: [{ betrag: 10, einheit: "tag", funktion: "" }] }, pe, "monat");
    expect(r.zeilen).toHaveLength(1);
    expect(r.zeilen[0].soll).toBe(20);
    expect(r.kmBy.a).toBeCloseTo(10, 5);
    expect(r.kmBy.b).toBeCloseTo(10, 5);
  });
  it("mode 'woche' : les montants mensuels par MA sont pondérés 12/52", () => {
    const pe = [{ id: "a", funktion: "100 SiPO", name: "Max", net: 450, auto: false, wirk: { fuel: true } }];
    const r = kostenmodellRechnen({ kostenmodell: [{ betrag: 52, einheit: "monat_ma", funktion: "" }] }, pe, "woche");
    expect(r.zeilen[0].soll).toBeCloseTo(12, 5);
  });
  it("montant nul ou base vide → ligne ignorée", () => {
    const r = kostenmodellRechnen({ kostenmodell: [{ betrag: 0, einheit: "tag" }] }, [], "monat");
    expect(r.zeilen).toEqual([]);
    expect(r.kmBy).toEqual({});
  });
});
