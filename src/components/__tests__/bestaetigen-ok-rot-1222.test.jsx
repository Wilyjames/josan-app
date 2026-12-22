// La tuile rouge de l'app MA (lot c2-vitesse) : la nouvelle règle CSS désigne EXACTEMENT les boîtes que l'ancienne cherchait (un bouton OK avec un fond en ligne), sans :has().
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
import fs from "node:fs";
import path from "node:path";
import Bestaetigen from "../Bestaetigen.jsx";

describe("la tuile rouge = le bouton OK porte un fond en ligne", () => {
  for (const gefahr of [true, false, undefined]) for (const geheimnis of [undefined, "abc-123"]) it(`gefahr ${gefahr}, geheimnis ${geheimnis}`, () => {
    const html = renderToStaticMarkup(h(Bestaetigen, { titel: "Löschen?", text: "Muster", ...(gefahr === undefined ? {} : { gefahr }), geheimnis, onOk: () => {}, onAbbrechen: () => {} }));
    const alt = /style="[^"]*background/.test(/<button[^>]*class="btn-prim"[^>]*>/.exec(html)[0]);
    const kopf = /<div class="modal-h">(<span class="antrag-ic"[^>]*>)[^<]*<\/span><b>[^<]*<\/b>(<button class="m-x")?/.exec(html);   // la croix = trois enfants dans l'en-tête
    expect(/style="[^"]*--st-gefahr/.test(kopf[1]) && !!kopf[2]).toBe(alt); expect(alt).toBe(gefahr !== false && !geheimnis);   // gefahr vaut true par défaut
  });
  it("les deux règles sont là, et plus aucune ne cherche un style en ligne dans :has()", () => {
    const q = fs.readFileSync(path.resolve(__dirname, "../../modules/ma-design/ma-shell.css"), "utf8");
    expect(q).not.toMatch(/:has\([^{]*\[style/); expect(q.split('.frage-box .antrag-ic[style*="--st-gefahr"]:nth-last-child(3)')).toHaveLength(3);
  });
});
