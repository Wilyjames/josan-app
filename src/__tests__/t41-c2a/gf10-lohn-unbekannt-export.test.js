// ============================================================
//  GF-10 (train 41, couloir C2a, K4-Lücke G15) — UN LOHN INCONNU N'EST PAS
//  ZÉRO dans les fichiers (CSV, PDF, Excel), sous
//  read_from["statistik.lohn_unbekannt_export"]. AUS : le fichier d'avant, à
//  l'octet. EIN : Lohn, Kosten, Gewinn et Marge vides là où le Lohn manque, le
//  total aussi, et le motif en clair ; « x Mitarbeiter ohne Lohnsatz ».
//  Monde inventé, aucun nom de personne dans les fichiers.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { rentabilitaetExportSicht, rentabilitaetCsv, LOHN_UNBEKANNT_EXPORT_SCHALTER } from "../../modules/statistik/logic.js";
import { lohnOhneSatz } from "../../modules/statistik/firmenkosten.js";

const Z = (baustelle, extra = {}) => ({ baustelle, kunde: "K", erloes: 1000, lohn: 300, kraftstoff: 50, material: 0, unterkunft: 0,
  sonstige: 0, pauschalUmlage: 0, kosten: 350, gewinn: 650, marge: 65, ...extra });
const RES = () => ({ zeilen: [Z("BAU-A"), Z("BAU-B", { lohn: 0, kosten: 50, gewinn: 950, marge: 95, lohnFehlt: true })],
  summe: Z("Summe", { erloes: 2000, lohn: 300, kosten: 400, gewinn: 1600, marge: 80 }), ankerKey: "2026-10" });
const EIN = () => _readFromFuerBank({ [LOHN_UNBEKANNT_EXPORT_SCHALTER]: "an" });
afterEach(() => _readFromFuerBank(null));

describe("GF-10 · vue d'export d'un Lohn inconnu", () => {
  it("le nom de l'interrupteur", () => expect(LOHN_UNBEKANNT_EXPORT_SCHALTER).toBe("statistik.lohn_unbekannt_export"));

  it("AUS : la vue rend le même res, sans motif ; le CSV est celui d'avant, à l'octet", () => {
    _readFromFuerBank({});
    const res = RES();
    const s = rentabilitaetExportSicht(res, { lohnUnbekannt: true, ohneSatz: 3 });
    expect(s.res).toBe(res);
    expect(s.hinweis).toBeNull();
    expect(s.lohnUnbekannt).toBe(false);
    expect(rentabilitaetCsv(s.res, { hinweis: s.hinweis })).toBe(rentabilitaetCsv(res));
    expect(rentabilitaetCsv(res)).not.toContain("unbekannt");
  });

  it("EIN : un chantier sans Lohn déposé — ses colonnes et la Summe vides, le motif le nomme", () => {
    EIN();
    const s = rentabilitaetExportSicht(RES(), {});
    const b = s.res.zeilen.find((z) => z.baustelle === "BAU-B");
    expect(b).toMatchObject({ lohn: null, kosten: null, gewinn: null, marge: null, lohnUnbekannt: true });
    expect(s.res.zeilen.find((z) => z.baustelle === "BAU-A").lohn).toBe(300);
    expect(s.res.summe.gewinn).toBeNull();
    expect(s.hinweis).toContain("Lohn unbekannt für 1 Baustelle(n): BAU-B");
    const csv = rentabilitaetCsv(s.res, { hinweis: s.hinweis });
    expect(csv).toContain("BAU-B;K;1000,00;unbekannt;50,00");
    expect(csv.trim().split("\r\n").pop()).toMatch(/^Hinweis;/);
  });

  it("EIN : toute la période sans Lohn — toutes les lignes vides", () => {
    EIN();
    const s = rentabilitaetExportSicht(RES(), { lohnUnbekannt: true });
    expect(s.res.zeilen.every((z) => z.lohnUnbekannt)).toBe(true);
    expect(s.hinweis).toMatch(/^Lohn unbekannt: Für diesen Zeitraum/);
  });

  it("EIN : des hommes sans taux — le motif les COMPTE, sans nom", () => {
    EIN();
    const res = { zeilen: [Z("BAU-A")], summe: Z("Summe") };
    const s = rentabilitaetExportSicht(res, { ohneSatz: 2 });
    expect(s.hinweis).toBe("2 Mitarbeiter ohne Lohnsatz: Ihre Stunden zählen mit 0 € — Lohn und Kosten sind zu niedrig, Gewinn und Marge zu hoch.");
    expect(s.res.zeilen[0].lohn).toBe(300);
  });

  it("lohnOhneSatz compte les personnes avec heures payées et sans taux, dans la période", () => {
    const geld = { all: [
      { id: "e1", name: "MA Eins", date: "2026-10-05" }, { id: "e2", name: "MA Eins", date: "2026-10-06" },
      { id: "e3", name: "MA Zwei", date: "2026-10-07" }, { id: "e4", name: "MA Drei", date: "2026-10-08" },
      { id: "e5", name: "MA Vier", date: "2025-01-08" } ],
      netBy: { e1: 8, e2: 8, e3: 8, e4: 0, e5: 8 }, rateBy: { e1: 0, e2: 0, e3: 15 } };
    expect(lohnOhneSatz(geld, { periode: "monat", anker: new Date(2026, 9, 15, 12) })).toBe(1);
    expect(lohnOhneSatz(null)).toBe(0);
  });
});
