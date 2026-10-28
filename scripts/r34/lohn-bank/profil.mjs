#!/usr/bin/env node
// R3.4 · Lohn-Perf — liest ein .cpuprofile (bank.mjs --profil) : Eigenzeit und
// Gesamtzeit je Funktion (Datei:Zeile), die teuersten zuerst.
//   node scripts/r34/lohn-bank/profil.mjs <datei.cpuprofile> [N]
import fs from "node:fs";
const p = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const N = Number(process.argv[3] || 25);
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const parent = new Map();
for (const n of p.nodes) for (const c of n.children || []) parent.set(c, n.id);
const dt = new Map();
for (let i = 0; i < p.samples.length; i++) dt.set(p.samples[i], (dt.get(p.samples[i]) || 0) + (p.timeDeltas[i] || 0) / 1000);
const name = (n) => { const f = n.callFrame; return `${f.functionName || "(anon)"} ${String(f.url).split("/").pop()}:${f.lineNumber + 1}:${f.columnNumber + 1}`; };
const self = new Map(); const total = new Map();
for (const [id, ms] of dt) {
  const n = byId.get(id); const k = name(n);
  self.set(k, (self.get(k) || 0) + ms);
  const seen = new Set(); let cur = id;
  while (cur != null) { const kk = name(byId.get(cur)); if (!seen.has(kk)) { seen.add(kk); total.set(kk, (total.get(kk) || 0) + ms); } cur = parent.get(cur); }
}
const fmt = (m) => [...m].filter(([k]) => !/^\((idle|program|root|garbage)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, N).map(([k, v]) => `${v.toFixed(0).padStart(7)} ms  ${k}`).join("\n");
console.log("== Eigenzeit\n" + fmt(self) + "\n== Gesamtzeit\n" + fmt(total));
