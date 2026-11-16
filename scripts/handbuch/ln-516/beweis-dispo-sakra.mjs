// Preuve 516 au navigateur : la Disposition voit le Leistungsnachweis dérivé
// compté (« Ohne LN » tombe, la carte du Kasten le dit et l'ouvre, l'onglet
// Dateien le liste) ; la Sakra voit « Zur Unterschrift » et signe au pad.
// Monde : le harnais local (?dev=dispo, ?dev=ma), AUCUNE écriture en
// production. La copie de la KW 42 de la production est mesurée au banc
// (wortlaut-516-ln-aus-echten-daten.test.js) : le harnais ne la charge pas.
//   node scripts/handbuch/ln-516/beweis-dispo-sakra.mjs [--base http://127.0.0.1:5282]
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { nimmWennFrei, gib } from "../../v10/moteur/schleuse.mjs";
const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://127.0.0.1:5282");
const MID = arg("--mid", "arvid-brachfeld");
const OUT = resolve(ICI, "../../../docs/AUTOPILOT/LN-516");
mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const MOI = `dispo516-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 600000 });
if (!j.genommen) { console.error("Écluse CHROME non obtenue"); process.exit(2); }
process.on("exit", () => gib("CHROME", MOI, j.marke));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 240000,
  args: ["--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions", "--js-flags=--max-old-space-size=512"] });
const page = await browser.newPage();
const log = []; const sag = (s) => { console.log(s); log.push(s); };
const konsole = []; page.on("console", (m) => { const t = m.text(); if (/planFolger/i.test(t)) konsole.push(t.slice(0, 900)); });
const klick = (anker) => page.evaluate((a) => { const b = document.querySelector(`[data-anker="${a}"]`); if (!b) return false; b.click(); return true; }, anker);
const kpis = () => page.evaluate(() => [...document.querySelectorAll(".kpis .kpi, .kpis > *")].map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean));
try {
  // ---- la Disposition au bureau, 1280 x 900
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector(".pw-tile, [data-view]", { timeout: 90000 }).catch(() => {});
  const tiles = await page.$$(".pw-tile");
  if (tiles[0]) await tiles[0].evaluate((e) => e.click());
  await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
  await warte(12000);
  sag("console planFolger: " + JSON.stringify(konsole.slice(0, 4)));
  const okLn = await page.evaluate(() => { const b = document.querySelector('.side-grp-items [data-view="ln"]') || document.querySelector('[data-view="ln"]'); if (!b) return false; b.click(); return true; });
  sag("vue ln: " + okLn);
  await warte(4000);
  sag("KPI: " + JSON.stringify(await kpis()));
  sag("bandeau rouge: " + await page.evaluate(() => { const t = document.body.innerText; const m = t.match(/\d+ Schicht\(en\) OHNE Leistungsnachweis[^\n]*/); return m ? m[0] : "absent"; }));
  await page.screenshot({ path: resolve(OUT, "10-dispo-ln-kpi-1280.png") });
  const karten = await page.$$eval('[data-anker="ln.kasten.abgeleitet"]', (a) => a.map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 160)));
  sag("cartes « Leistungsnachweis abgeleitet »: " + karten.length + " " + JSON.stringify(karten.slice(0, 3)));
  const alt = await page.evaluate(() => (document.body.innerText.match(/Wartet auf den Leistungsnachweis des Sakra/g) || []).length);
  sag("cartes de l ancien modèle (« Wartet auf den Leistungsnachweis des Sakra »): " + alt);
  await page.evaluate(() => { const k = document.querySelector('[data-anker="ln.kasten.abgeleitet"]'); if (k) k.scrollIntoView({ block: "center", behavior: "instant" }); });
  await warte(600);
  await page.screenshot({ path: resolve(OUT, "11-dispo-ln-kasten-abgeleitet-1280.png") });
  const tab = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Dateien"); if (!b) return false; b.click(); return true; });
  sag("onglet Dateien: " + tab);
  await warte(1500);
  await page.evaluate(() => { const k = document.querySelector('[data-anker="ln.dateien.abgeleitet"]'); if (k) k.scrollIntoView({ block: "center", behavior: "instant" }); });
  await warte(500);
  sag("Dateien, dérivés: " + await page.evaluate(() => { const h = document.querySelector('[data-anker="ln.dateien.abgeleitet"]'); if (!h) return "absent"; const rows = []; let n = h.nextElementSibling; while (n && n.classList.contains("drow")) { rows.push(n.innerText.replace(/\s+/g, " ").slice(0, 120)); n = n.nextElementSibling; } return rows.length + " " + JSON.stringify(rows.slice(0, 4)); }));
  await page.screenshot({ path: resolve(OUT, "12-dispo-dateien-abgeleitet-1280.png") });
  // ---- la Sakra au téléphone, 390 x 844
  await page.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
  await page.goto(BASE + "/?dev=ma&mid=" + MID, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-anker="sakra-mappe-zu-oeffnen"]', { timeout: 90000 });
  await warte(1500);
  await page.evaluate(() => { const b = document.querySelector(".fl-skip"); if (b) b.click(); });
  await warte(800);
  const zu = await page.$$eval('[data-anker="sakra-mappe-zu-dokument"]', (a) => a.map((e) => e.getAttribute("data-vorlage") + " | " + e.textContent.replace(/\s+/g, " ").slice(0, 80)));
  sag("Sakra, zur Unterschrift: " + JSON.stringify(zu));
  await page.screenshot({ path: resolve(OUT, "20-sakra-zur-unterschrift-390.png") });
  await page.evaluate(() => { const l = [...document.querySelectorAll('[data-anker="sakra-mappe-zu-dokument"]')]; const ln = l.find((x) => /^LNW-/i.test(x.getAttribute("data-vorlage") || "")) || l[0]; const b = ln && ln.querySelector('[data-anker="sakra-mappe-zu-oeffnen"]'); if (b) b.click(); });
  await warte(3500);
  sag("Noch zu ergänzen: " + await page.evaluate(() => { const h = [...document.querySelectorAll("h4")].find((x) => /Noch zu ergänzen/.test(x.innerText)); return h ? h.innerText + " | " + (h.parentElement.innerText.replace(/\s+/g, " ").slice(0, 300)) : "absent"; }));
  await page.screenshot({ path: resolve(OUT, "21-sakra-dokument-390.png") });
  sag("lesen: " + await klick("dokument.unterschrift-lesen"));
  await warte(2500);
  await page.screenshot({ path: resolve(OUT, "22-sakra-leser-390.png") });
  sag("vom Leser unterschreiben: " + await klick("dokument.leser-unterschreiben"));
  await warte(1500);
  const pad = await page.$(".signatur-pad");
  sag("pad: " + !!pad);
  if (pad) {
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; const p = document.querySelector(".signatur-pad"); if (p) p.scrollIntoView({ block: "center", behavior: "instant" }); });
    await warte(1200);
    const r = await pad.boundingBox();
    await page.touchscreen.touchStart(r.x + 20, r.y + r.height * 0.6);
    for (let i = 1; i <= 20; i++) await page.touchscreen.touchMove(r.x + 20 + (r.width - 40) * i / 20, r.y + r.height * (0.6 + 0.25 * Math.sin(i / 2)));
    await page.touchscreen.touchEnd();
    await warte(400);
    await page.screenshot({ path: resolve(OUT, "23-sakra-pad-gezeichnet-390.png") });
    sag("speichern: " + await klick("dokument.unterschrift-speichern"));
    await warte(3000);
    sag("zone nach der Signatur: " + await page.evaluate(() => { const z = document.querySelector('[data-anker="dokument.unterschriften"]'); return z ? z.innerText.replace(/\s+/g, " ").slice(0, 300) : "absent"; }));
    await page.evaluate(() => { const z = document.querySelector('[data-anker="dokument.unterschriften"]'); if (z) z.scrollIntoView({ block: "start" }); });
    await warte(400);
    await page.screenshot({ path: resolve(OUT, "24-sakra-nach-signatur-390.png") });
  }
  // ---- retour chez la Disposition : la Schicht signée se dit « Unterschrieben »
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector(".pw-tile, [data-view]", { timeout: 90000 }).catch(() => {});
  const t2 = await page.$$(".pw-tile"); if (t2[0]) await t2[0].evaluate((e) => e.click());
  await warte(6000);
  await page.evaluate(() => { const b = document.querySelector('.side-grp-items [data-view="ln"]') || document.querySelector('[data-view="ln"]'); if (b) b.click(); });
  await warte(4000);
  sag("KPI nach der Signatur: " + JSON.stringify(await kpis()));
  sag("cartes unterschrieben: " + await page.evaluate(() => (document.body.innerText.match(/Leistungsnachweis abgeleitet · Version \d+ · Unterschrieben/g) || []).length));
  await page.screenshot({ path: resolve(OUT, "30-dispo-ln-nach-signatur-1280.png") });
} catch (e) { sag("ERREUR " + (e && e.stack || e)); }
writeFileSync(resolve(OUT, "beweis-516.log"), log.join("\n"));
await browser.close();
