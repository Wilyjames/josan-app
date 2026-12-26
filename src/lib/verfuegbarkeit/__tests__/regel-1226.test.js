// Die eine Regel « Wer ist da? » (26.12.2026 ; clé plan:verfuegbarkeit_woche_1226). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { werIstDa, wocheVon } from "../regel1226.js";

const W = "2026-12-28", z = (stand, mehr = {}) => ({ ma_id: "a", woche: W, stand, tage: null, ...mehr }), r = (o) => { const x = werIstDa({ maId: "a", tag: "2026-12-30", ...o }); return [x.wort, x.quelle]; };
describe("werIstDa : dans l'ordre du Chef", () => {
  it("rien de dit : « offen », la liste des Mitarbeiter fait loi", () => { expect(werIstDa({ maId: "a", tag: W })).toEqual({ wort: "offen", quelle: null, text: "nicht geprüft", widerspruch: null }); expect(r({ zeilen: [z("nicht", { ma_id: "b" })] })).toEqual(["offen", null]); });
  it("Austritt : après le dernier jour, jamais ce jour-là", () => { expect(r({ austritt: "2026-12-29", zeilen: [z("da")] })).toEqual(["nein", "austritt"]); expect(r({ austritt: "2026-12-30" })).toEqual(["offen", null]); });
  it("« weg » dure jusqu'à une ligne plus récente ; une ligne d'avant ne compte pas pour cette semaine", () => {
    expect(r({ zeilen: [z("weg", { woche: "2026-11-02" })] })).toEqual(["nein", "weg"]); expect(r({ zeilen: [z("da", { woche: "2026-12-21" }), z("weg", { woche: "2026-11-02" })] })).toEqual(["offen", null]);
    expect(r({ zeilen: [z("nicht", { woche: "2026-12-21" })] })).toEqual(["offen", null]); expect(r({ zeilen: [z("weg", { woche: "2027-01-04" })] })).toEqual(["offen", null]);
  });
  it("Urlaub et krank avant le mot de l'Einsatzleiter ; le texte ne dit jamais « krank »", () => { expect(r({ urlaub: true, zeilen: [z("da")] })).toEqual(["nein", "urlaub"]); const k = werIstDa({ maId: "a", tag: W, krank: true, zeilen: [z("da")] }); expect([k.wort, k.quelle, k.text]).toEqual(["nein", "krank", "abwesend"]); });
  it("certains jours seulement ; liste vide = toute la semaine", () => { expect(r({ zeilen: [z("nicht", { tage: [3] })] })).toEqual(["nein", "leitung"]); expect(r({ zeilen: [z("nicht", { tage: [1, 2] })] })).toEqual(["ja", "leitung"]); expect(r({ zeilen: [z("nicht", { tage: [] })] })).toEqual(["nein", "leitung"]); });
  it("les deux mots se contredisent : celui de l'Einsatzleiter compte, l'autre est montré", () => { expect(werIstDa({ maId: "a", tag: W, zeilen: [z("da")], maWort: "nein" })).toMatchObject({ wort: "ja", quelle: "leitung", widerspruch: { selbst: "nein" } }); expect(werIstDa({ maId: "a", tag: W, zeilen: [z("nicht")], maWort: "nein" }).widerspruch).toBeNull(); expect(r({ maWort: "nein" })).toEqual(["nein", "selbst"]); });
  it("dates avec une heure, dimanche et Nouvel An", () => { expect(r({ tag: "2027-01-03", zeilen: [z("nicht", { woche: `${W}T00:00:00Z`, tage: [7] })] })).toEqual(["nein", "leitung"]); expect(r({ tag: "2027-01-04", zeilen: [z("nicht")] })).toEqual(["offen", null]); });
});
describe("wocheVon", () => {
  it("sept jours, un seul mot", () => {
    const w = (o) => wocheVon({ maId: "a", woche: W, ...o }).wort; expect([w({}), w({ zeilen: [z("da")] }), w({ zeilen: [z("nicht")] }), w({ zeilen: [z("nicht", { tage: [1] })] }), w({ urlaub: ["2026-12-29"] }), w({ krank: true }), w({ maWorte: { "2026-12-28": "ja" } })]).toEqual(["offen", "ja", "nein", "teils", "teils", "nein", "ja"]);
    expect(wocheVon({ maId: "a", woche: W }).tage.map((t) => t.tag)).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
  });
});
