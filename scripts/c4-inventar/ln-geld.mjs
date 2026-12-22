#!/usr/bin/env node
// K2 · AU-5.9 / AU-5.10 : écrit la part de K2 de l'inventaire commun, depuis le code du jour. Aucune base, aucun réseau.
//   node scripts/c4-inventar/ln-geld.mjs            → docs/plan-1217/compte4/inventar/k2-ln-geld.{json,md}
//   node scripts/c4-inventar/ln-geld.mjs --pruefen  → code 1 si les fichiers ne sont plus à jour
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { createServer } from "vite";
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), Z = path.join(W, "docs/plan-1217/compte4/inventar");
const server = await createServer({ root: W, configFile: false, appType: "custom", logLevel: "error", server: { middlewareMode: true, watch: null, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
let code = 0;
try {
  const lade = (p) => server.ssrLoadModule("/src/" + p), P = "modules/planspiel1215/host/plan1222/";
  const [I, K, M, R] = await Promise.all([lade(P + "ville-module-ln-geld/inventar.js"), lade("modules/zwillingRegler/etape5/modulKarte.js"), lade(P + "profile/module.js"), lade("lib/roles.js")]);
  const E = JSON.parse(fs.readFileSync(path.join(W, "src/modules/planspiel1215/lesen/innen/zuordnung.gen.json"), "utf8")).elemente;
  const alle = I.inventar((id) => !!E[id] && !E[id].keinInneres), schirme = Object.entries(K.MODUL_KARTE).filter(([, m]) => ["Abläufe & Koordination", "LN & Projekte", "Geld"].includes(m.bereich)).map(([v]) => v);
  const ordner = M.MODULE.filter((x) => ["ablaeufe", "leistung", "geld"].includes(x.domaene)).map((x) => x.id);
  const profile = (v) => Object.keys(R.DROLE_LABEL).filter((p) => v.some((x) => (R.ansichtenVon(p) || []).includes(x)));
  const md = `# Inventar K2: Abläufe, LN, Projekte, Geld\n\nGénéré par \`node scripts/c4-inventar/ln-geld.mjs\` ; ne pas modifier à la main.\n${alle.length} rues ; ${schirme.length} des ${Object.keys(K.MODUL_KARTE).length} écrans ; ${ordner.length} des ${M.MODULE.length} dossiers. 72 et 73 ne comptent pas la même chose : 72 = les écrans de l'app (modulKarte.js), 73 = les dossiers de src/modules/ (profile/module.js).\n\n${I.inventarText(alle, { profile, schirme, ordner })}\n`;
  const js = JSON.stringify(alle.map((x) => ({ ...x, profile: Array.isArray(x.sichtbar) ? profile(x.sichtbar) : null })), null, 1) + "\n";
  fs.mkdirSync(Z, { recursive: true });
  for (const [n, t] of [["k2-ln-geld.md", md], ["k2-ln-geld.json", js]]) { const d = path.join(Z, n), alt = fs.existsSync(d) ? fs.readFileSync(d, "utf8") : null; if (process.argv.includes("--pruefen")) { if (alt !== t) { console.log("pas à jour :", n); code = 1; } } else fs.writeFileSync(d, t); }
  console.log(`${alle.length} rues, ${schirme.length} écrans, ${ordner.length} dossiers`);
} finally { await server.close(); }
process.exit(code);
