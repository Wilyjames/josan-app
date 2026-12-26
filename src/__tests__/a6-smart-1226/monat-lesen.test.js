// A6 · 26.12.2026 — die Lage liest ab dem 25. den laufenden Monat selbst ; eine Lücke ist nie « 0 ». Erfundene Zahlen.
import { describe, expect, it } from "vitest";
import { abHeute, vorschauAus, vorschauLesen } from "../../modules/lohn/monatVorschau1226.js";
const J = new Date("2026-12-26T10:00:00Z"), P = { punkte: [{ id: "ist", label: "Zeiten", offen: 3 }, { id: "ln", label: "LN", offen: 0 }] };
const D = (x = {}) => ({ darf: true, monat: "2026-12", abschluss: {}, klaerungen: [], pruefung: P, ...x });
describe("Monat der Lohnbuchhaltung", () => {
  it("gelesen : ein Fakt mit seinen offenen Punkten ; nichts offen oder geschlossen : leer, also gemessen", () => {
    expect(vorschauAus(D(), J)).toEqual({ monatNichtAbschliessbar: [{ id: "monat|2026-12", name: "2026-12", stand: "offen", betroffen: [{ id: "ist", label: "Zeiten", anzahl: 3 }] }] });
    expect(vorschauAus(D({ pruefung: { punkte: [] } }), J)).toEqual({ monatNichtAbschliessbar: [] }); expect(vorschauAus(D({ pruefung: null, abschluss: { "2026-12": { status: "geschlossen" } } }), J)).toEqual({ monatNichtAbschliessbar: [] });
  });
  it("eine Lücke, ein anderer Monat oder kein Recht : null, die Zeile bleibt « nicht gelesen »", () => {
    for (const d of [null, { darf: false }, D({ abschluss: null }), D({ klaerungen: null }), D({ pruefung: null }), D({ monat: "2026-11" })]) expect(vorschauAus(d, J)).toBe(null);
  });
  it("ist der November noch dran, wird der Dezember eigens gelesen ; ohne Recht wird nichts mehr gefragt", async () => {
    const rufe = [], lesen = async (o) => { rufe.push(o.monat); return D(); };
    expect((await vorschauLesen("lohn", { jetzt: J, geteilt: async () => ({ D: D({ monat: "2026-11" }) }), lesen })).monatNichtAbschliessbar).toHaveLength(1); expect(rufe).toEqual(["2026-12"]);
    expect(await vorschauLesen("lohn", { jetzt: J, geteilt: async () => ({ D: D() }), lesen })).not.toBe(null); expect(await vorschauLesen("lohn", { jetzt: J, geteilt: async () => ({ D: { darf: false } }), lesen })).toBe(null); expect(rufe).toHaveLength(1);
  });
  it("vor dem 25. wird nichts gelesen", () => { expect(abHeute(new Date("2026-12-24T22:30:00Z"))).toBe(false); expect(abHeute(new Date("2026-12-24T23:30:00Z"))).toBe(true); });
});
