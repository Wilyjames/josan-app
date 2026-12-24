// lauf.mjs <moteur> <quota µs/100000> [eval]
import { createRequire } from "node:module"; import fs from "node:fs"; import { execSync } from "node:child_process";
const { chromium } = createRequire("/home/user/josan-app/")("playwright"); const [, , m, quota, ev] = process.argv;
const cg = `/sys/fs/cgroup/cpu/voix${quota}`; fs.mkdirSync(cg, { recursive: true }); fs.writeFileSync(cg + "/cpu.cfs_quota_us", quota); fs.writeFileSync(cg + "/cgroup.procs", String(process.pid));
const b = await chromium.launch(), p = await (await b.newContext()).newPage(), log = []; p.on("console", (x) => /error|refus|violat/i.test(x.text()) && log.push(x.text().slice(0, 260))); p.on("pageerror", (e) => log.push(String(e).slice(0, 260)));
let max = 0; const rss = () => { try { const n = execSync("ps -eo rss,args | grep -- '--type=renderer' | grep -v grep").toString().split("\n").reduce((s, l) => s + (+l.trim().split(" ")[0] || 0), 0); max = Math.max(max, n); } catch {} };
await p.goto("http://localhost:8123/" + (ev ? "?eval" : "")); rss(); const leer = max; const iv = setInterval(rss, 1500);
const f = m.startsWith("whisper") ? (x) => window.whisper(x) : (x) => window.vosk("/m/vosk-de.tar.gz", x === "vosk-liste" ? window.LISTE : null);
const r = await Promise.race([p.evaluate(f, m), new Promise((q) => setTimeout(() => q({ start: { fehler: "zu lang" } }), 560000))]); clearInterval(iv); const lager = await p.evaluate(async () => (await navigator.storage.estimate()).usageDetails);
const out = { m, quota: quota / 1000 + " %", start: r.start.fehler || Math.round(r.start.ms) / 1000 + " s", saetze: r.saetze?.map((x) => x.fehler || `${(x.ms / 1000).toFixed(1)} s · ${x.text}`), speicherMo: Math.round((max - leer) / 1024), lager, log: log.slice(0, 3) };
if (!ev && r.start.ms) { await p.reload(); const t = await Promise.race([p.evaluate(m.startsWith("whisper") ? async (x) => { const w = new Worker("/w.js", { type: "module" }); return await new Promise((q) => { w.onmessage = (e) => q(e.data.ms); w.postMessage({ lade: x }); }); } : async () => { const a = performance.now(); await Vosk.createModel("/m/vosk-de.tar.gz"); return performance.now() - a; }, m), new Promise((q) => setTimeout(() => q(-1), 100000))]); out.zweiterStart = Math.round(t) / 1000 + " s"; }
console.log(JSON.stringify(out, null, 1)); await b.close(); process.exit(0);
