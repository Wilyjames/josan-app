import { describe, it, expect } from "vitest";
import { anwenden, bisVon, bisZeilen, daZeilen, gesteZeilen, grundZeilen, gruppen, klarDa, kwVon, montagVon, personLage, pruefenZeilen, wegSeit, wegZeilen, zaehlen } from "../form.js";

const W = "2026-12-28", V = "2026-12-21", heute = "2026-12-26";
const p = (id, x = {}) => ({ id, name: id, letzte: "2026-12-22", ...x }), lage = (x, zeilen = [], woche = W) => personLage(x, { zeilen, woche, heute });

describe("Wer ist da? : die Woche", () => {
  it("Montag und KW, auch über den Jahreswechsel", () => {
    expect(montagVon("2027-01-03")).toBe(W); expect(kwVon(W)).toBe(53); expect(kwVon("2027-01-04")).toBe(1); expect(kwVon("2026-10-26")).toBe(44);
  });
  it("« bis » schreibt jede Woche, die letzte nur bis zu diesem Tag", () => {
    const z = gesteZeilen({ maId: "a", woche: W, stand: "nicht", grund: "Schule", bis: "2027-01-13" });
    expect(z.map((x) => [x.woche, x.tage])).toEqual([[W, null], ["2027-01-04", null], ["2027-01-11", [1, 2, 3]]]); expect(z.every((x) => x.grund === "Schule")).toBe(true);
  });
  it("alle sieben Tage sind die ganze Woche ; « da » trägt weder Tage noch Grund", () => {
    expect(gesteZeilen({ maId: "a", woche: W, stand: "nicht", tage: [7, 1, 2, 3, 4, 5, 6] })[0].tage).toBeNull();
    expect(gesteZeilen({ maId: "a", woche: W, stand: "da", tage: [1], grund: "x" })[0]).toEqual({ ma_id: "a", woche: W, stand: "da", tage: null, grund: null });
  });
  it("ein neues « bis » ersetzt das alte : kürzer nimmt die Wochen weg, länger schreibt dazu", () => {
    const eins = anwenden([{ ma_id: "a", woche: "2027-02-01", stand: "nicht", tage: null, grund: null }], bisZeilen([], { maId: "a", woche: W, bis: "2027-01-13" })).zeilen; expect(bisVon(eins, "a", W)).toBe("2027-01-13");
    const kurz = anwenden(eins, bisZeilen(eins, { maId: "a", woche: W, bis: "2026-12-30" })); expect(kurz.zeilen.map((z) => [z.woche, z.tage]).sort()).toEqual([[W, [1, 2, 3]], ["2027-02-01", null]]); expect(bisVon(kurz.zeilen, "a", W)).toBe("2026-12-30");
    expect(bisVon(anwenden(kurz.zeilen, kurz.vorher).zeilen, "a", W)).toBe("2027-01-13"); expect(bisVon(anwenden(eins, bisZeilen(eins, { maId: "a", woche: W, bis: "2027-01-24" })).zeilen, "a", W)).toBe("2027-01-24");
  });
  it("« Verfügbar » nach « bis » nimmt die ganze Reihe zurück ; eine spätere, eigene Abwesenheit bleibt ; das Wort gilt für alle Wochen", () => {
    const alt = anwenden([{ ma_id: "a", woche: "2027-02-01", stand: "nicht", tage: null, grund: null }], bisZeilen([], { maId: "a", woche: W, bis: "2027-01-13" })).zeilen, r = anwenden(alt, daZeilen(alt, "a", W));
    expect(r.zeilen.map((z) => [z.woche, z.stand]).sort()).toEqual([[W, "da"], ["2027-02-01", "nicht"]]); expect(anwenden(r.zeilen, r.vorher).zeilen).toHaveLength(4); expect(daZeilen(r.zeilen, "a", W)).toHaveLength(1);
    expect(grundZeilen(alt, "a", W, "Schule").map((z) => [z.woche, z.tage, z.grund])).toEqual([[W, null, "Schule"], ["2027-01-04", null, "Schule"], ["2027-01-11", [1, 2, 3], "Schule"]]); expect(grundZeilen([], "a", W, "Privat")[0].stand).toBe("nicht");
  });
  it("« bis » zeigt nichts bei einzelnen Tagen ; eine ganze Woche geht bis Sonntag", () => { const z = (tage) => [{ ma_id: "a", woche: W, stand: "nicht", tage }]; expect(bisVon(z([4, 5]), "a", W)).toBeNull(); expect(bisVon(z(null), "a", W)).toBe("2027-01-03"); expect(bisVon([], "a", W)).toBeNull(); });
  it("« Arbeitet nicht mehr hier » nimmt mit, was für später gesagt war ; Rückgängig bringt es wieder", () => {
    const alt = gesteZeilen({ maId: "a", woche: W, stand: "nicht", bis: "2027-01-17" }), g = wegZeilen(alt, "a", W), { zeilen, vorher } = anwenden(alt, g);
    expect(zeilen.map((z) => [z.woche, z.stand])).toEqual([[W, "weg"]]); expect(wegSeit(zeilen, "a", "2027-02-01")).toBeTruthy(); expect(anwenden(zeilen, vorher).zeilen).toHaveLength(alt.length);
  });
  it("Rückgängig bringt genau den Stand davor", () => {
    const alt = [{ ma_id: "a", woche: W, stand: "da", tage: null, grund: null }], { zeilen, vorher } = anwenden(alt, [...gesteZeilen({ maId: "a", woche: W, stand: "nicht" }), ...gesteZeilen({ maId: "b", woche: W, stand: "da" })]);
    expect(zeilen).toHaveLength(2); expect(anwenden(zeilen, vorher).zeilen).toEqual(alt);
  });
});
describe("Wer ist da? : die Person", () => {
  it("ohne Zeile nicht geprüft ; die Vorwoche ist nur der Anfang, bis « Woche geprüft » sie schreibt", () => {
    const alt = [{ ma_id: "a", woche: V, stand: "nicht", tage: null, grund: "Schule" }], l = lage(p("a"), alt);
    expect(l.stand).toBeNull(); expect(l.start.stand).toBe("nicht"); expect(zaehlen([l]).offen).toBe(1);
    const neu = pruefenZeilen({ personen: [p("a"), p("b")], zeilen: alt, woche: W }); expect(neu).toEqual([{ ma_id: "a", woche: W, stand: "nicht", tage: null, grund: "Schule" }]);
  });
  it("einzelne Tage der Vorwoche gelten nicht wieder", () => expect(lage(p("a"), [{ ma_id: "a", woche: V, stand: "nicht", tage: [2], grund: null }]).start.stand).toBe("da"));
  it("« Arbeitet nicht mehr hier » dauert, bis eine neuere Zeile etwas anderes sagt", () => {
    const z = [{ ma_id: "a", woche: "2026-11-02", stand: "weg" }]; expect(wegSeit(z, "a", W)).toBeTruthy(); expect(lage(p("a"), z).stand).toBe("weg"); expect(wegSeit(z, "a", "2026-10-26")).toBeNull();
    expect(wegSeit([...z, { ma_id: "a", woche: V, stand: "da" }], "a", W)).toBeNull(); expect(pruefenZeilen({ personen: [p("a")], zeilen: z, woche: W })).toEqual([]);
  });
  it("vier Wochen ohne Schicht fragen nach, wer im Plan steht nicht ; ein eigenes Nein fragt immer", () => {
    expect(lage(p("a", { letzte: "2026-11-20" })).fragen).toEqual(["lange"]); expect(lage(p("a", { letzte: null })).fragen).toEqual(["lange"]); expect(lage(p("a", { letzte: null, imPlan: 2 })).fragen).toEqual([]);
    expect(lage(p("a", { selbst: { "2026-12-29": "nein" } })).fragen).toEqual(["selbst"]);
  });
  it("die ganze Woche Urlaub oder krank : nichts einzutragen", () => {
    const u = ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"], l = lage(p("a", { urlaub: u })); expect(l.ganzFort).toBe(true); expect(l.fragen).toEqual([]); expect(zaehlen([l]).fort).toBe(1); expect(gruppen([l]).fort).toHaveLength(1);
  });
  it("ein Druck für alle Klaren : wer arbeitet und nichts sagt, niemand sonst", () => {
    const l = [p("a"), p("b", { letzte: "2026-10-01" }), p("c", { selbst: { "2026-12-30": "nein" } }), p("d", { letzte: null, imPlan: 1 })].map((x) => lage(x)); expect(klarDa(l).map((x) => x.id)).toEqual(["a", "d"]);
  });
});
