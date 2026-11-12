// M3.chef-css — photo d'un écran : node scripts/m3-css/foto.mjs <profil> <view> <breite> <hell|dunkel> <png>
import { pruefe, abriter, weltPruefen, maMid } from "./abri.mjs";
// 12.11 · DÉCISION A …1mqz (via M3 …d9qz) : un navigateur ne se lance QUE par vitest (setupFiles de la garde
// @6dfaaf9adb), jamais par `node`. Lancement : scripts/m3-css/instrument.test.js (voir son en-tête).
if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest — passe par scripts/m3-css/instrument.test.js (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;
 import { createServer } from "vite"; import { chromium } from "playwright";
const [profil = "admin", view = "lage", breite = "1440", theme = "hell", png = "foto.png"] = ARGV.slice(2);
const WAHL = { admin: "Administrator", gf: "Geschäftsführung", dispo: "Einsatzleitung", buero: "Verwaltung" };
const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); pruefe(server); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: +breite, height: +breite < 500 ? 780 : 900 }, reducedMotion: "reduce" });
if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* */ } });
const fremd = []; await abriter(ctx, fremd); const p = await ctx.newPage();
await p.route("**/*", r => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:") ? r.continue() : r.abort(); });
if (profil === "ma") { await p.goto(basis + "/?dev=ma&mid=" + maMid() + "&welt=ma"); await weltPruefen(p); await p.waitForSelector('[data-anker^="ma-tab-"]', { timeout: 120000 }); await p.waitForTimeout(1200); await p.evaluate((v) => document.querySelector(`[data-anker="ma-tab-${v}"]`)?.click(), view); }
else { await p.goto(basis + "/?dev=dispo&welt=komm"); await weltPruefen(p); await p.getByText(WAHL[profil], { exact: true }).first().click({ timeout: 120000 }); await p.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 }); await p.waitForTimeout(1200); await p.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), view); }
await p.waitForTimeout(1500);
if (process.env.EVAL) console.log(await p.evaluate(process.env.EVAL));
await p.screenshot({ path: png, fullPage: !!process.env.VOLL });
await b.close(); await server.close();
globalThis.__M3_ERGEBNIS = { fremd };
