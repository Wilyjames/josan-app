// A1-WOCHENPLAN · 23.12.2026 — LA LIGNE « GSM-R » DE L'APP RESTE LA SIENNE APRÈS L'ENREGISTREMENT, données inventées.
//  `auto` (de quelle Sakra vient la ligne) ne passait pas au stockage : après une relecture, l'app prenait sa propre ligne
//  pour une saisie à la main et ne la retirait plus quand la Sakra quittait le jour. Un GSM-R restait commandé pour personne.
import { describe, it, expect } from "vitest";
import { packWeek, unpackWeek, emptyBlock } from "../woche.js";
import { gsmrAutoAbgleich } from "../sakraGsmr.js";

const W = (b) => ({ tag: "21.12-27.12.26", monday: "2026-12-21T00:00:00.000Z", blocks: [b] });
const relu = (b) => unpackWeek(JSON.parse(JSON.stringify(packWeek(W(b))))).blocks[0];
const kasten = (mat, funktion = "150 Sakra") => { const b = emptyBlock(); b.titles[0] = "Musterstadt"; b.mat = mat;
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d ? { funktion: "", gemeldet: "", abgerechnet: "", auto: "" } : { funktion, gemeldet: "Anna Muster", abgerechnet: "", auto: "", maId: "ma-a" })) }]; return b; };

describe("la ligne GSM-R automatique, enregistrée puis relue", () => {
  it("part encore avec sa Sakra", () => {
    const b = kasten([]); b.mat = gsmrAutoAbgleich(b, 0); expect(b.mat).toHaveLength(1);
    const r = relu(b); r.pers[0].perDay[0] = { ...r.pers[0].perDay[0], funktion: "100 SI" };
    expect(gsmrAutoAbgleich(r, 0)).toEqual([]);
  });
  it("une ligne tapée à la main reste, et se range comme avant, à l'octet", () => {
    const b = kasten([{ tag: 0, name: "GSM-R", menge: 1 }, { tag: 0, name: "Kabel", menge: 2, einheit: "m", regel: "taeglich" }]);
    expect(packWeek(W(b)).blocks[0].m).toEqual([[0, "GSM-R", 1, undefined, undefined], [0, "Kabel", 2, undefined, undefined, "", "", "", "m", "", "taeglich"]]);
    const r = relu(b); expect(r.mat[0].auto).toBeUndefined(); r.pers[0].perDay[0].funktion = "100 SI"; expect(gsmrAutoAbgleich(r, 0)).toHaveLength(2);
  });
  it("aller-retour sans perte ni gain des autres champs", () => {
    const b = kasten([{ tag: 0, artikelId: "art-1", name: "GSM-R", menge: 1, auto: "ma-a" }]);
    const r = relu(b).mat[0]; expect(r).toMatchObject({ tag: 0, artikelId: "art-1", name: "GSM-R", menge: 1, auto: "ma-a" }); expect(r.regel).toBeUndefined(); expect(r.boxen).toBeUndefined();
    expect(packWeek(W(relu(b))).blocks[0].m).toEqual(packWeek(W(b)).blocks[0].m.map((a) => JSON.parse(JSON.stringify(a))));
  });
});
