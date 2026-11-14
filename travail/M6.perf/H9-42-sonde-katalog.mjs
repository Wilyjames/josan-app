// SONDE LOCALE (non commitée) : qui lance maKatalog-*.js, et quand, par rapport à l'ancre ma-tabbar ?
import fs from "node:fs"; import http from "node:http"; import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../r33/boot-bank/welt.mjs";
import { PgRest } from "../../r33/boot-bank/pgrest.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "/tmp/claude-0/sonde-dist")); const SCH = arg("schalter", null); const N = Number(arg("tirages", 2));
const FAKE = "https://bank.supabase.co", HOST = "bank.staging.localhost";
if (process.argv.includes("--neu-bauen")) {
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
  const { build } = await import("vite"); const ROOT = process.cwd();
  const base = (await import(path.join(ROOT, "vite.config.js"))).default; const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
  await build({ ...cfg, configFile: false, root: ROOT, logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true, sourcemap: true } });
}
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : f.endsWith(".html") ? "text/html" : "application/octet-stream", "cache-control": "no-store" }); res.end(fs.readFileSync(f)); });
await new Promise((r) => server.listen(0, "127.0.0.1", r)); const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({});
if (SCH) await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ [SCH]: "an" })]);
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))); const konto = KONTEN.find((k) => k.drole === "mitarbeiter");
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
for (let t = 1; t <= N; t++) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript(() => { window.__anker = null; const an = () => new MutationObserver(() => { if (!window.__anker && document.querySelector('[data-anker="ma-tabbar"]')) window.__anker = performance.now(); }).observe(document.documentElement, { subtree: true, childList: true });
    if (document.documentElement) an(); else document.addEventListener("readystatechange", an, { once: true }); });
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage(() => {}));
  const fremd = [];
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue(); if (!url.startsWith(FAKE)) { fremd.push(url); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: "{}" }; }
    await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page); await cdp.send("Network.enable");
  const init = [];
  cdp.on("Network.requestWillBeSent", (e) => { if (/maKatalog-/.test(e.request.url)) { const fr = []; let s = e.initiator && e.initiator.stack; while (s) { for (const c of s.callFrames) fr.push(`${c.functionName || "?"}@${c.url.split("/").pop()}:${c.lineNumber}:${c.columnNumber}`); s = s.parent; } init.push([`type=${e.initiator.type} url=${(e.initiator.url||"").split("/").pop()}:${e.initiator.lineNumber}`, ...fr.slice(0, 14)]); } });
  await page.goto(APP, { waitUntil: "load" }); await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.evaluate(() => { const b = document.querySelector('[data-welt="mitarbeiter"]'); if (b) b.click(); });
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(arg("cpu", 4)) });
  const clic = await page.evaluate(() => { document.querySelector("form button[type=submit]").click(); return performance.now(); });
  await page.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await new Promise((r) => setTimeout(r, 4000));
  const r = await page.evaluate(() => ({ anker: window.__anker, kat: performance.getEntriesByType("resource").filter((e) => /maKatalog-/.test(e.name)).map((e) => Math.round(e.startTime)), weg: location.pathname }));
  console.log(JSON.stringify({ tirage: t, schalter: SCH, pfad: r.weg, anker_ms: Math.round(r.anker - clic), katalog_ms: r.kat.map((x) => x - Math.round(clic)), ecart: r.kat.length ? Math.round(r.kat[0] - r.anker) : null, fremd: fremd.length }));
  for (const f of init) console.log("  pile :", f.join("  <  "));
  await ctx.close();
}
await browser.close(); server.close(); await db.close();
