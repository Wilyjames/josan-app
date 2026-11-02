// Sonde 507 : qui bloque le toucher sur l'écran du document ?
import puppeteer from "puppeteer-core";
import process from "node:process";
import { nimmWennFrei, gib } from "../../v10/moteur/schleuse.mjs";

const BASE = process.env.BASE || "http://127.0.0.1:5268";
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const MOI = `sonde507-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 10 * 60000 });
if (!j.genommen) { console.error("CHROME occupée"); process.exit(2); }
process.on("exit", () => gib("CHROME", MOI, j.marke));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions", "--js-flags=--max-old-space-size=256"] });
const page = await browser.newPage();
await page.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
const cdp = await page.createCDPSession();
async function swipe(x, y, dy) {
  await page.touchscreen.touchStart(x, y);
  for (let i = 1; i <= 8; i++) await page.touchscreen.touchMove(x, y - (dy * i) / 8);
  await page.touchscreen.touchEnd();
  await warte(400);
}
const st = () => page.evaluate(() => document.scrollingElement.scrollTop);
async function listeners(expr) {
  const { result } = await cdp.send("Runtime.evaluate", { expression: expr });
  if (!result.objectId) return "n/a";
  const { listeners } = await cdp.send("DOMDebugger.getEventListeners", { objectId: result.objectId });
  return listeners.filter((l) => /touch|pointer|wheel|scroll/.test(l.type)).map((l) => `${l.type}${l.passive ? "(passif)" : "(NON passif)"}${l.useCapture ? "(capture)" : ""}`).join(", ") || "aucun";
}
try {
  await page.goto(BASE + "/?dev=ma&mid=dorian-hellmann", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-anker="sakra-mappe"]', { timeout: 90000 });
  await warte(4000);
  console.log("window:", await listeners("window"), "| document:", await listeners("document"), "| body:", await listeners("document.body"));
  await page.waitForSelector('[data-anker="sakra-mappe-zu-oeffnen"]', { timeout: 60000 }); await page.evaluate(() => { const l = [...document.querySelectorAll('[data-anker="sakra-mappe-zu-oeffnen"]')]; (l.find((x) => x.classList.contains("btn-prim")) || l[0]).click(); });
  await warte(2500);
  console.log("--- écran du document");
  console.log("window:", await listeners("window"), "| document:", await listeners("document"), "| body:", await listeners("document.body"));
  for (const y of [150, 300, 450, 600, 750]) {
    const el = await page.evaluate((y) => { const e = document.elementFromPoint(195, y); const out = []; for (let p = e; p && p !== document.body; p = p.parentElement) out.push(p.tagName.toLowerCase() + (p.className && typeof p.className === "string" ? "." + p.className.split(" ")[0] : "") + (p.dataset.anker ? "[" + p.dataset.anker + "]" : "")); return out.join(" < "); }, y);
    const a = await st(); await swipe(195, y, 300); const b = await st();
    console.log(`y=${y}: ${a}->${b}  ${el}`);
    await page.evaluate(() => { document.scrollingElement.scrollTop = 0; });
  }
  // les écouteurs des ancêtres au point 700
  const chain = await page.evaluate(() => { const e = document.elementFromPoint(195, 700); const out = []; let i = 0; for (let p = e; p && p !== document.documentElement; p = p.parentElement) { p.setAttribute("data-s507", String(i)); out.push(i); i++; } return out; });
  for (const i of chain) {
    const l = await listeners(`document.querySelector('[data-s507="${i}"]')`);
    const n = await page.evaluate((i) => { const p = document.querySelector(`[data-s507="${i}"]`); return p.tagName.toLowerCase() + "." + String(p.className).split(" ").slice(0, 2).join("."); }, i);
    if (l !== "aucun") console.log(`  ${n}: ${l}`);
  }
  // molette et scrollTo marchent-ils ?
  await page.mouse.move(195, 500); await page.mouse.wheel({ deltaY: 400 }); await warte(400);
  console.log("molette: " + await st());
  await page.evaluate(() => window.scrollTo(0, 600)); await warte(200);
  console.log("scrollTo(600): " + await st());
  // le react root : un handler touchmove preventDefault ?
  console.log("root:", await listeners("document.getElementById('root')"));
} catch (e) { console.log("ERREUR " + (e && e.stack || e)); }
await browser.close();
