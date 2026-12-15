// ============================================================
//  hotfix:chiffres_einsatz_1215 — captures du Wochenplan (Einsatzleitung) : prod d'aujourd'hui (clé AUS) / clé AN, même
//  monde factice. (Copie réduite de scripts/einsatz-ruhig-1215/captures.mjs ; carte : la prod du 15.12, ruhig AN.)
//  Horloge figée : mardi 15.12.2026, 14:30 Europe/Berlin. Aucune requête hors 127.0.0.1. Données inventées.
//  Mesures : les textes de la bande et des deux cartes, et la hauteur de la page avant le Wochenplan (en rem) :
//  la clé ne change que des valeurs et des libellés, pas la mise en page.
//  Usage : node scripts/chiffres-einsatz-1215/captures.mjs [sortie]   (défaut docs/captures/chiffres-einsatz-1215)
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.resolve(process.argv[2] || path.join(WURZEL, "docs/captures/chiffres-einsatz-1215"));
const basisKarte = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
delete basisKarte["rechte:menue_erst_nach_tabelle"];
const karteFuer = (an) => ({ ...basisKarte, "hotfix:einsatz_ruhig_1215": "an", "plan:nicht_gesendet_hinweis": "an", ...(an ? { "hotfix:chiffres_einsatz_1215": "an" } : {}) });

const kartePlugin = { name: "karte-banc", enforce: "pre", transform(code, id) {
  if (id.endsWith("/src/data/backendFlag.js")) return code + "\n;if(typeof window!=='undefined'&&window.__KARTE__)_readFromFuerBank(window.__KARTE__);\n";
  return null; } };
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, plugins: [kartePlugin] });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const HOEHE = { 390: 844, 1440: 900 };

async function oeffnen({ breite, dunkel, an }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: HOEHE[breite] }, timezoneId: "Europe/Berlin", locale: "de-DE", reducedMotion: "reduce", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date("2026-12-15T14:30:00+01:00") });
  await page.addInitScript((k) => { window.__KARTE__ = k; }, karteFuer(an));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(2500);
  const klick = (v) => page.evaluate((x) => { const b = document.querySelector(`.side [data-view="${x}"]`); if (b) b.click(); window.scrollTo(0, 0); }, v);
  await klick("lage"); await page.waitForTimeout(1200);
  await klick("plan"); await page.waitForTimeout(9000);
  await klick("lage"); await page.waitForTimeout(800);
  await klick("plan"); await page.waitForSelector("[data-anker=plan]", { timeout: 60000 }); await page.waitForTimeout(5000);
  if (dunkel) await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  await page.evaluate(() => { for (const b of document.querySelectorAll(".nbell-ruf-x")) try { b.click(); } catch { /* */ } window.scrollTo(0, 0); });
  await page.waitForTimeout(800);
  return { ctx, page };
}

const messen = (page) => page.evaluate(() => {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const top = (s) => { const e = document.querySelector(s); return e ? +((e.getBoundingClientRect().top + scrollY) / rem).toFixed(2) : null; };
  const text = (s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; };
  return { planTopRem: top("[data-anker=plan]"), abdeckung: text("[data-anker='zwilling.plan-abdeckung']"), ablauf: text("[data-anker='zwilling.plan-ablauf']"),
    band: text("[data-anker='zwilling.modul-band.stunden']"), nichtGesendet: text("[data-anker='plan.nicht-gesendet']"), pille: text(".conf-pill:not(button)"),
    sw: document.scrollingElement.scrollWidth, iw: innerWidth };
});

fs.mkdirSync(OUT, { recursive: true });
const zeilen = [];
for (const breite of [1440, 390]) for (const dunkel of [false, true]) {
  const name = `plan-${breite}-${dunkel ? "sombre" : "clair"}`;
  const z = { name };
  for (const an of [false, true]) {
    const { ctx, page } = await oeffnen({ breite, dunkel, an });
    await page.screenshot({ path: path.join(OUT, `${name}-${an ? "an" : "aus"}.png`) });
    z[an ? "an" : "aus"] = await messen(page);
    await ctx.close();
  }
  zeilen.push(z);
  console.log(name, JSON.stringify(z));
}
fs.writeFileSync(path.join(OUT, "mesures.json"), JSON.stringify({ fremd, zeilen }, null, 1));
console.log("fremd", fremd.length);
await browser.close(); await server.close();
