// C2-BLOCKADEN (23.12.2026) — lance À PART les bancs PGlite de ce dossier seulement (la suite par défaut les exclut tous). Accord de COORD2, 23.12.2026.
//   npx vitest run --config src/__tests__/c2-blockaden-1223/epreuve.config.js
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
export default defineConfig({ root: fileURLToPath(new URL("../../..", import.meta.url)),
  test: { reporters: ["default"], include: ["src/__tests__/c2-blockaden-1223/*-pglite.test.js"], testTimeout: 60_000, hookTimeout: 1_800_000 } });
