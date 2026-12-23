// A2-TERRAIN · 23.12.2026 — « Tag fertig » auf einem Tag ohne Text : gespeichert, aber weiter offen — die Leiste sagt es.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import SchnellLeiste from "../../modules/tagesbericht/components/SchnellLeiste.jsx";
import { tagErfasst } from "../../modules/tagesbericht/logic.js";

const t = (x) => renderToStaticMarkup(h(SchnellLeiste, { stand: "gespeichert", standText: "Gespeichert", onFertig: () => {}, ...x }));
describe("« Tag fertig »", () => {
  it("ohne Text bleibt der Tag offen, und das steht da", () => {
    expect(tagErfasst({ status: "buero", von: "09:00", bis: "17:30", eintraege: [] })).toBe(false);
    expect(t({ bleibtOffen: true })).toContain("der Tag bleibt offen");
    expect(t({})).not.toContain("bleibt offen"); expect(t({ bleibtOffen: true, stand: "speichert" })).not.toContain("bleibt offen");
  });
  it("der Editor fragt dieselbe Regel wie die Wochenliste", () => {
    expect(readFileSync("src/modules/tagesbericht/components/TagEditor.jsx", "utf8")).toContain("bleibtOffen={!!naechster && naechster.fuer === datum && !!serverTag && !tagErfasst(serverTag)}");
  });
});
