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
/** Les fichiers de l'app avec un champ de fichier (sans bancs, sans commentaire, sans fichier généré). */
const dateiFelder = () => { const aus = []; const geh = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== "__tests__") geh(p); } else if (/\.jsx?$/.test(e.name) && !/\.(gen|test)\./.test(e.name) && /<input\b(?:[^>]|=>)*?type="file"|\.type\s*=\s*"file"/.test(fs.readFileSync(p, "utf8").replace(/^\s*\/\/.*$/gm, ""))) aus.push(path.relative(W, p).split(path.sep).join("/")); } }; geh(path.join(W, "src")); return aus; };
let code = 0;
try {
  const M = await server.ssrLoadModule("/src/modules/planspiel1215/host/plan1222/heute/pruefen.js");
  console.log("aujourd'hui :", JSON.stringify(M.zahlenJetzt()));
  if (process.argv.includes("--pruefen")) { const l = M.stadtPruefen(JSON.parse(fs.readFileSync(path.join(W, "docs/planspiel-1215/daten.json"), "utf8"))).concat(M.belegePruefen(dateiFelder())); if (l.length) { l.forEach((x) => console.error("EN RETARD ·", x)); code = 1; } else console.log("la ville est à jour"); }
} finally { await server.close(); }
process.exit(code);
