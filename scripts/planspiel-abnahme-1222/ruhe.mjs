// C2-PLAN-EINSTELLEN · 22.12.2026 — la ville au REPOS dans l'app montée : combien de temps le fil principal est pris, et combien de fois
// elle se redessine, sans aucun geste. node scripts/planspiel-abnahme-1222/ruhe.mjs <CLES-PROD….tsv> [secondes] [dossier du profil]
import fs from "node:fs";
import { bankStarten } from "./bank.mjs";
import { SCHLUESSEL_1222 } from "./schluessel.mjs";
const [karte, sek = "20", aus = ""] = process.argv.slice(2), bank = await bankStarten({ karte, an: process.env.NUR ? process.env.NUR.split(",") : SCHLUESSEL_1222 });
for (const breite of [1440, 390]) {
  const s = await bank.sitzung({ drole: "chefin", breite }), p = s.page; if (s.griff) { console.log(s.griff); continue; }
  await s.ruhig(20000); await p.waitForTimeout(8000);
  await p.evaluate(() => { window.__L = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__L.push(Math.round(e.duration)); }).observe({ type: "longtask" }); window.__M = {}; window.__R = {}; const Z = window.PL.karte.neuZeichnen; window.PL.karte.neuZeichnen = function (...a) { const st = new Error().stack.split("\n").slice(2, 7).map((x) => x.trim().replace(/\(?http.*assets\//, "")).join(" < "), t = performance.now(), r = Z.apply(this, a); (window.__R[st] = window.__R[st] || []).push(Math.round(performance.now() - t)); return r; }; new MutationObserver((l) => { for (const m of l) { const e = m.target.nodeType === 1 ? m.target : m.target.parentElement, k = `${e.tagName}.${String(e.getAttribute("class") || "").slice(0, 30)}`; window.__M[k] = (window.__M[k] || 0) + m.addedNodes.length; } }).observe(document.querySelector(".ps1215"), { childList: true, subtree: true }); });
  const c = await p.context().newCDPSession(p); await c.send("Profiler.enable"); await c.send("Profiler.start"); s.rufe.length = 0;
  await p.waitForTimeout(+sek * 1000); const { profile } = await c.send("Profiler.stop"); if (aus) fs.writeFileSync(`${aus}/ruhe-${breite}.cpuprofile`, JSON.stringify(profile));
  const N = new Map(profile.nodes.map((n) => [n.id, n])), selbst = new Map(); profile.samples.forEach((id, i) => { const f = N.get(id).callFrame, k = `${f.functionName || "(anonym)"} ${f.url.split("/").pop()}:${f.lineNumber + 1}:${f.columnNumber}`; selbst.set(k, (selbst.get(k) || 0) + (profile.timeDeltas[i] || 0) / 1000); });
  const r = await p.evaluate(() => [window.__L, Object.entries(window.__M).sort((a, b) => b[1] - a[1]).slice(0, 8), window.__R]);
  console.log(breite, "lange Aufgaben:", r[0].length, "zusammen", r[0].reduce((a, b) => a + b, 0), "ms von", sek, "s · größte", Math.max(0, ...r[0]), "ms"); console.log(breite, "neu gezeichnet:", JSON.stringify(r[1])); console.log(breite, "Neuzeichnen:", JSON.stringify(r[2], null, 1)); console.log(breite, "Rechenzeit:", [...selbst].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${Math.round(v)} ms ${k}`).join("\n   ")); await s.zu();
}
await bank.zu(); process.exit(0);
