// T4 : le matériel dans le même « Ja » — seulement si le chantier a déjà tourné ; même écriture, même « Rückgängig ». Monde inventé.
import { describe, it, expect } from "vitest";
import { materialGebrauchtAus } from "../gebraucht.js";
import { kastenAus, zielPlanTueren } from "../uebernehmenTuer.js";
import { ZP_TUER, wocheBild, kastenBild } from "../uebernehmen.js";

const zelle = (ab) => ({ funktion: "100 SI", gemeldet: "x", abgerechnet: ab ? "x" : "", maId: "m" });
const alt = (mat) => ({ tag: "07.12-13.12.26", monday: "2026-12-07", blocks: [{ titles: ["Baustelle 07", "Baustelle 07", "", "", "", "", ""], days: Array(7).fill({ uhrzeit: "22:00-06:00" }), pers: [{ perDay: [zelle(true), zelle(true), {}, {}, {}, {}, {}] }], mat }] });
const MAT = [{ tag: 0, artikelId: "a1", name: "Leitbake", menge: "10", einheit: "Stk", status: "ausgegeben", empfaenger: "Testperson 001", empfaengerId: "m1" }, { tag: 1, artikelId: "a1", name: "Leitbake", menge: "10", einheit: "Stk" }, { tag: 1, name: "Handfunkgerät", menge: "2" }, { tag: 3, name: "Absperrband", menge: "1" }];

describe("materialGebrauchtAus", () => {
  it("ce que le chantier a porté la dernière fois : par article, sans destinataire ; un jour qui n'a pas tourné ne compte pas", () => {
    expect(materialGebrauchtAus([alt(MAT)], "Baustelle 07", "2026-12-24")).toEqual({ montag: "2026-12-07", kw: 50, artikel: [{ artikelId: "", name: "Handfunkgerät", einheit: "", menge: "2" }, { artikelId: "a1", name: "Leitbake", einheit: "Stk", menge: "10" }] });
  });
  it("jamais tourné, ou tourné sans matériel : null", () => {
    expect(materialGebrauchtAus([alt(MAT)], "Baustelle X", "2026-12-24")).toBe(null);
    expect(materialGebrauchtAus([alt([])], "Baustelle 07", "2026-12-24")).toBe(null);
  });
});

describe("dans le Kasten, par la même porte", () => {
  const material = [{ artikelId: "a1", name: "Leitbake", einheit: "Stk", menge: "10" }, { artikelId: "", name: "Handfunkgerät", einheit: "", menge: "2" }];
  it("kastenAus : une ligne par article et par jour, jamais « ausgegeben », jamais une personne", () => {
    const b = kastenAus({ baustelle: "Baustelle 07", uhrzeit: "22:00-06:00", tage: [0, 2], zeilen: [], material });
    expect(b.mat).toEqual([{ tag: 0, name: "Leitbake", menge: "10", status: "", standort: "", artikelId: "a1", einheit: "Stk" }, { tag: 2, name: "Leitbake", menge: "10", status: "", standort: "", artikelId: "a1", einheit: "Stk" }, { tag: 0, name: "Handfunkgerät", menge: "2", status: "", standort: "" }, { tag: 2, name: "Handfunkgerät", menge: "2", status: "", standort: "" }]);
    expect(kastenAus({ baustelle: "B", uhrzeit: "07:00-15:00", tage: [0], zeilen: [] }).mat).toEqual([]);
  });
  it("un Ja pose le matériel avec le Kasten ; un Rückgängig enlève tout ; modifié entre-temps : le Rückgängig refuse", async () => {
    const lager = { tag: "11.01-17.01.27", monday: "2027-01-11", blocks: [] }, spur = [];
    const repo = async () => ({ readWeek: async () => JSON.parse(JSON.stringify(lager)), writeWeekZusammengefuehrt: async (t, _, { ausServer }) => { const x = ausServer(JSON.parse(JSON.stringify(lager))); if (!x) return { gespeichert: false }; Object.assign(lager, x); return { gespeichert: true, woche: JSON.parse(JSON.stringify(x)) }; } });
    const T = zielPlanTueren({ repo, verlauf: async (e) => { spur.push(e); }, monatZu: async () => null, nachlesen: () => {} });
    const args = { weekTag: lager.tag, baustelle: "Baustelle 07", uhrzeit: "22:00-06:00", tage: [0, 1], zeilen: [{ funktion: "100 SI", perDay: { 0: { name: "Testperson 001", maId: "m1" }, 1: { name: "Testperson 001", maId: "m1" } } }], material, gesehen: wocheBild(lager), plan: "B" };
    const r = await T[ZP_TUER.NEHMEN](args);
    expect(r.ok).toBe(true); expect(lager.blocks[0].mat).toHaveLength(4); expect(spur[0].details.material).toBe(2); expect(r.inhalt).toBe(kastenBild(lager.blocks[0]));
    // quelqu'un change une quantité : le retour ne l'efface pas en silence
    lager.blocks[0].mat[0].menge = "12";
    const nein = await T[ZP_TUER.ZURUECK]({ ...args, ergebnis: r }); expect(nein.ok).toBe(false); expect(lager.blocks).toHaveLength(1);
    lager.blocks[0].mat[0].menge = "10";
    const ja = await T[ZP_TUER.ZURUECK]({ ...args, ergebnis: r }); expect(ja.ok).toBe(true); expect(lager.blocks).toEqual([]);
  });
});
