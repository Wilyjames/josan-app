// l-revue-c 11.11 — F22b (A.q-f22b) : erreurs ESLint de la part C. Modèle : audit2-restes-r6-stueck-ohne-toten-anfangswert.
// ① ohneSitzungWache.js:40 — `Buffer` n'existe pas dans le navigateur (no-undef) : la branche Node lit `globalThis.Buffer`,
//    après le même test `typeof atob === "function"` ; le décodage ne change pas.
// ② w3-fichen-lesen-nur-mit-recht.test.js:66-67 — deux déclarations mortes (no-unused-vars), lignes remplacées.
import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";

const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
const fehler = async (rel) => { const [r] = await new ESLint({ cwd: WURZEL }).lintFiles([fileURLToPath(new URL("../../../" + rel, import.meta.url))]);
  return r.messages.filter((m) => m.severity === 2).map((m) => `${m.line}: ${m.ruleId}`); };

describe("F22b · part C sans erreur ESLint", () => {
  it("① src/lib/ohneSitzungWache.js", async () => expect(await fehler("src/lib/ohneSitzungWache.js")).toEqual([]), 120000);
  it("② src/lib/__tests__/w3-fichen-lesen-nur-mit-recht.test.js", async () => expect(await fehler("src/lib/__tests__/w3-fichen-lesen-nur-mit-recht.test.js")).toEqual([]), 120000);
});
