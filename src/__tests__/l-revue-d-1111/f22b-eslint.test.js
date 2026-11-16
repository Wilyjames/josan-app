// F22b (A.q-f22b, 11.11.2026) — la part D : `let konto = null;` suivi d'un try qui la réaffecte toujours
// (no-useless-assignment) dans ui-schrift.js:189 et verlaufTabelle.js:48. Comportement inchangé : `let konto;`.
import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";

const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
const DATEIEN = ["src/lib/ui-schrift.js", "src/lib/verlaufTabelle.js"].map((d) => WURZEL + d);

describe("F22b · part D sans erreur ESLint", () => {
  it("ui-schrift.js et verlaufTabelle.js : zéro message de sévérité 2", async () => {
    const r = await new ESLint({ cwd: WURZEL }).lintFiles(DATEIEN);
    expect(r.flatMap((x) => x.messages.filter((m) => m.severity === 2).map((m) => `${x.filePath.slice(WURZEL.length)}:${m.line}: ${m.ruleId}`))).toEqual([]);
  }, 120000);
});
