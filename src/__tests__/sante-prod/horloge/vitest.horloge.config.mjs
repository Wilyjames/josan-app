//  Config de PREUVE (A.q-waechter, 11.11.2026) : la config de la maison + l'horloge déplacée en PREMIER setup.
//  Voir setup-horloge.mjs. Ne sert qu'aux rejeux datés ; la suite normale lit vite.config.js seul.
import { fileURLToPath } from "node:url";
import base from "../../../../vite.config.js";

const racine = fileURLToPath(new URL("../../../../", import.meta.url));
const b = typeof base === "function" ? await base({ mode: "test", command: "serve" }) : base;
export default {
  ...b,
  root: racine,
  test: { ...b.test,
    //  BANC_ROUGES=1 : ramasse aussi les bancs .rouge.mjs de sante-prod (rouges voulus, hors suite).
    ...(process.env.BANC_ROUGES ? { include: ["**/*.{test,spec}.?(c|m)[jt]s?(x)", "src/__tests__/sante-prod/**/*.rouge.mjs"] } : {}),
    setupFiles: ["./src/__tests__/sante-prod/horloge/setup-horloge.mjs", ...(b.test.setupFiles || [])] },
};
