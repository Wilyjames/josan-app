// Mesure 507 : le défilement au téléphone, Heute, le document, le lecteur 475.
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
import { nimmWennFrei, gib } from "../../v10/moteur/schleuse.mjs";

const BASE = process.env.BASE || "http://127.0.0.1:5268";
const PHASE = process.argv[2] || "vorher";
const OUT = resolve("C:/Users/wilfr/AppData/Local/Temp/josan-507/docs/AUTOPILOT/LN-507", PHASE);
mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const MOI = `mess507-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 10 * 60000 });
if (!j.genommen) { console.error("CHROME occupée"); process.exit(2); }
process.on("exit", () => gib("CHROME", MOI, j.marke));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions", "--js-flags=--max-old-space-size=256"] });
const page = await browser.newPage();
await page.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
const log = [];
const sag = (s) => { console.log(s); log.push(s); };

async function swipe(x, y, dy) {
  // un glissé vertical au doigt, du bas vers le haut (dy > 0 : lire plus bas)
  await page.touchscreen.touchStart(x, y);
  for (let i = 1; i <= 8; i++) await page.touchscreen.touchMove(x, y - (dy * i) / 8);
  await page.touchscreen.touchEnd();
  await warte(400);
}
const scrollState = () => page.evaluate(() => {
  const se = document.scrollingElement;
  const k = (sel) => { const e = document.querySelector(sel); return e ? { st: e.scrollTop, sh: e.scrollHeight, ch: e.clientHeight } : null; };
  return { html: { st: se.scrollTop, sh: se.scrollHeight, ch: se.clientHeight, cls: document.documentElement.className },
    body: { st: document.body.scrollTop, ov: getComputedStyle(document.body).overflow },
    main: k("main") || k(".macontent") || k(".content") };
});
const ketten = (sel) => page.evaluate((sel) => {
  const e = document.querySelector(sel); if (!e) return "absent " + sel;
  const out = [];
  for (let p = e; p; p = p.parentElement) {
    const s = getComputedStyle(p);
    out.push(`${p.tagName.toLowerCase()}.${String(p.className).split(" ").slice(0, 2).join(".")} ov=${s.overflow}/${s.overflowY} h=${p.clientHeight}/${p.scrollHeight} ta=${s.touchAction} pe=${s.pointerEvents} pos=${s.position}`);
  }
  return out.join("\n   ");
}, sel);
async function messe(nom, sel = null) {
  const a = await scrollState();
  await swipe(195, 700, 500);
  const b = await scrollState();
  const r = `[${nom}] html ${a.html.st}->${b.html.st} (sh ${b.html.sh} ch ${b.html.ch}) cls='${b.html.cls}' body.ov=${b.body.ov} main ${a.main ? a.main.st + "->" + b.main.st + " sh " + b.main.sh + " ch " + b.main.ch : "aucun"}`;
  sag(r);
  if (sel) sag("   " + await ketten(sel));
  await page.screenshot({ path: resolve(OUT, nom + ".png") });
  // retour en haut
  await page.evaluate(() => { document.scrollingElement.scrollTop = 0; const m = document.querySelector("main, .macontent"); if (m) m.scrollTop = 0; });
}
const klick = (anker) => page.evaluate((a) => { const b = document.querySelector(`[data-anker="${a}"]`); if (!b) return false; b.click(); return true; }, anker);

try {
  await page.goto(BASE + "/?dev=ma&mid=dorian-hellmann", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-anker="sakra-mappe"], [data-anker^="ma-tab-"]', { timeout: 90000 });
  await warte(4000);
  await messe("01-heute", '[data-anker="sakra-mappe"]');
  const tabs = await page.$$eval('[data-anker^="ma-tab-"]', (a) => a.map((b) => b.getAttribute("data-anker")));
  sag("tabs: " + tabs.join(","));
  const plan = tabs.find((t) => /plan|woche/.test(t));
  if (plan) { await klick(plan); await warte(1500); await messe("02-plan"); await klick(tabs[0]); await warte(800); }
  // Zur Unterschrift
  const zu = await page.$$eval('[data-anker="sakra-mappe-zu-dokument"]', (a) => a.map((e) => e.getAttribute("data-vorlage") + " " + e.textContent.replace(/\s+/g, " ").slice(0, 80)));
  sag("zur Unterschrift: " + JSON.stringify(zu));
  const ok = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-anker="sakra-mappe-zu-oeffnen"]')].find((x) => x.classList.contains("btn-prim")) || document.querySelector('[data-anker="sakra-mappe-zu-oeffnen"]'); if (!b) return false; b.click(); return true; });
  sag("öffnen: " + ok);
  await warte(2500);
  await messe("03-dokument", '[data-anker="dokument.unterschrift-oeffnen"], [data-anker="ma-dokument"]');
  const ankers = await page.$$eval("[data-anker]", (a) => [...new Set(a.map((e) => e.getAttribute("data-anker")))].filter((x) => /unterschrift|lesen|pdf/.test(x)));
  sag("ankres: " + ankers.join(","));
  // ouvrir le lecteur
  let l = await klick("dokument.unterschrift-lesen");
  if (!l) l = await klick("dokument.pdf-ansicht.lesen");
  sag("lecteur ouvert par bouton: " + l);
  await warte(3000);
  const leser = await page.$('[data-anker="dokument.leser"]');
  sag("lecteur présent: " + !!leser);
  if (leser) {
    const info = async () => page.evaluate(() => { const v = document.querySelector('[data-anker="dokument.leser"]'); const bl = document.querySelector('[data-anker="dokument.leser-blatt"]'); const fl = document.querySelector('[data-anker="dokument.leser-flaeche"]'); return { skala: v.dataset.skala, zoom: v.dataset.zoom, scharf: v.dataset.scharf, seiten: v.dataset.seiten, blatt: bl ? bl.style.transform + " " + bl.style.width + " " + bl.style.height : null, fl: fl ? fl.clientWidth + "x" + fl.clientHeight + " scroll=" + Math.round(fl.scrollLeft) + "," + Math.round(fl.scrollTop) + " sw=" + fl.scrollWidth + " sh=" + fl.scrollHeight : null, cls: document.documentElement.className }; });
    sag("lecteur avant: " + JSON.stringify(await info()));
    sag("   " + await ketten('[data-anker="dokument.leser-blatt"]'));
    await page.screenshot({ path: resolve(OUT, "04-leser-offen.png") });
    // compte des rendus et mutations pendant 5 s
    await page.evaluate(() => { window.__mut = 0; window.__mo = new MutationObserver((ms) => { window.__mut += ms.length; }); window.__mo.observe(document.querySelector('[data-anker="dokument.leser"]'), { childList: true, subtree: true, attributes: true }); });
    const reqs = []; const onReq = (r) => reqs.push(r.url().slice(0, 80)); page.on("request", onReq);
    await warte(5000);
    page.off("request", onReq);
    sag("5 s au repos: mutations=" + await page.evaluate(() => window.__mut) + " requêtes=" + reqs.length + " " + JSON.stringify(reqs.slice(0, 5)));
    await swipe(195, 600, 300);
    sag("lecteur après swipe tactile 300px: " + JSON.stringify(await info()));
    await page.screenshot({ path: resolve(OUT, "05-leser-swipe.png") });
    await page.mouse.move(195, 500); await page.mouse.wheel({ deltaY: 300 }); await warte(500);
    sag("lecteur après molette 300: " + JSON.stringify(await info()));
    // glissé horizontal (feuille couchée à la hauteur de l écran)
    await page.touchscreen.touchStart(300, 500); for (let i = 1; i <= 8; i++) await page.touchscreen.touchMove(300 - 250 * i / 8, 500); await page.touchscreen.touchEnd(); await warte(500);
    sag("lecteur après swipe horizontal 250px: " + JSON.stringify(await info()));
    await page.screenshot({ path: resolve(OUT, "05b-leser-swipe-horizontal.png") });
    // plus, deux fois, puis glissé vertical
    await klick("dokument.leser-zoom-plus"); await warte(300); await klick("dokument.leser-zoom-plus"); await warte(600);
    sag("lecteur après deux fois plus: " + JSON.stringify(await info()));
    await swipe(195, 600, 300);
    sag("lecteur après swipe vertical 300px au zoom: " + JSON.stringify(await info()));
    await page.screenshot({ path: resolve(OUT, "05c-leser-zoom-swipe.png") });
    await klick("dokument.leser-zoom-breite"); await warte(600);
    sag("lecteur après Bildschirmbreite: " + JSON.stringify(await info()));
    // mutations pendant un swipe
    await page.evaluate(() => { window.__mut = 0; });
    await swipe(195, 600, 200);
    sag("mutations pendant un swipe: " + await page.evaluate(() => window.__mut));
    await klick("dokument.leser-schliessen");
    await warte(800);
    sag("après fermeture: cls='" + await page.evaluate(() => document.documentElement.className) + "' lecteur=" + !!(await page.$('[data-anker="dokument.leser"]')));
    await messe("06-dokument-nach-leser");
  }
  // le pad
  const pad = await klick("dokument.unterschrift-oeffnen");
  sag("pad ouvert: " + pad);
  await warte(1500);
  await messe("07-pad", ".signatur-pad");
} catch (e) { sag("ERREUR " + (e && e.stack || e)); }
writeFileSync(resolve(OUT, "mess.log"), log.join("\n"));
await browser.close();
