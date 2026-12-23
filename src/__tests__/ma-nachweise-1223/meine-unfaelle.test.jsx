// MA-2 · 23.12.2026 — der Mitarbeiter findet seine eigenen Unfallmeldungen wieder. Welt erfunden.
import { describe, it, expect } from "vitest"; import { createElement } from "react"; import { renderToStaticMarkup } from "react-dom/server"; import fs from "node:fs";
import MeineUnfaelle from "../../modules/arbeitsunfall/components/MeineUnfaelle.jsx";
const U = (x = {}) => ({ id: "u1", unfall_am: "2026-12-21T09:30:00Z", baustelle: "Musterstadt Gbf", hergang: "gestolpert", koerperteil: "linke Hand", bearbeitet_am: null, ...x });
describe("Deine gemeldeten Unfälle", () => {
  it("wann, wo, Stand — nichts Medizinisches", () => {
    const h = renderToStaticMarkup(createElement(MeineUnfaelle, { start: [U(), U({ id: "u2", bearbeitet_am: "2026-12-22T08:00:00Z" })] }));
    expect(h).toContain("Deine gemeldeten Unfälle"); expect(h).toContain("Musterstadt Gbf"); expect(h).toContain("wird bearbeitet"); expect(h).toContain("<b>bearbeitet</b>"); expect(h).not.toMatch(/gestolpert|linke Hand/); });
  it("ohne Meldung : nichts ; im Blatt eingebaut", () => { expect(renderToStaticMarkup(createElement(MeineUnfaelle, { start: [] }))).toBe("");
    expect(fs.readFileSync("src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx", "utf8")).toContain("<MeineUnfaelle />"); });
});
