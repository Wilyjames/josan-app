// profil CPU (×4) du montage de Krise : temps propre par fonction (top 25), sur la scène C1 « Krise » (app ouverte)
import { chromium } from "playwright";
import { szeneBauenGeteilt, serverStartenGeteilt } from "../c2-langsam-c1-1219/_langsamC1.js";
import { SZENEN, V2_CSS } from "./szenen.js";
const s = SZENEN.find((x) => x.name === "Krise");
const bau = await szeneBauenGeteilt({ quelle: s.quelle, minify: false });
const srv = await serverStartenGeteilt({ css: V2_CSS, dateien: bau.dateien, vorladen: bau.vorladen });
const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await page.goto(srv.url + "/warm", { waitUntil: "load" });
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 200 }); await cdp.send("Profiler.start");
await page.evaluate((vl) => { for (const d of vl) { const l = document.createElement("link"); l.rel = "modulepreload"; l.href = d; document.head.appendChild(l); } const sk = document.createElement("script"); sk.type = "module"; sk.src = "/app.js"; document.body.appendChild(sk); }, bau.vorladen);
await page.waitForSelector(s.ziel, { timeout: 60000 }); await page.waitForTimeout(1500);
const { profile } = await cdp.send("Profiler.stop");
const dt = {}; const by = new Map(profile.nodes.map((n) => [n.id, n]));
for (let i = 0; i < profile.samples.length; i++) { const n = by.get(profile.samples[i]); const k = `${n.callFrame.functionName || "(anon)"} ${n.callFrame.url.split("/").pop()}:${n.callFrame.lineNumber}`; dt[k] = (dt[k] || 0) + (profile.timeDeltas[i] || 0); }
// temps total (inclusif) par fonction nommée
const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
const incl = {}; for (let i = 0; i < profile.samples.length; i++) { const seen = new Set(); let id = profile.samples[i]; while (id != null) { const n = by.get(id); const k = `${n.callFrame.functionName || "(anon)"} ${n.callFrame.url.split("/").pop()}:${n.callFrame.lineNumber}`; if (!seen.has(k)) { incl[k] = (incl[k] || 0) + (profile.timeDeltas[i] || 0); seen.add(k); } id = parent.get(id); } }
console.log("SELF (ms)"); for (const [k, v] of Object.entries(dt).sort((a, b) => b[1] - a[1]).slice(0, 20)) console.log(Math.round(v / 1000), k);
console.log("INCL (ms)"); for (const [k, v] of Object.entries(incl).sort((a, b) => b[1] - a[1]).slice(0, 45)) console.log(Math.round(v / 1000), k);
await br.close(); await srv.zu();
