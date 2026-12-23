// MA-2 · 23.12.2026 — eine unterschriebene PSA verschwand aus « Meine Unterschriften », ohne ein Wort. Welt erfunden.
import { describe, it, expect } from "vitest"; import { createElement } from "react"; import { renderToStaticMarkup } from "react-dom/server";
import PsaAusgabeUnterschreiben from "../../modules/ma/PsaAusgabeUnterschreiben.jsx"; import { meineErledigtenAusgaben } from "../../modules/verwaltung/psaAusgabe.js";
const Z = (x = {}) => ({ id: "a", mitarbeiter_id: "m-1", artikel_name: "Schutzhelm", menge: 1, ausgegeben_am: "2026-12-21T08:00:00Z", unterschrieben_am: null, ...x });
const SIGN = Z({ id: "b", unterschrieben_am: "2026-12-23T08:00:00Z" });
describe("unterschriebene PSA bleibt sichtbar", () => {
  it("mit Datum und « unterschrieben », nur die eigenen, keine stornierten", () => {
    const html = renderToStaticMarkup(createElement(PsaAusgabeUnterschreiben, { person: { maId: "m-1" }, an: true, start: [SIGN], mitErledigten: true }));
    expect(html).toContain("23.12.2026"); expect(html).toContain("unterschrieben"); expect(html).not.toContain("Erhalt bestätigen");
    expect(meineErledigtenAusgaben([SIGN, Z(), { ...SIGN, id: "c", mitarbeiter_id: "m-2" }, { ...SIGN, id: "d", storniert_am: "x" }], "ma:m-1").map((z) => z.id)).toEqual(["b"]);
  });
});
