import { pruefe, abriter, weltPruefen } from "./abri.mjs";
// 12.11 · DÉCISION A …1mqz (via M3 …d9qz) : un navigateur ne se lance QUE par vitest (setupFiles de la garde
// @6dfaaf9adb), jamais par `node`. Lancement : scripts/m3-css/instrument.test.js (voir son en-tête).
if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest — passe par scripts/m3-css/instrument.test.js (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;
 import { createServer } from "vite";
import { chromium } from "playwright";
const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); pruefe(server); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const b = await chromium.launch(); const ctx0 = await b.newContext({ viewport: { width: 1440, height: 900 } }); const fremd = []; await abriter(ctx0, fremd); const p = await ctx0.newPage();
await p.route("**/*", r => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:") ? r.continue() : r.abort(); });
const t0 = Date.now();
await p.goto(basis + "/?dev=dispo&welt=komm"); await weltPruefen(p);
await p.getByText(ARGV[2] || "Administrator", { exact: true }).first().click({ timeout: 90000 });
await p.waitForSelector(".side [data-view]", { state: "attached", timeout: 90000 });
console.log("ms", Date.now() - t0);
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll(".side [data-view]")].map(e => e.getAttribute("data-view") + "=" + e.textContent.trim().slice(0, 25)))));
console.log(await p.evaluate(() => [location.pathname, document.documentElement.getAttribute("data-theme"), document.documentElement.className, document.body.className].join(" | ")));
await b.close(); await server.close();
globalThis.__M3_ERGEBNIS = { fremd };
