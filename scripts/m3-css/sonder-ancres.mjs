// M3.audit-dispo — quelles ancres sont RÉELLEMENT dans le DOM d'un écran, et laquelle ouvre un calque.
// node sonder-ancres.mjs <vue> <motif> — même abri que la sonde.
import { pruefe, abriter, weltPruefen } from "./abri.mjs";
import { createServer } from "vite";
import { chromium } from "playwright";
// 12.11 · DÉCISION A …1mqz (via M3 …d9qz) : un navigateur ne se lance QUE par vitest (setupFiles de la garde
// @6dfaaf9adb), jamais par `node`. Lancement : scripts/m3-css/instrument.test.js (voir son en-tête).
if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest — passe par scripts/m3-css/instrument.test.js (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;


const [vue = "plan", motif = "detail|bogen|kette|dialog|fenster|sheet"] = ARGV.slice(2);
const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const ctx = await browser.newContext({ hasTouch: true, viewport: { width: 1180, height: 900 }, reducedMotion: "reduce" });
await abriter(ctx, fremd);
const page = await ctx.newPage();
page.setDefaultTimeout(30000);
await page.goto(basis + "/?dev=dispo&welt=komm");
const w = await weltPruefen(page);
console.log(`monde vérifié : ${w.umgebung}, projet 127.0.0.1:9, sans bandeau`);
await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 120000 });
await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
await page.waitForTimeout(1500);
await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`)?.click(), vue);
await page.waitForTimeout(2000);

const trouvees = await page.evaluate((m) => {
  const re = new RegExp(m, "i");
  const out = [];
  for (const e of document.querySelectorAll("[data-anker]")) {
    const a = e.getAttribute("data-anker");
    if (!re.test(a)) continue;
    const r = e.getBoundingClientRect();
    out.push({ a, peint: r.width > 0 && r.height > 0, wh: Math.round(r.width) + "x" + Math.round(r.height), tag: e.tagName.toLowerCase() });
  }
  const vus = new Set(); return out.filter((o) => (vus.has(o.a) ? false : vus.add(o.a)));
}, motif);
console.log(`écran ${vue} — ${trouvees.length} ancre(s) au motif :`);
for (const t of trouvees) console.log(`  ${t.peint ? "peinte " : "cachée "} ${t.tag.padEnd(7)} ${t.wh.padEnd(10)} ${t.a}`);

// laquelle ouvre un calque ?
const CALQUE = () => {
  const SEL = '.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), [aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile, .kmo-voile, .k2-modal, .pa2-schleier, .tut-schleier';
  const e = [...document.querySelectorAll(SEL)].find((x) => x.getClientRects().length && x.getBoundingClientRect().height > 80);
  return e ? (e.getAttribute("data-anker") || (typeof e.className === "string" ? e.className : "")).slice(0, 50) : null;
};
for (const t of trouvees.filter((x) => x.peint)) {
  try {
    await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`)?.click(), vue);
    await page.waitForTimeout(800);
    await page.keyboard.press("Escape").catch(() => {});
    if (await page.evaluate(CALQUE)) continue;
    const ok = await page.evaluate((a) => { const el = document.querySelector(`[data-anker="${a}"]`); if (!el) return false; el.click(); return true; }, t.a);
    if (!ok) continue;
    await page.waitForTimeout(800);
    const c = await page.evaluate(CALQUE);
    if (c) console.log(`  → ${t.a} OUVRE ${c}`);
    await page.keyboard.press("Escape").catch(() => {});
  } catch { /* on passe */ }
}
await browser.close(); await server.close();
globalThis.__M3_ERGEBNIS = { fremd };
