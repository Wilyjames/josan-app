// ============================================================
//  C2-PS-KONZEPT-T5 · 22.12.2026 — app montée + CAPTURES Chromium (clé planspiel:konzept_versuche_wenn_1222 AUS puis AN).
//  Même montage que scripts/planspiel-pilot-pult-1221/pilot-390.mjs : vite local 127.0.0.1, toute requête hors 127.0.0.1 coupée,
//  paie servie par son nom seulement, jamais le site prod, rien écrit. Scène szene/versuche.html (DONNÉES INVENTÉES).
//  Parcours : chefin › maison « LN-Management » › Einstellen › Vertretung › une valeur › Probe › onglet « Was wäre, wenn? ».
//  Usage : node scripts/planspiel-versuche-wenn-1222/versuche-cap.mjs [--tz=Europe/Berlin] [--breite=390|1280]
//  Sortie : docs/plan-1217/compte2/captures-versuche-wenn-1222/<id>.jpg + texte.json
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const DEPOT = path.resolve(HIER, "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const TZ = typeof ARG.tz === "string" ? ARG.tz : "Europe/Berlin";
const BREITE = Number(ARG.breite) || 390;
const AUS = path.join(DEPOT, "docs/plan-1217/compte2/captures-versuche-wenn-1222");
const SZENE = "scripts/planspiel-versuche-wenn-1222/szene/versuche.html";
const KEY = "planspiel:konzept_versuche_wenn_1222", P1 = "planspiel:wenn_simulation_1221";
const ELEMENT = "prof.lnb", ZEILE = "profil.lnb.vertretung";

async function oeffnen(browser, query) {
  const ctx = await browser.newContext({ viewport: { width: BREITE, height: BREITE < 600 ? 844 : 900 }, colorScheme: "light", timezoneId: TZ, locale: "de-DE", deviceScaleFactor: 2, ...(BREITE < 600 ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage(); const fehler = [];
  page.on("pageerror", (e) => fehler.push(e.message.slice(0, 200)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto(`${basis}/${SZENE}?${query}`, { timeout: 180000 });
  await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
  await page.waitForTimeout(2500);
  const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click(); await page.waitForTimeout(200); }
  return { ctx, page, fehler };
}

async function probe(page) {
  await page.evaluate((id) => window.PL.blatt.oeffnen(id, "stellen"), ELEMENT);
  await page.waitForSelector("[data-einstellen]", { timeout: 60000 });
  const zeile = await page.$(`[data-einstellen] [data-key="${ZEILE}"]`) || (await page.$$("[data-einstellen] button")).find(Boolean);
  const texte = await page.$$eval("[data-einstellen] button", (b) => b.map((x) => `${x.getAttribute("data-key") || ""}|${x.textContent.trim().slice(0, 60)}`));
  if (!(await page.$(`[data-einstellen] [data-key="${ZEILE}"]`))) {
    const k = await page.$$("[data-einstellen] button"); let gefunden = null;
    for (const b of k) if (/Vertretung/i.test(await b.textContent())) { gefunden = b; break; }
    if (!gefunden) throw new Error(`Zeile Vertretung introuvable : ${JSON.stringify(texte)}`);
    await gefunden.click();
  } else await zeile.click();
  await page.waitForSelector("[data-probe]", { timeout: 30000 });
  const werte = await page.$$('[data-einstellen] [aria-label="Auswahl"] button:not([disabled])[aria-pressed="false"], [data-einstellen] [aria-label="Wert"] button:not([disabled])');
  if (!werte.length) throw new Error(`aucune valeur à choisir : ${await page.$eval("[data-einstellen]", (e) => e.innerText.slice(0, 400))}`);
  await werte[werte.length - 1].click();
  await page.click("[data-probe]");
  await page.waitForSelector("[data-probe-satz]", { timeout: 30000 });
  return page.$eval("[data-probe-satz]", (e) => e.textContent);
}

async function wenn(page) {
  await page.evaluate(() => window.PL.blatt.schliessen());
  const k = await page.$('[data-frage="wenn"]');
  if (k) await k.click(); else throw new Error("bouton « Wenn? » introuvable");
  await page.waitForSelector(".pl-wenn-sim, [data-wenn-sim]", { timeout: 60000 });
  await page.waitForTimeout(2500);
}

const { paieAttrappe } = await import(path.join(DEPOT, "scripts/paie-attrappe/vite-plugin.mjs"));
const server = await createServer({ root: DEPOT, plugins: [paieAttrappe()], configFile: path.join(DEPOT, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
fs.mkdirSync(AUS, { recursive: true });
const TEXT = {}; let rot = 0;
const suffix = `${BREITE}-${TZ === "UTC" ? "utc" : "berlin"}`;
try {
  for (const [id, query] of [["aus", `p=chefin&alle=1&an=${P1}`], ["an", `p=chefin&alle=1&an=${P1},${KEY}`]]) {
    const { ctx, page, fehler } = await oeffnen(browser, query);
    const satz = await probe(page);
    await page.screenshot({ path: path.join(AUS, `${id}-1-einstellen-probe-${suffix}.jpg`), quality: 80 });
    await wenn(page);
    const tiroir = await page.evaluate(() => { const v = document.querySelector("[data-planspiel-versuche]"); return { versuche: v ? v.innerText : null, anzahl: v ? v.getAttribute("data-anzahl") : null, sim: !!document.querySelector("[data-planspiel-wenn-sim]") }; });
    const stadt = await page.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 svg text, .ps1215 svg tspan")].map((t) => t.textContent.trim()).filter((t) => /^Probe:/.test(t)))]);
    const diag = await page.evaluate(() => { const K = window.PL.karte; const A = window.PL_APP; let g = null; try { g = A.versucheWenn ? A.versucheWenn.gruppen().map((x) => x.versuch.element) : null; } catch (e) { g = String(e); }
      return { ort: K.ortVon("prof.lnb"), elemente: g, chip: (() => { const n = [...document.querySelectorAll(".ps1215 [data-o]")].find((x) => x.getAttribute("data-o") === "prof.lnb"); return n ? n.textContent.slice(0, 200) : null; })() }; });
    const quer = await page.evaluate(() => { const r = document.scrollingElement; return r.scrollWidth > r.clientWidth + 1; });
    for (let i = 0; i < 3; i++) { await page.evaluate(() => document.querySelector(".ps1215").scrollIntoView({ block: "start" })); await page.waitForTimeout(600); }
    await page.screenshot({ path: path.join(AUS, `${id}-2-wenn-${suffix}.jpg`), quality: 80 });
    const box = await page.$("[data-planspiel-versuche]");
    if (box) await box.screenshot({ path: path.join(AUS, `${id}-3-wenn-block-${suffix}.jpg`), quality: 85 });
    TEXT[id] = { satz, tiroir, stadt, diag, querScroll: quer, fehler };
    if (fehler.length) rot++;
    if (id === "aus" && (tiroir.versuche !== null || /Gemerkt/.test(satz) || stadt.length)) rot++;
    if (id === "an" && (tiroir.anzahl !== "1" || !/Gemerkt/.test(satz) || !stadt.length || !tiroir.sim)) rot++;
    await ctx.close();
  }
} finally { await browser.close(); await server.close(); }
fs.writeFileSync(path.join(AUS, `texte-${suffix}.json`), JSON.stringify(TEXT, null, 2));
console.log(JSON.stringify(TEXT, null, 2)); console.log(rot ? `ROUGE ${rot}` : "VERT"); process.exit(rot ? 1 : 0);
