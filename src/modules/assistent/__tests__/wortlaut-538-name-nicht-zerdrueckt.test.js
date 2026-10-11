// ============================================================
//  11.10.2026 · CLAUSE 538 — « Corrige » : dans une réponse de l'assistant,
//  une carte dont la pastille est longue (« 100 SI, 150 SA, 250 BAE, 310 SAT,
//  400 ATWS BED ») écrasait le nom à une lettre par ligne sur le téléphone.
//
//  Cause : `.ja-pille` en `flex:0 0 auto` + `white-space:nowrap` prenait
//  toute la largeur, et `.ja-name` (min-width:0) se tassait. Désormais la
//  tête de carte passe à la ligne : la pastille descend sous le nom quand les
//  deux ne tiennent pas côte à côte, et se coupe elle-même si elle dépasse.
//  Mesuré au navigateur à 330 px : nom sur une ligne, pastille dessous.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const CSS = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");
const regeln = (sel) => [...CSS.matchAll(new RegExp("(^|[}\\n])\\s*" + sel.replace(".", "\\.") + "\\{([^}]*)\\}", "g"))].map((m) => m[2]);

describe("clause 538 · le nom d'une carte n'est jamais écrasé par sa pastille", () => {
  it("la tête de carte passe à la ligne", () => {
    const k = regeln(".ja-karte-kopf");
    expect(k.length).toBeGreaterThan(0);
    expect(k.some((r) => /flex-wrap:\s*wrap/.test(r))).toBe(true);
  });

  it("aucune règle ne fige la pastille sur une ligne ni ne l'empêche de rétrécir", () => {
    const p = regeln(".ja-pille");
    expect(p.length).toBeGreaterThan(0);
    for (const r of p) {
      expect(r).not.toMatch(/white-space:\s*nowrap/);
      expect(r).not.toMatch(/flex:\s*0 0 auto/);
    }
    expect(p.some((r) => /max-width:\s*100%/.test(r))).toBe(true);
  });
});
