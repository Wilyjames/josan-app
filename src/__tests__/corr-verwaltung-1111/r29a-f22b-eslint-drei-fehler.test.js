// ============================================================
//  F22b (11.11.2026, A.q-f22b) — `npx eslint` : trois `no-unused-vars` dans
//  verwaltung. Aucune ne cachait une faute : `LEERE_AKTE` (repository.js)
//  n'est plus lue depuis que `akteLesen` rend null hors de portée ;
//  `DARF_RECHTE_AENDERN` (banc s83) et `koerperAb` (banc n217) sont des
//  imports jamais lus. Lignes REMPLACÉES, aucune ne bouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";

const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
const DATEIEN = [
  "src/modules/verwaltung/repository.js",
  "src/modules/verwaltung/__tests__/agenten-szenario-s83-ein-recht-das-mitten-in-der-sitzung-faellt.test.js",
  "src/modules/verwaltung/__tests__/n217-ein-tag-zaehlt-einmal.test.js",
];

describe("F22b — verwaltung sans erreur ESLint", () => {
  for (const d of DATEIEN) {
    it(`${d} : zéro erreur avec la configuration du dépôt`, async () => {
      const [r] = await new ESLint({ cwd: WURZEL }).lintFiles([fileURLToPath(new URL(d, `file://${WURZEL}`))]);
      expect(r.messages.filter((m) => m.severity === 2).map((m) => `${m.line}: ${m.ruleId}`)).toEqual([]);
    }, 120000);
  }
});
