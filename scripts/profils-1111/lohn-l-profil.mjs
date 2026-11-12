#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · LOHN / BÜRO · axe L — SONDE 4 : OÙ PART LE TEMPS DE CALCUL D'UN MOIS ENTIER.
//  Profil CPU (CDP Profiler, 200 µs) d'un geste de l'écran Lohn sur le mois plein inventé,
//  de préférence sur un build NON MINIFIÉ (les noms des fonctions se lisent) :
//    npx vite build --minify false --outDir <dir>   (mêmes variables que le banc)
//  Par fonction : temps propre, temps total (avec ses appelés), NOMBRE D'APPELS vus par
//  l'instrumentation précise (Profiler.startPreciseCoverage, callCount) — « pas de double calcul » (Wortlaut 44).
//    TZ=UTC node scripts/profils-1111/lohn-l-profil.mjs --dist <dir non minifié> [--geste ouvrir|mois|lohnmonat|chaud] [--cpu 1]
//  Sortie : docs/PROFILS-1111/mesures/lohn-l-profil-<geste>.json (30 fonctions, noms de code seulement).
// ============================================================
import path from "node:path";
import { arg, bancOuvrir, schreiben, kopf } from "./lohn-l-banc.mjs";

if (!process.argv.includes("--mois-plein")) process.argv.push("--mois-plein", "60");
if (!process.argv.includes("--rtt")) process.argv.push("--rtt", "0");
const GESTE = arg("geste", "ouvrir");
const AUS = path.resolve(arg("aus", "docs/PROFILS-1111/mesures"));
const L = '[data-anker="lohnauto"]';
const b = await bancOuvrir();
const s = await b.sitzung("lohn", 1440);
const p = s.page;
await s.ruhig(20000, 1500);
const oeffne = (v) => p.evaluate(async (v) => { document.querySelector(`nav.side-nav [data-view="${v}"]`).click(); await new Promise((r) => requestAnimationFrame(() => r())); const g = document.querySelector(`[data-anker="zentrale.lohn.${v}"]`); if (g && !g.classList.contains("an")) g.click(); return true; }, v);
const da = `!!document.querySelector('${L} .mp-l') && !!document.querySelector('${L} table')`;
if (GESTE !== "ouvrir" && GESTE !== "lohnmonat") { await s.aktion("vor", () => oeffne("lohnauto"), da); }
if (GESTE === "chaud") { await s.aktion("weg", () => oeffne("lohn"), "true"); }
await s.cdp.send("Profiler.enable"); await s.cdp.send("Profiler.setSamplingInterval", { interval: 200 });
await s.cdp.send("Profiler.startPreciseCoverage", { callCount: true, detailed: false });
await s.cdp.send("Profiler.start");
const r = GESTE === "mois" ? await s.aktion("mois", () => p.evaluate((L) => { window.__mp = document.querySelector(L + " .mp-l").title; document.querySelector(L + " .mp button").click(); return true; }, L), `document.querySelector('${L} .mp-l').title !== window.__mp`)
  : GESTE === "lohnmonat" ? await s.aktion("lohnmonat", () => oeffne("lohnmonat"), `!!document.querySelector('[data-anker="zentrale.lohn.lohnmonat"].an') && !!document.querySelector("main table, .content table")`)
    : await s.aktion(GESTE, () => oeffne("lohnauto"), da);
const { profile } = await s.cdp.send("Profiler.stop");
const cov = await s.cdp.send("Profiler.takePreciseCoverage");
const datei = (u) => String(u || "").split("/").pop().replace(/-[A-Za-z0-9_-]{8}(\.\w+)$/, "$1");
const knoten = new Map(profile.nodes.map((n) => [n.id, n])); const selbst = new Map(); const dt = profile.timeDeltas || [];
(profile.samples || []).forEach((id, i) => selbst.set(id, (selbst.get(id) || 0) + (dt[i] || 0) / 1000));
const gesamt = new Map(); const walk = (n) => { let t = selbst.get(n.id) || 0; for (const c of n.children || []) t += walk(knoten.get(c)); gesamt.set(n.id, t); return t; }; walk(profile.nodes[0]);
const name = (n) => `${n.callFrame.functionName || "(anonyme)"} ${datei(n.callFrame.url)}:${n.callFrame.lineNumber + 1}`;
const jeS = new Map(), jeT = new Map();
for (const n of profile.nodes) { const k = name(n); jeS.set(k, (jeS.get(k) || 0) + (selbst.get(n.id) || 0)); }
// temps total par fonction : on ne compte un nœud que si aucun ancêtre ne porte le même nom (pas de double compte en récursion)
const eltern = new Map(); for (const n of profile.nodes) for (const c of n.children || []) eltern.set(c, n.id);
for (const n of profile.nodes) { const k = name(n); let a = eltern.get(n.id), rek = false; while (a != null) { if (name(knoten.get(a)) === k) { rek = true; break; } a = eltern.get(a); } if (!rek) jeT.set(k, (jeT.get(k) || 0) + (gesamt.get(n.id) || 0)); }
const rufe = new Map(); for (const sc of cov.result) for (const f of sc.functions) { if (!f.functionName) continue; const k = f.functionName + " " + datei(sc.url); rufe.set(k, (rufe.get(k) || 0) + (f.ranges[0] ? f.ranges[0].count : 0)); }
const rund = (x) => Math.round(x * 10) / 10;
const app = (k) => !/^\((program|idle|garbage collector|root)\)/.test(k);
const erg = { ...kopf(), sonde: "lohn-l-profil", geste: GESTE, monde: b.monde, dist: path.basename(path.resolve(arg("dist", ""))), geste_ms: r.ms, script_ms: r.script_ms, commits: r.commits, lt_max: r.lt_max,
  propre: [...jeS].filter(([k]) => app(k)).sort((a, c) => c[1] - a[1]).slice(0, 30).map(([k, v]) => ({ f: k, ms: rund(v) })),
  total: [...jeT].filter(([k]) => app(k) && /\.(js|mjs)/.test(k) && !/vendor/.test(k)).sort((a, c) => c[1] - a[1]).slice(0, 40).map(([k, v]) => ({ f: k, ms: rund(v), appels: rufe.get(k.replace(/:\d+$/, "")) ?? null })),
  appels_lohn: [...rufe].filter(([k]) => /^(berechne|lohn|pruef|monats|azk|nachweis|einsaetze|konstat|ausgleich|sammel|klaerung|statusMap|baue|flach)/i.test(k)).sort((a, c) => c[1] - a[1]).slice(0, 40).map(([k, n]) => ({ f: k, appels: n })) };
schreiben(path.join(AUS, `lohn-l-profil-${GESTE}.json`), erg);
console.log(`geste ${GESTE} : ${r.ms} ms, script ${r.script_ms} ms, ${r.commits} commits`);
console.log("TEMPS TOTAL (avec appelés)"); for (const x of erg.total.slice(0, 25)) console.log(String(x.ms).padStart(8), String(x.appels ?? "").padStart(7), " " + x.f);
console.log("TEMPS PROPRE"); for (const x of erg.propre.slice(0, 15)) console.log(String(x.ms).padStart(8), " " + x.f);
console.log("APPELS"); for (const x of erg.appels_lohn.slice(0, 25)) console.log(String(x.appels).padStart(8), " " + x.f);
await s.schliessen(); await b.schliessen();
