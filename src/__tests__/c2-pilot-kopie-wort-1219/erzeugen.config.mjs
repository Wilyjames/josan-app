// Config du générateur pilot-kopie-wort-ref-erzeugen.gen.jsx : la config des bancs, avec ce seul fichier (aucun banc joué).
import { mergeConfig } from "vitest/config";
import basis from "../../../vite.config.js";
const b = typeof basis === "function" ? await basis({ mode: "test", command: "serve" }) : basis;
delete b.test.projects;
export default mergeConfig(b, { test: { include: ["src/__tests__/c2-pilot-kopie-wort-1219/pilot-kopie-wort-ref-erzeugen.gen.jsx"], maxWorkers: 1 } });
