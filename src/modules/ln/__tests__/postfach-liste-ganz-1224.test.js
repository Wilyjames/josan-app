// 24.12.2026 — au bureau les listes du LN-Postfach sont entières ; au téléphone la boîte de listenBox1224.js reste. Mesuré dans l'app montée (Teamleiter, LN › Archiv).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const css = readFileSync("src/modules/ln/lnPostfachDesign1212.css", "utf8");
describe("LN-Postfach, longue liste", () => {
  it("entière au bureau seulement", () => {
    const r = /@media screen and \(min-width: 621px\) \{\s*(\.shell \.content \.lnp\.ln-p1212 \.lnp-liste\.lnp-liste \{ max-height: none; overflow-y: visible; \})/.exec(css);
    expect(r).toBeTruthy(); expect(css.split(r[1]).length).toBe(2);
  });
});
