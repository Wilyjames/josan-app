// ATTRAPE DE PAIE · config vitest (PLANSPIEL-2, 19.12.2026) : la config du dépôt telle quelle + setup.mjs en dernier.
import path from "node:path";
import { fileURLToPath } from "node:url";
import base from "../../vite.config.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const b = typeof base === "function" ? await base({ mode: "test", command: "serve" }) : base;
export default { ...b, root: WURZEL, test: { ...b.test, root: WURZEL, setupFiles: [...(b.test.setupFiles || []), path.join(WURZEL, "scripts/paie-attrappe/setup.mjs")] } };
