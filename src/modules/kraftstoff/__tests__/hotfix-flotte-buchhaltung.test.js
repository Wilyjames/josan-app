// ============================================================
//  HOTFIX-FLOTTE · BUCHHALTUNG KRAFTSTOFF — banc de la logique pure.
//  Découpages, semaines Soll/Ist, analyse, anomalies, CSV. Données fictives.
// ============================================================
import { describe, it, expect } from "vitest";
import { kraftstoffBuchhaltung, buchhaltungCsv, CSV_KOPF } from "../buchhaltung.js";

const w = (tag, monday) => ({ tag, monday, blocks: [] });
const WEEKS = [w("KW45-2026", "2026-11-02"), w("KW46-2026", "2026-11-09")];
const FZ = [{ id: "fz-1", kennzeichen: "XX-T 1" }];
const a = (id, x) => ({ id, status: "angenommen", maId: "ma-1", name: "Testa Eins", ...x });
const ANFRAGEN = [
  a("p1", { schichtId: "KW45-2026_0_0_0", schichtInfo: { baustelle: "Baustelle Nord", datum: "2026-11-02T00:00:00Z" }, betragFreigegeben: 30, kmBerechnet: 100, fahrzeugId: "fz-1", transaktion: { betrag: 30 }, beleg: { status: "erhalten", belegBetrag: 30, liter: 8 } }),
  a("p2", { schichtId: "KW45-2026_0_1_0", schichtInfo: { baustelle: "Baustelle Nord", datum: "2026-11-03T00:00:00Z" }, betragFreigegeben: 30, kmBerechnet: 100, fahrzeugId: "fz-1", transaktion: { betrag: 30 } }),
  a("x1", { besonderheit: true, motiv: "materialabholung", betragFreigegeben: 12, createdAt: "2026-11-04T09:00:00Z", maId: "ma-2", name: "Testb Zwei" }),
  a("x2", { betragFreigegeben: 12, createdAt: "2026-11-04T10:00:00Z", maId: "ma-2", name: "Testb Zwei" }),
  a("n1", { schichtId: "KW46-2026_0_0_0", schichtInfo: { baustelle: "Baustelle Süd", datum: "2026-11-09T00:00:00Z" }, betragFreigegeben: 50 }),
  a("r1", { status: "abgelehnt", betragFreigegeben: 999, createdAt: "2026-11-04T10:00:00Z" }),
];
const PROGNOSEN = {
  "KW45-2026": { weekTag: "KW45-2026", summe: { eur: 40, anzahl: 2, offen: 0, vollstaendig: true } },
  "KW46-2026": { weekTag: "KW46-2026", summe: { eur: 50, anzahl: 1, offen: 0, vollstaendig: true } },
};

describe("BUCHHALTUNG · découpages", () => {
  const b = kraftstoffBuchhaltung({ anfragen: ANFRAGEN, weeks: WEEKS, fahrzeuge: FZ, prognosen: PROGNOSEN,
    begruendungen: { "KW45-2026": { text: "Umleitung wegen Sperrung", von: "Profil K", am: "2026-11-10T08:00:00Z" } } });
  it("seules les dépenses libérées comptent ; total", () => {
    expect(b.summe).toEqual({ anzahl: 5, betrag: 134 });
  });
  it("par semaine, mois, MA, Baustelle, véhicule, type", () => {
    expect(b.jeWoche.map((g) => [g.schluessel, g.betrag])).toEqual([["KW45-2026", 84], ["KW46-2026", 50]]);
    expect(b.jeMonat.map((g) => [g.schluessel, g.betrag])).toEqual([["2026-11", 134]]);
    expect(b.jeMa.find((g) => g.wort === "Testb Zwei").betrag).toBe(24);
    expect(b.jeBaustelle.map((g) => g.wort)).toEqual(expect.arrayContaining(["Baustelle Nord", "Baustelle Süd", "ohne Baustelle", "—"]));
    expect(Object.fromEntries(b.jeTyp.map((g) => [g.schluessel, g.betrag]))).toEqual({ plan: 110, punktuell: 12, nicht_zugeordnet: 12 });
  });
  it("€/km et l/100 km par véhicule (litres du Tankbeleg)", () => {
    const fz = b.jeFahrzeug.find((g) => g.wort === "XX-T 1");
    expect(fz).toMatchObject({ betrag: 60, km: 200, liter: 8, eurProKm: 0.3, l100: 4 });
    expect(b.jeFahrzeug.find((g) => g.schluessel === "ohne").eurProKm).toBe(null);
  });
  it("chaque semaine : prévision + tolérance, réel, écart, Begründung, statut", () => {
    const k45 = b.wochen.find((x) => x.weekTag === "KW45-2026");
    expect(k45).toMatchObject({ soll: 40, grenze: 48, abweichungEur: 20, abweichungPz: 50, status: "erklaert" });
    expect(k45.ist).toEqual({ plan: 60, punktuell: 12, nicht_zugeordnet: 12, gesamt: 84 });
    expect(k45.begruendung.von).toBe("Profil K");
    expect(b.wochen.find((x) => x.weekTag === "KW46-2026").status).toBe("im_rahmen");
  });
  it("analyse : tendance, plus grosses dépenses, anomalies", () => {
    expect(b.analyse.trend[1]).toMatchObject({ weekTag: "KW46-2026", delta: -34, deltaPz: -40.5 });
    expect(b.analyse.groesste[0].id).toBe("n1");
    expect(b.analyse.anomalien.ueberToleranz.map((x) => x.weekTag)).toEqual(["KW45-2026"]);
    expect(b.analyse.anomalien.offen).toEqual([]);
    expect(b.analyse.anomalien.doppelt).toEqual([["x1", "x2"]]);
    expect(b.analyse.anomalien.ohneBeleg).toEqual(["p2"]);
    expect(b.analyse.anomalien.nichtZugeordnet).toEqual(["x2"]);
  });
  it("la période borne les dépenses", () => {
    const c = kraftstoffBuchhaltung({ anfragen: ANFRAGEN, weeks: WEEKS, von: "2026-11-09", bis: "2026-11-15" });
    expect(c.posten.map((p) => p.id)).toEqual(["n1"]);
  });
});

describe("BUCHHALTUNG · CSV", () => {
  it("en-tête, une ligne par dépense, puis les semaines ; « ; » et virgule décimale ; champs échappés", () => {
    const b = kraftstoffBuchhaltung({ anfragen: [...ANFRAGEN, a("q1", { besonderheit: true, motiv: "sonstiges", besonderheitGrund: 'Fahrt; "Lager"', betragFreigegeben: 7.5, createdAt: "2026-11-05T08:00:00Z" })],
      weeks: WEEKS, prognosen: PROGNOSEN });
    const csv = buchhaltungCsv(b);
    const zeilen = csv.split("\r\n");
    expect(zeilen[0]).toBe(CSV_KOPF.join(";"));
    expect(csv).toContain('"Fahrt; ""Lager"""');
    expect(csv).toContain(";7,5;");
    expect(csv).toMatch(/KW45-2026;40;20;48;60;/);
  });
});
