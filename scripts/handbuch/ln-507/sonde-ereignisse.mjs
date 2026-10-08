import puppeteer from "puppeteer-core";
import process from "node:process";
import { nimmWennFrei, gib } from "../../v10/moteur/schleuse.mjs";
const BASE = "http://127.0.0.1:5268";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const MOI = `sonde3-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 600000 });
if (!j.genommen) process.exit(2);
process.on("exit", () => gib("CHROME", MOI, j.marke));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions"] });
const page = await browser.newPage();
await page.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
async function swipe(x, y, dy) { await page.touchscreen.touchStart(x, y); for (let i = 1; i <= 8; i++) await page.touchscreen.touchMove(x, y - (dy * i) / 8); await page.touchscreen.touchEnd(); await warte(500); }
const st = () => page.evaluate(() => document.scrollingElement.scrollTop);
const reset = async () => { await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.scrollingElement.scrollTop = 0; window.__ev = []; }); await warte(600); };
await page.goto(BASE + "/?dev=ma&mid=dorian-hellmann", { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForSelector('[data-anker="sakra-mappe-zu-oeffnen"]', { timeout: 90000 });
await warte(1500);
await page.evaluate(() => { const l = [...document.querySelectorAll('[data-anker="sakra-mappe-zu-oeffnen"]')]; (l.find((x) => x.classList.contains("btn-prim")) || l[0]).click(); });
await warte(2500);
await page.evaluate(() => {
  window.__ev = [];
  for (const t of ["touchstart", "touchmove", "touchend", "touchcancel", "pointerdown", "pointermove", "pointercancel", "pointerup"])
    window.addEventListener(t, (e) => { window.__ev.push(t + (e.defaultPrevented ? "!DP" : "") + (e.cancelable ? "" : "(nc)")); }, { capture: false, passive: true });
});
for (const [x, y] of [[195, 700], [40, 700], [330, 700], [195, 720], [195, 735], [195, 690], [195, 760]]) {
  await reset();
  const el = await page.evaluate((x, y) => { const e = document.elementFromPoint(x, y); const r = e.getBoundingClientRect(); return e.tagName.toLowerCase() + "." + String(e.className).split(" ")[0] + " '" + e.textContent.slice(0, 20) + "' box=" + Math.round(r.top) + ".." + Math.round(r.bottom) + " li=" + (e.closest("li") ? e.closest("li").dataset.dimension || e.closest("li").dataset.testid : "-"); }, x, y);
  const a = await st(); await swipe(x, y, 300); const b = await st();
  const ev = await page.evaluate(() => { const m = {}; for (const e of window.__ev) m[e] = (m[e] || 0) + 1; return JSON.stringify(m); });
  console.log(`(${x},${y}): ${a}->${b}  ${el}  ${ev}`);
}
// à y=700 sans toucher, une sélection ? un document.activeElement ?
await reset();
await page.touchscreen.touchStart(195, 700); await warte(50);
console.log("après touchStart: sel='" + await page.evaluate(() => String(getSelection()).slice(0, 30) + "' active=" + document.activeElement.tagName) );
await page.touchscreen.touchEnd();
await browser.close();
