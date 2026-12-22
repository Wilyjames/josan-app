#!/usr/bin/env node
// ============================================================
//  C2-PLAN-QUELLEN (22.12.2026) — LA VILLE DU PLANSPIEL EST-ELLE EN RETARD SUR L'APP ? Règle du Chef (09:25Z) : signaux, Abläufe,
//  modules, profils, fonctions et chaînes viennent du code du jour. Aucune base, aucun réseau.
//    node scripts/c2-plan-heute/stand.mjs            → les nombres du jour
//    node scripts/c2-plan-heute/stand.mjs --pruefen  → code 1 si la ville est en retard, avec ce qui manque
// ============================================================
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { createServer } from "vite";
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const server = await createServer({ root: W, configFile: false, appType: "custom", logLevel: "error", server: { middlewareMode: true, watch: null, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, define: { "import.meta.env.VITE_SUPABASE_URL": '""', "import.meta.env.VITE_SUPABASE_ANON_KEY": '""' } });
let code = 0;
try {
  const M = await server.ssrLoadModule("/src/modules/planspiel1215/host/plan1222/heute/pruefen.js");
  console.log("aujourd'hui :", JSON.stringify(M.zahlenJetzt()));
  if (process.argv.includes("--pruefen")) { const l = M.stadtPruefen(JSON.parse(fs.readFileSync(path.join(W, "docs/planspiel-1215/daten.json"), "utf8"))); if (l.length) { l.forEach((x) => console.error("EN RETARD ·", x)); code = 1; } else console.log("la ville est à jour"); }
} finally { await server.close(); }
process.exit(code);
