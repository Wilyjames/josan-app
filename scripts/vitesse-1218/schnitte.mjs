#!/usr/bin/env node
// VITESSE 1218 — gain de chaque coupure : si l'arête statique A → B devenait un import(), combien d'octets
// (taille rendue au build) quitteraient la Hülle du démarrage (scripts/lib/chunk-plan.mjs bootPlan).
//   node scripts/vitesse-1218/schnitte.mjs --graph <graphe.json> --groessen <analyse.json.nach.json> [--familie <regex>]
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const g = JSON.parse(fs.readFileSync(arg("graph"), "utf8"));
const groesse = new Map(); for (const [id, n] of JSON.parse(fs.readFileSync(arg("groessen"), "utf8"))) groesse.set(id, (groesse.get(id) || 0) + n);
const { HUELLE_DAZU, START_DAZU } = await import("../lib/chunk-plan.mjs");
const FAM = new RegExp(arg("familie", "zwilling|Zwilling|modules/v2/|planspiel|vernetzung|autopilot|signale1216|netz/"));
function huelle(ohne) {   // ohne = Set de "A=>B" coupées
  const zu = new Set(); const q = [];
  const statisch = (w) => { if (zu.has(w)) return; zu.add(w); q.push(w); for (let i = q.length - 1; i < q.length; i++) { const x = g[q[i]]; if (x) for (const s of x.s) if (!ohne.has(q[i] + "=>" + s) && !zu.has(s)) { zu.add(s); q.push(s); } } };
  for (const s of ["src/main.jsx", ...START_DAZU.map((x) => x.slice(1))]) statisch(s);
  const start = [...zu];
  for (const id of start) for (const d of (g[id] && g[id].d) || []) statisch(d);
  for (const h of HUELLE_DAZU) statisch(h.slice(1));
  return zu;
}
const basis = huelle(new Set());
const summe = (m) => [...m].reduce((a, id) => a + (groesse.get(id) || 0), 0);
const B = summe(basis);
console.log("Hülle :", basis.size, "modules,", Math.round(B / 1024), "Ko rendus ; famille :", Math.round(summe([...basis].filter((id) => FAM.test(id))) / 1024), "Ko");
const kanten = [];
for (const a of basis) if (!FAM.test(a)) for (const b of (g[a] && g[a].s) || []) if (FAM.test(b)) kanten.push(a + "=>" + b);
const res = [];
for (const k of kanten) { const h = huelle(new Set([k])); res.push([Math.round((B - summe(h)) / 1024), k]); }
res.sort((x, y) => y[0] - x[0]);
for (const [kb, k] of res.slice(0, Number(arg("max", 40)))) console.log(String(kb).padStart(6) + " Ko  " + k);
// toutes les arêtes frontières coupées ensemble
const alle = huelle(new Set(kanten));
console.log("toutes coupées :", Math.round((B - summe(alle)) / 1024), "Ko ; reste famille :", Math.round(summe([...alle].filter((id) => FAM.test(id))) / 1024), "Ko");
// --dyn ja : gain de chaque RACINE dynamique (import() depuis START) si elle sortait de la Hülle
if (arg("dyn") === "ja") {
  const startZu = new Set(); const q = []; const st = (w) => { if (startZu.has(w)) return; startZu.add(w); q.push(w); for (let i = q.length - 1; i < q.length; i++) for (const s of (g[q[i]] && g[q[i]].s) || []) if (!startZu.has(s)) { startZu.add(s); q.push(s); } };
  for (const s of ["src/main.jsx", ...START_DAZU.map((x) => x.slice(1))]) st(s);
  const wurzeln = new Map(); for (const id of startZu) for (const d of (g[id] && g[id].d) || []) if (!startZu.has(d)) wurzeln.set(d, id);
  const ohneWurzel = (w) => { const zu = new Set(startZu); const qq = [...startZu]; const add = (x) => { if (zu.has(x)) return; zu.add(x); qq.push(x); };
    for (const [d] of wurzeln) if (d !== w) add(d); for (const h of HUELLE_DAZU) add(h.slice(1));
    for (let i = 0; i < qq.length; i++) for (const s of (g[qq[i]] && g[qq[i]].s) || []) add(s); return zu; };
  const r = []; for (const [w, von] of wurzeln) r.push([Math.round((B - summe(ohneWurzel(w))) / 1024), w + "  (import() depuis " + von + ")"]);
  r.sort((x, y) => y[0] - x[0]); console.log("\nracines dynamiques de START (" + wurzeln.size + ") :"); for (const [kb, w] of r.slice(0, 25)) console.log(String(kb).padStart(6) + " Ko  " + w);
}
