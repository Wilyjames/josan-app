// MA-3, 26.12.2026 — die Quelle hinter « Woher weißt du das? » : sie fragt das Datencenter für genau die Baustelle und die Zeit der Frage, bis heute, mit den Rechten des LN-Schirms.
import { describe, it, expect, vi } from "vitest";
const rufe = [];
vi.mock("../../modules/datencenter/nachweisPaketVorbereiten.js", () => ({ kastenDeckungLesen: async (a) => { rufe.push(a); return { deckung: { ergebnis: "gedeckt", fehlend: [], belege: [], anteil: { gedeckt: 3, anwendbar: 3 }, anforderung: null }, gelesen: ["weeks"], fehlendeQuellen: [], dossiers: [] }; } }));
import { QUELLEN } from "../../modules/assistent/wissen/fragen-quellen/ln.js";
import { wochen } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";

const f = (baustelle = "bahnhof muster", montag = "2026-12-14", sonntag = "2026-12-20") => ({ text: "woher : x", baustelle, zeit: { heute: "2026-12-16", genannt: "woche", woche: { montag, sonntag, kw: 51 } } });
describe("Quelle lnDeckung", () => {
  it("nur die Kästen dieser Baustelle, nur bis heute, mit dem Profil", async () => {
    const a = await QUELLEN.lnDeckung({ weeks: wochen(), drole: "lnb" }, f());
    expect(a.anteil).toEqual({ gedeckt: 3, anwendbar: 3 }); expect(rufe).toHaveLength(1);
    expect(rufe[0]).toMatchObject({ kaesten: ["KW50|0", "KW51|0", "KW52|0"], zeitraum: { von: "2026-12-14", bis: "2026-12-16" }, drole: "lnb" });
  });
  it("ohne den LN-Schirm und ohne Baustelle im Plan wird nichts gelesen", async () => {
    expect(await QUELLEN.lnDeckung({ weeks: wochen(), drole: "fuhrpark" }, f())).toBe(null); expect(await QUELLEN.lnDeckung({ weeks: wochen(), drole: "einsatzleiter" }, f())).toBe(null);
    expect(await QUELLEN.lnDeckung({ weeks: wochen(), drole: "lnb" }, f("Musterstadt"))).toBe(null); expect(rufe).toHaveLength(1);
  });
});
