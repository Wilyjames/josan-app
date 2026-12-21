// F4 (lot E) — les fiches d'App.jsx (Baustelle = Kasten ouvert, Schicht = Schicht-Details, Mitarbeiter =
// ligne des Stammdaten) n'avaient pas l'indicateur « <Vorname> bearbeitet gerade ». Attendu : il y est ;
// celui qui peut écrire se signale (`ich`), celui qui lit voit seulement.
import { describe, it, expect } from "vitest";
import { APP, jsxElement, jsxElementAb, jsxAusfuehren } from "./_app.js";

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
    // Attendu mis à jour (V2-RECETTE 19.12, COORD) : depuis ec622489af (REPRISE 18.12, lot stammdaten-ma-anlage-1218, StammdatenSchirm.jsx),
    // la cellule Name est un ternaire `maAnlage ? <td>…MaNameFeld…</td> : <td>…StammTextFeld…</td>` et CHAQUE branche porte le même
    // <BearbeitetGerade art="mitarbeiter" …/>. Attendu : exactement 2 éléments, IDENTIQUES, sur la ligne du ternaire maAnlage ; un 3e,
    // ou deux textes qui divergent, rougit le banc. Le code commun est exécuté (même comportement dans les deux branches).
    const treffer = [];
    for (let i = 0; i < APP.length; i += 1) for (let s = APP[i].indexOf(`<${BG} `); s >= 0; s = APP[i].indexOf(`<${BG} `, s + 1)) {
      const t = jsxElementAb(i, s);
      if (t.includes('art="mitarbeiter"')) treffer.push({ t, zeile: APP[i] });
    }
    expect(treffer).toHaveLength(2);
    expect(treffer[0].t).toBe(treffer[1].t);
    for (const { zeile } of treffer) expect(zeile).toMatch(/\{maAnlage\?<td\b[\s\S]*:<td\b/);
    const jsx = treffer[0].t;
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
