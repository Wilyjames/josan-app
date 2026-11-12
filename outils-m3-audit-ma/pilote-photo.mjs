// M3.audit-ma — PHOTO + couleurs réellement peintes, pour la vérification à l'œil (non commité).
// Lancé PAR VITEST seulement (décision A …1mqz), par scripts/m3-css/instrument.test.js.
import { pruefe, abriter, weltPruefen, maMid } from "./abri.mjs";
if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest — passe par scripts/m3-css/instrument.test.js (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;
import { createServer } from "vite"; import { chromium } from "playwright"; import fs from "node:fs";
const LISTE = JSON.parse(fs.readFileSync(ARGV[2], "utf8")); const DOSSIER = ARGV[3];
const SEL = '.macontent button, .macontent [role="button"], .macontent a[href], .mx-main button, header button';
const CHERCHE = ([sel, anker, klasse, texte]) => {
  const vu = (e) => e && e.getClientRects().length && !e.disabled;
  if (anker) { const e = document.querySelector(`[data-anker="${anker}"]`); return vu(e) ? e : null; }
  const l = [...document.querySelectorAll(klasse ? klasse + ", " + sel : sel)].filter((e) => vu(e) && !e.closest('[data-anker="ma-tabbar"], .mx-side, .mx-tabbar'));
  return (klasse ? l.find((e) => e.matches(klasse)) : null) || l.find((e) => ((e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) || e.getAttribute("aria-label") || e.getAttribute("title") || "") === texte) || null;
};
const fremd = []; const out = {};
const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
for (const m of LISTE) {
  const ctx = await browser.newContext({ hasTouch: m.breite <= 1180, viewport: { width: m.breite, height: m.breite < 500 ? 780 : 900 }, colorScheme: m.theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* refusé */ } }, m.theme === "dunkel");
  await abriter(ctx, fremd);
  const page = await ctx.newPage(); page.setDefaultTimeout(30000);
  await page.goto(basis + "/?dev=ma&mid=" + maMid() + "&welt=ma"); await weltPruefen(page);
  await page.waitForSelector('[data-anker^="ma-tab-"]', { state: "attached", timeout: 120000 }); await page.waitForTimeout(1500);
  await page.evaluate((v) => document.querySelector(`[data-anker="ma-tab-${v}"]`)?.click(), m.tab);
  await page.waitForTimeout(1100);
  const args = [SEL, m.anker || "", m.klasse || "", m.texte || "", CHERCHE.toString()];
  if (m.anker || m.klasse || m.texte) {
    for (let i = 0; i < 12; i++) { if (await page.evaluate((a) => !!(0, eval)("(" + a[4] + ")")([a[0], a[1], a[2], a[3]]), args)) break; await page.waitForTimeout(500); }
    await page.evaluate((a) => { const e = (0, eval)("(" + a[4] + ")")([a[0], a[1], a[2], a[3]]); if (e) e.click(); }, args);
    await page.waitForTimeout(1400);
  }
  out[m.nom] = await page.evaluate((sels) => {
    const r = {};
    for (const s of sels) { const e = document.querySelector(s); if (!e) { r[s] = null; continue; }
      const cs = getComputedStyle(e); const b = e.getBoundingClientRect();
      r[s] = { color: cs.color, bg: cs.backgroundColor, fs: cs.fontSize, fw: cs.fontWeight, wh: Math.round(b.width) + "x" + Math.round(b.height), vu: !!e.getClientRects().length }; }
    r.__bandeau = [...document.querySelectorAll("div")].some((e) => /Testumgebung/.test(e.getAttribute("aria-label") || "")) ? "PRÉSENT" : "absent";
    return r;
  }, m.sels || []);
  await page.screenshot({ path: `${DOSSIER}/${m.nom}.png` });
  await ctx.close();
}
fs.writeFileSync(`${DOSSIER}/photos-v2.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
await browser.close(); await server.close();
globalThis.__M3_ERGEBNIS = { fremd: fremd.slice() };
