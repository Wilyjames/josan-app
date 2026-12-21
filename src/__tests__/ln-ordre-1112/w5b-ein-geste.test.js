// ============================================================
//  LN-ORDRE · W5 (b) — « Zur Unterschrift senden » en un geste (12.11, VERDICT M2 …43ef).
//  Sous ln:ordre_unterschrift : libérer (freigeben) PUIS envoyer (versenden), une cloche.
//  Sous AUS : versenden seul, appel identique. src/lib/dokument non touché.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { zurUnterschriftSenden, lnOrdreUnterschriftSetzen } from "../../modules/ln/lnOrdre.js";

afterEach(() => lnOrdreUnterschriftSetzen(null));
const ablage = (antworten = {}) => {
  const rufe = [];
  return {
    rufe,
    freigeben: async (id, o) => { rufe.push(["freigeben", id, o]); return antworten.freigeben || { freigabe: { version: 1 } }; },
    versenden: async (id, g, o) => { rufe.push(["versenden", id, g, o]); return antworten.versenden || { dokument: { id, zustand: "gesendet" } }; },
  };
};
const ARG = { id: "dok-1", gabarit: { id: "G" }, empfaenger: [{ name: "MA-1" }], von: "LN-Manager" };

describe("W5 (b) · un geste", () => {
  it("AUS : versenden seul, mêmes arguments qu'hier", async () => {
    lnOrdreUnterschriftSetzen(false);
    const a = ablage();
    const r = await zurUnterschriftSenden({ ablage: a, ...ARG });
    expect(a.rufe).toEqual([["versenden", "dok-1", { id: "G" }, { empfaenger: [{ name: "MA-1" }], von: "LN-Manager" }]]);
    expect(r.dokument.zustand).toBe("gesendet");
  });
  it("AN : freigeben PUIS versenden, et la libération est rendue", async () => {
    lnOrdreUnterschriftSetzen(true);
    const a = ablage();
    const r = await zurUnterschriftSenden({ ablage: a, ...ARG });
    expect(a.rufe.map((x) => x[0])).toEqual(["freigeben", "versenden"]);
    expect(a.rufe[0][2]).toEqual({ von: "LN-Manager", gabarit: { id: "G" }, empfaenger: [{ name: "MA-1" }] });
    expect(r).toMatchObject({ dokument: { zustand: "gesendet" }, freigabe: { version: 1 } });
  });
  it("AN : un refus de la libération arrête tout — rien n'est envoyé", async () => {
    lnOrdreUnterschriftSetzen(true);
    const a = ablage({ freigeben: { refus: { code: "pflichtfelder_offen" } } });
    const r = await zurUnterschriftSenden({ ablage: a, ...ARG });
    expect(a.rufe.map((x) => x[0])).toEqual(["freigeben"]);
    expect(r.refus.code).toBe("pflichtfelder_offen");
  });
  it("AN : une Fassung déjà libérée (« unveraendert ») part quand même", async () => {
    lnOrdreUnterschriftSetzen(true);
    const a = ablage({ freigeben: { unveraendert: true, freigabe: { version: 1 } } });
    await zurUnterschriftSenden({ ablage: a, ...ARG });
    expect(a.rufe.map((x) => x[0])).toEqual(["freigeben", "versenden"]);
  });
  it("les écrans : LnwTab passe par le geste ; le bouton de la Vorbereitung dit le verbe unique sous AN", () => {
    const tab = readFileSync("src/modules/ln/components/LnwTab.jsx", "utf8");
    expect(tab).toMatch(/zurUnterschriftSenden\(\{ ablage: dokumentAblage, id, gabarit: gab, empfaenger: leute, von: von \|\| akteur \}\)/);
    expect(tab).not.toMatch(/dokumentAblage\.versenden\(id, gab/);
    const vb = readFileSync("src/modules/ln/components/LnwVorbereitung.jsx", "utf8");
    expect(vb).toContain('lnOrdreUnterschriftAn() ? `✉ ${tt(ZUR_UNTERSCHRIFT_SENDEN)}` : tt("An den Sakra senden")');
  });
  it("src/lib/dokument n'est pas touché par W5 (b)", () => {
    const lib = readFileSync("src/lib/dokument/ablage.js", "utf8");
    expect(lib).not.toContain("zurUnterschriftSenden");
  });
});
