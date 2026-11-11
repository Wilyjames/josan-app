// ============================================================
//  F22b (A.q-f22b, 11.11) — eslint : zéro erreur dans les fichiers routés
//  à M1.c-kraft, sans désactiver aucune règle, sans changer le comportement.
//  LeitstandBelege.jsx:239 (ref lue au rendu), LeitstandAnfragen.jsx:41
//  (le crochet importé à sa source, pour que NachfassMarke perde son
//  ré-export), r34-tankbelegzuordnung-lesen-pglite.test.js:41 (variable morte).
// ============================================================
import { describe, it, expect } from "vitest";
import { ESLint } from "eslint";
import { fileURLToPath } from "node:url";

const WURZEL = fileURLToPath(new URL("../../../../", import.meta.url));
const DATEIEN = [
  "src/modules/kraftstoff/components/LeitstandBelege.jsx",
  "src/modules/kraftstoff/components/LeitstandAnfragen.jsx",
  "src/__tests__/w4/r34-tankbelegzuordnung-lesen-pglite.test.js",
];

describe("F22b · kraftstoff sans erreur eslint", () => {
  it("aucun message de sévérité 2", async () => {
    const res = await new ESLint({ cwd: WURZEL }).lintFiles(DATEIEN.map((d) => WURZEL + d));
    const fehler = res.flatMap((r) => r.messages.filter((m) => m.severity === 2).map((m) => `${r.filePath.slice(WURZEL.length)}:${m.line} ${m.ruleId}`));
    expect(fehler).toEqual([]);
  }, 60000);
  it("LeitstandAnfragen importe useNachfassRegarde depuis sa source", async () => {
    const { readFileSync } = await import("node:fs");
    const s = readFileSync(WURZEL + DATEIEN[1], "utf8");
    expect(s).not.toMatch(/useNachfassRegarde \} from "\.\.\/\.\.\/audit\/components\/NachfassMarke\.jsx"/);
    expect(s).toMatch(/import \{ useNachfassRegarde \} from "\.\.\/\.\.\/audit\/nachfassRegarde\.js"/);
  });
});
