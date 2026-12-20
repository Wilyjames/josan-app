// ============================================================
//  C8 LOT 6 (REPRISE, 17.12.2026) — garde permanente : AUCUN identifiant libre (ESLint no-undef) dans le code client.
//  Le 16.12, la fusion 14128992a7 (signale-1216 → pose-1216-e) a perdu dans MeinZwilling.jsx l'import de
//  `signaleAn, meinZwillingSignale` (signale1216/anbindung.js) en gardant l'appel : ReferenceError à chaque lecture de
//  « Mein digitaler Zwilling » (« konnte nicht gelesen werden »), clés AUS comprises — le build ne le voit pas.
//  Règle seule (no-undef), configuration propre au banc (aucune autre règle, commentaires eslint ignorés).
//  La paie n'est NI lue NI analysée : lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js exclus.
// ============================================================
import { describe, it, expect } from "vitest";
import { ESLint } from "eslint";
import globals from "globals";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
const PAIE = ["**/lohn*", "**/lohn*/**", "src/modules/lohn/**", "**/AbwesenheitenView.jsx", "**/woche.js", "**/vertretungQuelle.js"];
const eslint = () => new ESLint({
  cwd: WURZEL, overrideConfigFile: true, warnIgnored: false,
  overrideConfig: [
    { ignores: [...PAIE, "**/__tests__/**", "**/*.test.*"] },
    { files: ["**/*.{js,jsx}"], linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: "off" },
      languageOptions: { ecmaVersion: "latest", sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } }, globals: { ...globals.browser, ...globals.node } },
      rules: { "no-undef": "error" } },
  ],
});
const fehler = (res) => res.flatMap((r) => r.messages.filter((m) => m.severity === 2).map((m) => `${r.filePath.slice(WURZEL.length)}:${m.line} ${m.message}`));

describe("aucun identifiant libre dans src (paie exclue)", () => {
  it("MeinZwilling.jsx importe signaleAn et meinZwillingSignale (la ligne perdue le 16.12)", () => {
    const s = fs.readFileSync(WURZEL + "src/modules/tagesbericht/components/MeinZwilling.jsx", "utf8");
    expect(s).toMatch(/import \{ signaleAn, meinZwillingSignale \} from "\.\.\/\.\.\/signale1216\/anbindung\.js";/);
  });
  it("le témoin : la garde voit un import perdu", async () => {
    const res = await eslint().lintText("export const f = () => signaleAn();\n", { filePath: WURZEL + "src/zz-zeuge.js" });
    expect(fehler(res)).toEqual(["src/zz-zeuge.js:1 'signaleAn' is not defined."]);
  });
  it("la garde n'analyse pas la paie", async () => {
    expect(await eslint().isPathIgnored(WURZEL + "src/lib/lohnsaetze.js")).toBe(true);
    expect(await eslint().isPathIgnored(WURZEL + "src/modules/lohn/x.js")).toBe(true);
  });
  it("src : zéro no-undef", async () => {
    const res = await eslint().lintFiles(["src"]);
    expect(res.length).toBeGreaterThan(1000);
    expect(fehler(res)).toEqual([]);
  }, 600000);
});
