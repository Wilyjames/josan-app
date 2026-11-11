// HOTFIX LN-ZEITRAUM · 11.11.2026 — sonde Playwright LOCALE (127.0.0.1) du
// réglage « LN-Zeitraum » : LN-Management › LNW-Vorbereitung › Baustelle, au
// bureau (1280×900) et au téléphone (390×844, toucher). Démo (?dev=dispo),
// réseau bloqué hors 127.0.0.1. Rend les mesures brutes + captures.
//   node scripts/hotfix/ln-zeitraum-sonde.cjs [--base http://127.0.0.1:5275] [--out dossier]
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://127.0.0.1:5275");
const OUT = arg("--out", path.resolve(__dirname, "../../docs/hotfix/ln-zeitraum-1111"));
fs.mkdirSync(OUT, { recursive: true });
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const ergebnis = { erzeugtAm: new Date().toISOString(), base: BASE, schritte: [], fremdeAnfragen: [] };
const notiere = (name, w) => { ergebnis.schritte.push({ name, ...w }); console.log(name, JSON.stringify(w).slice(0, 900)); };

async function tippe(loc, mobil) { if (mobil) await loc.tap(); else await loc.click(); }

async function lauf(browser, { name, viewport, mobil }) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, hasTouch: !!mobil, isMobile: !!mobil });
  await ctx.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return route.continue();
    ergebnis.fremdeAnfragen.push(u.hostname);
    return route.abort();
  });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e.message || e)));
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 180000 });
  await page.waitForSelector(".pw-tile, [data-view]", { timeout: 180000 }).catch(() => {});
  await warte(1500);
  const tiles = await page.$$eval(".pw-tile", (a) => a.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()));
  const idx = tiles.findIndex((t) => /LN.Management/i.test(t));
  if (idx >= 0) await (await page.$$(".pw-tile"))[idx].evaluate((e) => e.click());
  await page.waitForSelector("[data-view]", { timeout: 60000 }).catch(() => {});
  await warte(1200);
  await page.evaluate(() => { const b = document.querySelector('[data-view="ln"]'); if (b) b.click(); });
  await warte(1500);
  const onglet = await page.evaluate(async () => {
    for (let i = 0; i < 60; i++) {
      const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "LNW-Vorbereitung");
      if (b) { b.click(); return true; }
      await new Promise((r) => setTimeout(r, 300));
    }
    return false;
  });
  await warte(1200);
  const wahl = page.locator("[data-anker='lnw.baustelle-waehlen']");
  await wahl.scrollIntoViewIfNeeded();
  await tippe(wahl, mobil);
  await warte(600);
  const zeilen = page.locator(".jw-zeile");
  const n = await zeilen.count();
  if (n > 1) await tippe(zeilen.nth(1), mobil);
  await warte(1500);
  const panel = page.locator("[data-testid='lnz-einstellung']");
  const da = await panel.count();
  const anzahl = () => page.locator("[data-testid='lnz-anzahl']").innerText();
  const perioden = () => page.locator(".lnwv-perioden > *").count();
  let vorher = null, nachher = null, nachSpeichern = null, overflow = null, zurueck = null;
  if (da) {
    vorher = { anzahl: await anzahl(), perioden: await perioden() };
    await panel.scrollIntoViewIfNeeded();
    const art = page.locator("[data-anker='lnw.ln-zeitraum-art']");
    const knopf = page.locator("[data-testid='lnz-speichern']");
    await tippe(art, mobil);
    await warte(500);
    const tagZeile = page.locator(".jw-zeile", { hasText: "Je Tag" }).first();
    if (await tagZeile.count()) await tippe(tagZeile, mobil);
    await warte(800);
    nachher = { anzahl: await anzahl(), speichernAktiv: await knopf.isEnabled().catch(() => null) };
    if (await knopf.count() && await knopf.isEnabled()) await tippe(knopf, mobil);
    await warte(2500);
    nachSpeichern = { anzahl: await anzahl(), perioden: await perioden(), wert: await art.innerText().catch(() => null) };
    overflow = await page.evaluate(() => {
      const e = document.querySelector("[data-testid='lnz-einstellung']");
      const r = e ? e.getBoundingClientRect() : null;
      return { scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, panelRect: r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] : null };
    });
    await panel.screenshot({ path: path.join(OUT, `sonde-${name}.png`) }).catch(() => {});
    // Retour à « Standard » : la démo reste comme avant.
    await tippe(art, mobil);
    await warte(400);
    const std = page.locator(".jw-zeile", { hasText: "Standard (wie bisher)" }).first();
    if (await std.count()) await tippe(std, mobil);
    await warte(400);
    if (await knopf.isEnabled().catch(() => false)) await tippe(knopf, mobil);
    await warte(1500);
    zurueck = { anzahl: await anzahl(), perioden: await perioden() };
  }
  notiere(name, { onglet, baustellen: n, panel: da, vorher, nachher, nachSpeichern, zurueck, overflow, fehler: fehler.slice(0, 5) });
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await lauf(browser, { name: "bureau", viewport: { width: 1280, height: 900 } });
    await lauf(browser, { name: "telephone", viewport: { width: 390, height: 844 }, mobil: true });
  } finally { await browser.close(); }
  ergebnis.fremdeAnfragen = [...new Set(ergebnis.fremdeAnfragen)];
  fs.writeFileSync(path.join(OUT, "sonde.json"), JSON.stringify(ergebnis, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
