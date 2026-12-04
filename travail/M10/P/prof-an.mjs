import fs from "node:fs";
const { profile } = JSON.parse(fs.readFileSync(process.env.P + "/probe-prof.json", "utf8"));
const byId = new Map(profile.nodes.map((n) => [n.id, n]));
const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
let t = profile.startTime; const S = profile.samples.map((s, i) => { t += profile.timeDeltas[i]; return { t, id: s }; });
const name = (n) => `${n.callFrame.functionName || "(anon)"}@${(n.callFrame.url || "").split("/").pop()}:${n.callFrame.lineNumber + 1}`;
const idle = (id) => { const f = byId.get(id).callFrame.functionName; return f === "(idle)" || f === "(program)"; };
// busy windows
const win = []; let cur = null;
for (const s of S) { if (!idle(s.id)) { if (!cur) cur = { a: s.t, b: s.t, ss: [] }; cur.b = s.t; cur.ss.push(s); } else if (cur && s.t - cur.b > 3000) { win.push(cur); cur = null; } }
if (cur) win.push(cur);
const big = win.filter((w) => w.b - w.a > 40000);
for (const w of big) {
  const incl = new Map(); const self = new Map();
  for (const s of w.ss) { const seen = new Set(); let id = s.id; self.set(name(byId.get(id)), (self.get(name(byId.get(id))) || 0) + 1);
    while (id !== undefined) { const k = name(byId.get(id)); if (!seen.has(k)) { incl.set(k, (incl.get(k) || 0) + 1); seen.add(k); } id = parent.get(id); } }
  const top = (m) => [...m].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => `${k}=${(n * 0.2).toFixed(0)}`).join("  ");
  console.log(`WINDOW ${((w.b - w.a) / 1000).toFixed(0)} ms (samples ${w.ss.length})\n  incl: ${top(incl)}\n  self: ${top(self)}`);
}
