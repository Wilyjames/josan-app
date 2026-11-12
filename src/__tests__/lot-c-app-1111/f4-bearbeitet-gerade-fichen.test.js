// F4 (lot E) — les fiches d'App.jsx (Baustelle = Kasten ouvert, Schicht = Schicht-Details, Mitarbeiter =
// ligne des Stammdaten) n'avaient pas l'indicateur « <Vorname> bearbeitet gerade ». Attendu : il y est ;
// celui qui peut écrire se signale (`ich`), celui qui lit voit seulement.
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";

const BG = "BearbeitetGerade";

describe("LOT C · F4 — « bearbeitet gerade » sur les fiches d'App.jsx", () => {
  it("Baustelle (Kasten ouvert) : la fiche est la semaine + le Kasten ; `ich` seulement avec le droit d'écrire", async () => {
    const jsx = jsxElement(BG, 'art="baustelle"');
    const schreibt = await jsxAusfuehren(jsx, { BearbeitetGerade: BG, week: { tag: "KW-A" }, bi: 3, nurLesen: false });
    const liest = await jsxAusfuehren(jsx, { BearbeitetGerade: BG, week: { tag: "KW-A" }, bi: 3, nurLesen: true });
    expect(schreibt.props).toMatchObject({ art: "baustelle", id: "KW-A|3", ich: true });
    expect(liest.props).toMatchObject({ art: "baustelle", id: "KW-A|3", ich: false });
  });
  it("Schicht (Schicht-Details) : la fiche est la sid de la cellule, sinon semaine|Kasten|jour", async () => {
    const jsx = jsxElement(BG, 'art="schicht"');
    const mitSid = await jsxAusfuehren(jsx, { BearbeitetGerade: BG, D: { sid: "s1-abc" }, week: { tag: "KW-A" }, zDetail: { bi: 1, d: 4 }, nurLesen: false });
    const ohne = await jsxAusfuehren(jsx, { BearbeitetGerade: BG, D: {}, week: { tag: "KW-A" }, zDetail: { bi: 1, d: 4 }, nurLesen: true });
    expect(mitSid.props).toMatchObject({ art: "schicht", id: "s1-abc", ich: true });
    expect(ohne.props).toMatchObject({ art: "schicht", id: "KW-A|1|4", ich: false });
  });
  it("Mitarbeiter (ligne des Stammdaten) : `ich` quand MA ligne a le focus et que j'ai le droit ; la ligne pose le focus", async () => {
    const jsx = jsxElement(BG, 'art="mitarbeiter"');
    const m = { id: "m7", name: "Testperson Sieben" };
    const el = (maFokus, maDarf) => jsxAusfuehren(jsx, { BearbeitetGerade: BG, m, maFokus, maDarf });
    expect((await el("m7", true)).props).toMatchObject({ art: "mitarbeiter", id: "m7", ich: true });
    expect((await el("m8", true)).props.ich).toBe(false);
    expect((await el("m7", false)).props.ich).toBe(false);
    const gesetzt = [];
    const tr = await jsxAusfuehren(jsxElement("tr", 'data-ma-id={m.id||""}', { nurKopf: true }), { m, i: 0, setMaFokus: (x) => gesetzt.push(x) });
    tr.props.onFocus();
    expect(gesetzt).toEqual(["m7"]);
  });
});
