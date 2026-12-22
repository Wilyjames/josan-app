#!/usr/bin/env node
// ============================================================
//  C2-PLAN-QUELLEN (22.12.2026) — LE RAPPORT D'ÉCART ENTRE L'APP ET LA VILLE, avant chaque pose (AU-5.12). Aucune base, aucun réseau, rien d'écrit dans src/.
//    node scripts/c2-plan-heute/abweichung.mjs                    → le rapport ; code 1 s'il reste un écart sans raison écrite
//    node scripts/c2-plan-heute/abweichung.mjs --bericht <md>     → aussi en fichier (la pose le joint)
//    node scripts/c2-plan-heute/abweichung.mjs --gesten-stand     → refige le relevé des gestes, APRÈS avoir ajouté les gestes neufs au catalogue
// ============================================================
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { spawn } from "node:child_process";
import { createServer } from "vite"; import { scannen } from "../ablaeufe-1216/code-scannen.mjs";
const HIER = path.dirname(fileURLToPath(import.meta.url)), W = path.resolve(HIER, "../.."), arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const lies = (f) => JSON.parse(fs.readFileSync(path.join(W, f), "utf8")), GESTEN = "scripts/c2-plan-heute/gesten-stand.json";
const gesten = scannen().schritte.filter((s) => !s.lohn);
if (process.argv.includes("--gesten-stand")) {
  fs.writeFileSync(path.join(W, GESTEN), JSON.stringify({ _quelle: "node scripts/c2-plan-heute/abweichung.mjs --gesten-stand", gesten: Object.fromEntries(gesten.map((g) => [`${g.datei}#${g.funktion}`, g.profil || null]).sort((a, b) => (a[0] < b[0] ? -1 : 1))) }, null, 1) + "\n");
  console.log(`${gesten.length} gestes figés`); process.exit(0);
}
/** Les fichiers générés que lit la ville, et le contrôle de chacun. */
const FRISCH = [
  ["src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json", "scripts/planspiel-1218/katalog1217-bauen.mjs", "--check"],
  ["src/lib/vernetzung/ereignisse.gen.js", "scripts/vernetzung/ereignisse-bauen.mjs", "--check"],
  ["src/lib/vernetzung/ketten.gen.js", "scripts/vernetzung/ketten-bauen.mjs", "--check"],
  ["src/lib/vernetzung/luecken.gen.js", "scripts/vernetzung/luecken-bauen.mjs", "--check"],
  ["src/lib/vernetzung/pont.gen.js", "scripts/vernetzung/pont-bauen.mjs", "--check"],
  ["src/lib/vernetzung/domaenen.gen.js", "scripts/vernetzung/domaenen-bauen.mjs", "--check"],
  ["src/lib/vernetzung/autoMax.gen.json", "scripts/vernetzung/auto-max-bauen.mjs", "--check"],
  ["src/modules/planspiel1215/host/spielErsatz1222.gen.json", "scripts/planspiel-t5-trous-1222/ersatz-bauen.mjs", "--pruefen"],
  ["src/modules/planspiel1215/host/spielNachtrag1222.gen.json", "scripts/planspiel-t5-trous-1222/nachtrag-bauen.mjs", "--pruefen"],
  ["src/modules/planspiel1215/host/pupitre/rundgang/rundgang.gen.json", "scripts/planspiel-rundgang-1221/rundgang-gen.mjs", "--pruefen"],
  ["src/modules/planspiel1215/host/pupitre/rundgang/referenzen20.gen.json", "scripts/planspiel-rundgang-1221/referenzen-gen.mjs", "--pruefen"],
  ["src/modules/planspiel1215/host/zeitOrt1221.gen.json", "scripts/planspiel-zeit-ort-1221/zeit-ort-gen.mjs", "--pruefen"],
  ["docs/v2-1216/quellen/maxalter.gen.json", "scripts/c2-maxalter/maxalter.mjs", "--check"],
  ["src/modules/zwillingRegler/leitstand/fichenIndex.json", "scripts/zwilling-fichen-index.mjs", "--pruefen"],
  ["src/modules/zwillingRegler/messung/schalterManifest.json", "scripts/messung-schalter-manifest.mjs", "--pruefen"],
];
const lauf = (s, f) => new Promise((ok) => { const p = spawn(process.execPath, [path.join(W, s), f], { cwd: W }); let t = ""; p.stdout.on("data", (x) => { t += x; }); p.stderr.on("data", (x) => { t += x; }); p.on("close", (c) => ok({ c, t })); p.on("error", (e) => ok({ c: 1, t: String(e) })); });
const frisch = []; const offen0 = [...FRISCH];
await Promise.all([1, 2, 3, 4].map(async () => { for (let x; (x = offen0.shift());) { const [datei, s, f] = x, r = await lauf(s, f); if (r.c !== 0) frisch.push({ datei, grund: `pas à jour ou pas contrôlable (node ${s} ${f}) : ${(r.t.trim().split("\n").find((z) => /[A-Za-z]/.test(z)) || `code ${r.c}`).slice(0, 160)}` }); } }));
// le bloc de la ville est reconstruit ailleurs et comparé
const BAU = "src/modules/planspiel1215/host/planspiel.gen.js", vor = fs.readFileSync(path.join(W, BAU)), tmp = path.join(W, "node_modules/.cache", `planspiel-${process.pid}.js`);
fs.mkdirSync(path.dirname(tmp), { recursive: true }); const rb = await lauf("scripts/planspiel-1215/app-bauen.mjs", tmp);
if (rb.c !== 0 || !fs.existsSync(tmp)) frisch.push({ datei: BAU, grund: "la ville ne se reconstruit pas" }); else if (!fs.readFileSync(tmp).equals(vor)) frisch.push({ datei: BAU, grund: "la ville livrée n'est pas celle du code du jour (scripts/planspiel-1215/app-bauen.mjs)" });
fs.rmSync(tmp, { force: true }); frisch.sort((a, b) => (a.datei < b.datei ? -1 : 1));

const felder = []; const geh = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== "__tests__") geh(p); } else if (/\.jsx?$/.test(e.name) && !/\.(gen|test)\./.test(e.name) && /<input\b(?:[^>]|=>)*?type="file"|\.type\s*=\s*"file"/.test(fs.readFileSync(p, "utf8").replace(/^\s*\/\/.*$/gm, ""))) felder.push(path.relative(W, p).split(path.sep).join("/")); } }; geh(path.join(W, "src"));
const server = await createServer({ root: W, configFile: false, appType: "custom", logLevel: "error", server: { middlewareMode: true, watch: null, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, define: { "import.meta.env.VITE_SUPABASE_URL": '""', "import.meta.env.VITE_SUPABASE_ANON_KEY": '""' } });
let code = 1;
try {
  // la ville telle qu'elle est avec ses clés de mots allumées
  const T = await server.ssrLoadModule("/src/modules/planspiel1215/host/plan1222/heute/titel.js"), K = await server.ssrLoadModule("/src/lib/schalterKarte.js");  const M = await server.ssrLoadModule("/src/modules/planspiel1215/host/plan1222/heute/abweichung.js");
  K.schalterLeserSetzen(() => ({ [T.TITEL_KLAR_SCHALTER]: "an" }));
  const w = M.wiedergefunden(), alle = M.abweichungen({ daten: lies("docs/planspiel-1215/daten.json"), felder, gesten, stand: lies(GESTEN), frisch });
  const { offen, bekannt } = M.ohneAusnahmen(alle, lies("scripts/c2-plan-heute/ausnahmen.json").ausnahmen);
  const z = [`Retrouvés sur la carte, dans un bâtiment et sur un chemin : ${w.signale} signaux sur ${w.soll.signale} ; ${w.ablaeufe + w.lohn} Abläufe sur ${w.soll.ablaeufe} (dont ${w.lohn} de paie, le nom seul).`,
    `Gestes du code relevés : ${gesten.length}, dont ${gesten.filter((g) => g.profil === "mitarbeiter").length} dans l'app Mitarbeiter ; champs de fichier : ${felder.length} ; fichiers générés contrôlés : ${FRISCH.length + 1}.`,
    `Écarts : ${offen.length} ouverts, ${bekannt} justifiés (scripts/c2-plan-heute/ausnahmen.json).`, ""];
  for (const [a, name] of Object.entries(M.ARTEN)) { const l = offen.filter((x) => x.art === a); z.push(`${name} : ${l.length}`); for (const x of l) z.push(`  · ${x.id} — ${x.text}`); }
  console.log(z.join("\n")); if (arg("--bericht")) fs.writeFileSync(path.resolve(arg("--bericht")), `# Écart entre l'app et la ville\n\n${z.map((x) => (x.startsWith("  · ") ? `- ${x.slice(4)}` : /^\S.* : \d+$/.test(x) ? `\n## ${x}\n` : x)).join("\n")}\n`);
  code = offen.length ? 1 : 0;
} finally { await server.close(); }
process.exit(code);
