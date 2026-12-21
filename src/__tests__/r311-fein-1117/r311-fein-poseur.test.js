// 17.11.2026 — le poseur de data-r311-fein : seulement sous ui:responsive_gesamt_fein = "an", et seulement avec R3.1.1.
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import * as S from "../../styles/responsiveGesamtSchalter.js";

const racineNeu = () => { const attrs = {}; return { attrs, hasAttribute: (n) => n in attrs, setAttribute: (n, v) => { attrs[n] = v; } }; };
afterEach(() => F._readFromFuerBank({}));

describe("ui:responsive_gesamt_fein — le poseur", () => {
  it("nom et attribut", () => { expect(S.FEIN_SCHALTER).toBe("ui:responsive_gesamt_fein"); expect(S.FEIN_ATTR).toBe("data-r311-fein"); });
  it("AUS : rien de neuf (R3.1.1 seule, comme avant)", () => {
    F._readFromFuerBank({ "ui:responsive_gesamt": "an" }); const r = racineNeu();
    expect(S.responsiveGesamtEinsetzen({ documentElement: r })).toBe(true);
    expect(r.attrs).toEqual({ "data-r311": "" });
  });
  it("fein sans R3.1.1 : rien n'est posé (la feuille fein ne vit que sous data-r311)", () => {
    F._readFromFuerBank({ "ui:responsive_gesamt_fein": "an" }); const r = racineNeu();
    expect(S.responsiveGesamtEinsetzen({ documentElement: r })).toBe(false);
    expect(r.attrs).toEqual({});
  });
  it("les deux : les deux attributs, au même regard", () => {
    F._readFromFuerBank({ "ui:responsive_gesamt": "an", "ui:responsive_gesamt_fein": "an" }); const r = racineNeu();
    expect(S.responsiveGesamtEinsetzen({ documentElement: r })).toBe(true);
    expect(r.attrs).toEqual({ "data-r311": "", "data-r311-fein": "" });
  });
  it("toute autre valeur que « an » = AUS", () => {
    for (const v of ["aus", "true", "1", ""]) {
      F._readFromFuerBank({ "ui:responsive_gesamt": "an", "ui:responsive_gesamt_fein": v }); const r = racineNeu();
      S.responsiveGesamtEinsetzen({ documentElement: r });
      expect(r.attrs, v).toEqual({ "data-r311": "" });
    }
  });
});
