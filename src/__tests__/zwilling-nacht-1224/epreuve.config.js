// ZWILLING-SMART-3 (26.12.2026) — lance À PART les bancs PGlite de ce dossier seulement (la suite par défaut les exclut tous). Accord de COORD, 26.12.2026 : base en mémoire, un fichier à la fois.
//   npx vitest run --config src/__tests__/zwilling-nacht-1224/epreuve.config.js
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
export default defineConfig({ root: fileURLToPath(new URL("../../..", import.meta.url)),
  test: { reporters: ["default"], include: ["src/__tests__/zwilling-nacht-1224/*-pglite.test.js"], fileParallelism: false, maxWorkers: 1, testTimeout: 60_000, hookTimeout: 1_800_000 } });
