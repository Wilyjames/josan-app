#!/usr/bin/env node
// R3.5.5 EXT-51 (28.10.2026) : berechnete Styles von html und body = overscroll-behavior-y none,
// bei 390x844 mit Telefon-Emulation (isMobile, hasTouch) — (a) auf dem Ladebildschirm (nur Inline-CSS aus
// index.html, JS ausgeschaltet : gilt die Regel ab dem ersten Frame?), (b) nach dem Boot in der Demo-Welt
// der Rollen Disposition/Administrator (?dev=dispo) und Mitarbeiter (?dev=ma). DONNÉES INVENTÉES, kein Netz.
//   node scripts/r355/apk-overscroll-computed.mjs      Ausgang 0 grün, 1 rot, 2 Bank kaputt
import fs from "node:fs";
import { chromium } from "playwright";
import { viteStarten, HOST } from "../r354/_harness.mjs";

const vite = await viteStarten();
let code = 0; const bericht = [];
const lies = () => ({ html: getComputedStyle(document.documentElement).overscrollBehaviorY, body: getComputedStyle(document.body).overscrollBehaviorY });
try {
  const CHROME = process.env.CHROME_PATH || "/opt/pw-browsers/chromium";
  const browser = await chromium.launch({ ...(fs.existsSync(CHROME) ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const opt = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: "block", locale: "de-DE" };
  const pruefen = (name, v) => { const ok = v.html === "none" && v.body === "none"; if (!ok) code = Math.max(code, 1);
    bericht.push(`${ok ? "grün" : "ROT "} ${name} : html=${v.html} body=${v.body}`); };
  const APP = `http://${HOST}:${vite.port}/`;
  // (a) Ladebildschirm : ohne JS
  { const ctx = await browser.newContext({ ...opt, javaScriptEnabled: false }); const page = await ctx.newPage();
    await ctx.route("**/*", (r) => (r.request().url().startsWith(APP) ? r.continue() : r.abort()));
    await page.goto(APP, { waitUntil: "domcontentloaded" });
    // ohne JS läuft evaluate nicht : Rechner über eine Skriptumgebung des Kontexts
    const v = await page.evaluate(lies).catch(() => null);
    if (v) pruefen("Ladebildschirm (nur Inline-CSS)", v); else { bericht.push("BANK Ladebildschirm : evaluate ohne JS nicht möglich"); code = 2; }
    await ctx.close(); }
  // (b) nach dem Boot, je Rolle
  for (const [rolle, url, warte] of [["Disposition/Administrator", "?dev=dispo", "[data-anker^='menue-eintrag-']"], ["Mitarbeiter", "?dev=ma&mid=sverre-morgental", "[data-anker^='ma-tab-']"]]) {
    const ctx = await browser.newContext(opt); const page = await ctx.newPage();
    await ctx.route("**/*", (r) => (r.request().url().startsWith(APP) ? r.continue() : r.abort()));
    await page.goto(APP + url, { waitUntil: "domcontentloaded" });
    if (rolle.startsWith("Disp")) await page.getByText("Administrator", { exact: true }).click({ timeout: 120000 }).catch(() => {});
    const da = await page.waitForSelector(warte, { state: "attached", timeout: 120000 }).catch(() => null);
    if (!da) { bericht.push(`BANK ${rolle} : Welt erscheint nicht`); code = 2; await ctx.close(); continue; }
    await page.waitForTimeout(1500);
    pruefen(`${rolle} nach dem Boot`, await page.evaluate(lies));
    await ctx.close(); }
  await browser.close();
} catch (e) { bericht.push("BANK kaputt : " + String(e.message || e).slice(0, 300)); code = 2; }
finally { vite.beenden(); }
console.log(bericht.join("\n")); process.exit(code);
