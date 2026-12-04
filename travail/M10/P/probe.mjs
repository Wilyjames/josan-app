import fs from "node:fs";
import path from "node:path";
const { createServer } = await import("/home/user/wt-tempo/node_modules/vite/dist/node/index.js");
import { createRequire } from "node:module"; const { chromium } = createRequire("/home/user/wt-tempo/package.json")("playwright");
const P = process.env.P; const WURZEL = "/home/user/wt-tempo";
const verlaufJson = fs.readFileSync(P + "/verlauf.json", "utf8");
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.pathname === "/__tempo/verlauf.json") return r.fulfill({ status: 200, contentType: "application/json", body: verlaufJson }); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
await page.goto(`${basis}/src/modules/tagesbericht/__tests__/browser/netz-steuerung-tempo.html?tempo=${process.env.TEMPO || "an"}`, { timeout: 180000 });
await page.waitForSelector("[data-steuerung-geste='simulieren']", { timeout: 180000 });
const cdp = await page.context().newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: +(process.env.RATE || 4) });
await page.click("[data-steuerung-gruppe='global'] button");
await page.fill("[data-steuerung-global='einspruch_stunden'] input", "12");
await page.fill("[data-steuerung-feld='grund']", "Lot P Messung Tempo");
await page.waitForFunction(() => !document.querySelector("[data-steuerung-geste='simulieren']").disabled);
const prof = !!process.env.PROF;
if (prof) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 200 }); await cdp.send("Profiler.start"); }
await page.evaluate(() => { window.__gaps = []; let l = performance.now(); setInterval(() => { const t = performance.now(); if (t - l > 45) window.__gaps.push([l, t - l]); l = t; }, 10); });
await page.evaluate(() => { window.__ev = []; window.__t0 = performance.now();
  new MutationObserver(() => { const f = document.querySelector("[data-steuerung-fortschritt]"); const e = document.querySelector("[data-anker='tagesbericht.netz.steuerung.ergebnis']");
    const s = f ? "p" + f.getAttribute("data-steuerung-fortschritt") : (e ? "ERG" : "-"); const l = window.__ev[window.__ev.length - 1]; if (!l || l[1] !== s) window.__ev.push([performance.now(), s]); }).observe(document.body, { subtree: true, childList: true, attributes: true }); });
const n0 = await page.evaluate(() => window.__lang.length);
const spur = !!process.env.SPUR; const evs = [];
if (spur) { cdp.on("Tracing.dataCollected", (d) => evs.push(...d.value)); await cdp.send("Tracing.start", { categories: "devtools.timeline,disabled-by-default-devtools.timeline,v8", transferMode: "ReportEvents" }); await page.evaluate(() => console.timeStamp("KLICK")); }
await page.click("[data-steuerung-geste='simulieren']");
await page.waitForSelector("[data-anker='tagesbericht.netz.steuerung.ergebnis']", { timeout: 600000 });
await page.waitForTimeout(1500);
if (spur) { const fertig = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await fertig; fs.writeFileSync(P + "/spur.json", JSON.stringify(evs)); console.log("spur", evs.length); }
let profile = null; if (prof) profile = (await cdp.send("Profiler.stop")).profile;
const r = await page.evaluate((n) => ({ lang: window.__lang.slice(n), ev: window.__ev, t0: window.__t0, gaps: window.__gaps }), n0);
console.log("gaps:", r.gaps.filter((g) => g[0] > r.t0 - 100).map((g) => `${(g[0] - r.t0).toFixed(0)}+${g[1].toFixed(0)}`).join(" "));
const rel = (t) => (t - r.t0).toFixed(0);
console.log("longtasks:", r.lang.map((e) => `${rel(e.start)}+${e.dauer.toFixed(0)}`).join(" "));
const ev = r.ev; console.log("events:", ev.length, "first", ev.slice(0, 3).map((e) => rel(e[0]) + ":" + e[1]).join(" "), "last", ev.slice(-4).map((e) => rel(e[0]) + ":" + e[1]).join(" "));
for (const e of r.lang) { const near = ev.filter((x) => Math.abs(x[0] - e.start) < 400).map((x) => rel(x[0]) + ":" + x[1]); console.log(" lt", rel(e.start), e.dauer.toFixed(0), "near", near.join(" ")); }
if (profile) {
  // self time per function within each long task window (profile timestamps in µs, relative to profile.startTime)
  const byId = new Map(profile.nodes.map((n) => [n.id, n]));
  const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const pt0 = await page.evaluate(() => performance.timeOrigin);
  let t = profile.startTime;
  const samples = profile.samples.map((s, i) => { t += profile.timeDeltas[i]; return [t, s]; });
  // map perf.now -> profiler clock: assume profiler uses monotonic µs; align via first longtask is hard; print top stacks per window using relative offsets from Simulieren click
  fs.writeFileSync(P + "/probe-prof.json", JSON.stringify({ profile, lang: r.lang, t0: r.t0 }));
  console.log("profile saved", samples.length);
}
await browser.close(); await server.close();
