// 23.12.2026 — la A-Nr. saisie au plan remplit les champs vides depuis le projet ; les marques « geändert » se vident.
import { describe, it, expect } from "vitest";
import { felderAusProjekt } from "../einsatzProjekt.js";
import { planAusProjekt } from "../planFelder1223.js";
import { erledigteMarken } from "../../../lib/aenderungUebertragen.js";

const P = [{ id: "1", kunde: "Kunde Vier", pnr: "P-9104", anrs: ["A-9104"], shareId: "S-1", sap: "" },
  { id: "2", kunde: "Kunde Eins", pnr: "P-1", anrs: ["A-1", "A-2"], lose: [{ projektNr: "L-7" }] }, { id: "3", kunde: "X", anrs: ["A-2"] }];

describe("felderAusProjekt", () => {
  it("A-Nr. : die leeren Felder, nie ein gefülltes", () => {
    expect(felderAusProjekt({}, "anr", "a-9104", P).felder).toEqual({ kunde: "Kunde Vier", pnr: "P-9104", shareId: "S-1" });
    expect(felderAusProjekt({ kunde: "Hand" }, "anr", "A-9104", P).felder).toEqual({ pnr: "P-9104", shareId: "S-1" });
    expect(felderAusProjekt({ kunde: "a", pnr: "b", shareId: "c" }, "anr", "A-9104", P)).toBe(null);
  });
  it("Projekt-Nr. oder Los-Nr. ; mehrere A-Nummern werden nicht geraten", () => {
    expect(felderAusProjekt({}, "pnr", "P-9104", P).felder.anr).toBe("A-9104");
    expect(felderAusProjekt({}, "pnr", "L-7", P).felder).toEqual({ kunde: "Kunde Eins" });
  });
  it("zwei Projekte, kein Projekt, leer, archiviert : nichts", () => {
    for (const [f, v] of [["anr", "A-2"], ["anr", "A-0"], ["anr", ""], ["kunde", "Kunde Vier"]]) expect(felderAusProjekt({}, f, v, P)).toBe(null);
    expect(felderAusProjekt({}, "anr", "A-9104", [{ ...P[0], archiviert: true }])).toBe(null);
    expect(felderAusProjekt({}, "anr", "A-9104", null)).toBe(null);
  });
  it("die Tür : schreibt, sagt es ; unlesbar : nichts", async () => {
    const S = [], M = [];
    const ein = { tag: { shareId: "S-9" }, feld: "anr", wert: "A-9104", schreiben: (x) => S.push(x), melden: (x) => M.push(x) };
    await planAusProjekt({ ...ein, lesen: async () => P });
    expect(S).toEqual([{ kunde: "Kunde Vier", pnr: "P-9104" }]);
    expect(M).toEqual(["Aus dem Projekt übernommen: Kunde, Projekt-Nr."]);
    expect(await planAusProjekt({ ...ein, lesen: async () => { throw new Error("weg"); } })).toBe(null);
    expect(S).toHaveLength(1);
  });
});

describe("erledigteMarken", () => {
  it("nur die übertragenen Posten, Material über seinen Namen", () => {
    const m = new Set(["info:kunde", "info:anr", "matname:rottenwarnanlage", "matweg:kabel"]);
    const block = { mat: [{ name: "Rottenwarnanlage" }] };
    expect(erledigteMarken(m, ["info:kunde", "person:0", "material:0", "materialweg:kabel"], block).sort()).toEqual(["info:kunde", "matname:rottenwarnanlage", "matweg:kabel"]);
    expect(erledigteMarken(null, ["info:kunde"], block)).toEqual([]);
  });
});
