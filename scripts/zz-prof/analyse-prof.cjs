const fs = require("fs"); const path = require("path"); const { SourceMapConsumer } = require("source-map-js");
const S = process.env.ZZ_S || require("path").join(__dirname, "daten"); const DIST = process.env.ZZ_DIST;
const maps = {}; const mapFor = (url) => { const f = url.replace(/^https?:\/\/[^/]+\//, ""); if (!f.endsWith(".js")) return null; if (maps[f] === undefined) { const p = path.join(DIST, f + ".map"); maps[f] = fs.existsSync(p) ? new SourceMapConsumer(JSON.parse(fs.readFileSync(p, "utf8"))) : null; } return maps[f]; };
const ort = (url, line, col, fn) => { const m = mapFor(url); if (!m) return `${fn || "(anon)"} @${url.split("/").pop()}:${line + 1}`; const o = m.originalPositionFor({ line: line + 1, column: col }); const src = (o.source || "?").replace(/^.*?\/(src|node_modules)\//, "$1/"); return `${o.name || fn || "(anon)"} ${src}:${o.line}`; };
const prof = JSON.parse(fs.readFileSync(S + `/prof-${process.env.ZZ_WAS || "lage"}.cpuprofile`, "utf8"));
const byId = new Map(prof.nodes.map((n) => [n.id, n])); const parent = new Map(); for (const n of prof.nodes) for (const c of n.children || []) parent.set(c, n.id);
const key = (n) => { const cf = n.callFrame; if (!cf.url) return cf.functionName || "(" + "programme" + ")"; return ort(cf.url, cf.lineNumber, cf.columnNumber, cf.functionName); };
const kc = new Map(); const K = (id) => { if (!kc.has(id)) kc.set(id, key(byId.get(id))); return kc.get(id); };
const self = new Map(), incl = new Map(); let total = 0;
for (let i = 0; i < prof.samples.length; i++) { const d = (prof.timeDeltas[i + 1] ?? prof.timeDeltas[i]) / 1000; total += d; const id = prof.samples[i]; self.set(K(id), (self.get(K(id)) || 0) + d);
  const seen = new Set(); let x = id; while (x != null) { const k = K(x); if (!seen.has(k)) { seen.add(k); incl.set(k, (incl.get(k) || 0) + d); } x = parent.get(x); } }
const top = (m, n, filt = () => true) => [...m].filter(([k]) => filt(k)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${Math.round(v)} ms  ${k}`).join("\n");
console.log("TOTAL profil", Math.round(total), "ms"); console.log("== SELF top 15"); console.log(top(self, 15));
console.log("== INCLUSIF top 25 (src/ seulement)"); console.log(top(incl, 25, (k) => / src\//.test(k)));
const cov = JSON.parse(fs.readFileSync(S + `/prof-${process.env.ZZ_WAS || "lage"}.cov.json`, "utf8")); const calls = [];
for (const sc of cov) { const f = sc.url.replace(/^https?:\/\/[^/]+\//, ""); const p = path.join(DIST, f); if (!fs.existsSync(p) || !f.endsWith(".js")) continue; const txt = fs.readFileSync(p, "utf8"); const nl = []; for (let i = 0; i < txt.length; i++) if (txt.charCodeAt(i) === 10) nl.push(i);
  const lc = (off) => { let lo = 0, hi = nl.length; while (lo < hi) { const m = (lo + hi) >> 1; if (nl[m] < off) lo = m + 1; else hi = m; } return [lo, off - (lo ? nl[lo - 1] + 1 : 0)]; };
  for (const fn of sc.functions) { const r = fn.ranges[0]; if (!r || !r.count || !fn.functionName) continue; const [l, c] = lc(r.startOffset); calls.push([r.count, ort(sc.url, l, c, fn.functionName)]); } }
calls.sort((a, b) => b[0] - a[0]); const Q = process.env.Q ? new RegExp(process.env.Q) : null; if (Q) { console.log("== APPELS filtrés"); console.log(calls.filter(([, k]) => Q.test(k)).slice(0, 40).map(([n, k]) => `${n}×  ${k}`).join("\n")); process.exit(0); } console.log("== APPELS top 30 (src/)"); console.log(calls.filter(([, k]) => / src\//.test(k)).slice(0, 30).map(([n, k]) => `${n}×  ${k}`).join("\n"));
