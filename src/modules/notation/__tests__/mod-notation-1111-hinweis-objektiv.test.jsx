// ============================================================
//  MOD-NOTATION 1111 · ⑩ — L'AIDE NOMMAIT UNE COMPOSANTE QUI N'EN EST PLUS UNE.
//
//  Sous « NOTEN-ÜBERSICHT » l'écran expliquait : « Objektive Note =
//  Bestätigungs-Quote + Pünktlichkeit + LN-Termintreue + … ». Depuis la
//  décision 20 de le propriétaire (05.09.2026) la ponctualité est une proposition
//  qu'un homme tranche : elle a quitté `AUTO_QUELLEN` et ne compte plus dans
//  la note objective. L'aide disait donc à la Disposition qu'un retard
//  accepté pèse sur un chiffre qu'il ne touche pas.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../hooks.js", () => ({
  useNotation: () => ({ laedt: false, bewertungEreignisse: [], stellungnahmen: [], notenVorschlaege: [],
    regeln: null, regelnEigen: false, refresh: () => {} }),
}));
vi.mock("../../bestaetigung/index.js", () => ({
  useBestaetigung: () => ({ statusMap: {} }), alleSchichtenVon: () => [], offeneVon: () => [],
}));
const { default: StellungnahmeBereich } = await import("../components/StellungnahmeBereich.jsx");
const { objektiveNote, zuverlaessigkeitWert, AUTO_QUELLEN } = await import("../logic.js");

describe("mod-notation 1111 ⑩ · l'aide de la note objective dit ce que le calcul fait", () => {
  it("le calcul : un retard accepté pèse sur la note globale, pas sur l'objective", () => {
    const e = [{ mitarbeiterId: "m1", quelle: "puenktlichkeit", delta: -5 },
      { mitarbeiterId: "m1", quelle: "ln_verspaetung", delta: -3 }];
    expect(zuverlaessigkeitWert(e)).toBe(92);
    expect(objektiveNote(e)).toBe(97);
    expect(AUTO_QUELLEN).not.toContain("puenktlichkeit");
  });
  it("l'aide ne compte plus la ponctualité parmi les composantes objectives", () => {
    const html = renderToStaticMarkup(<StellungnahmeBereich akteur="einsatzleiter" mitarbeiter={[]} />);
    const satz = (html.match(/Objektive Note =[^<]*/) || [""])[0];
    expect(satz).toContain("Bestätigungs-Quote");
    expect(satz).toContain("LN-Termintreue");
    expect(satz).not.toContain("Pünktlichkeit");
  });
});
