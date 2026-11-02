import puppeteer from "puppeteer-core";
import process from "node:process";
import { nimmWennFrei, gib } from "../../v10/moteur/schleuse.mjs";
const BASE = "http://127.0.0.1:5268";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const MOI = `sonde2-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 600000 });
if (!j.genommen) process.exit(2);
process.on("exit", () => gib("CHROME", MOI, j.marke));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions"] });
const page = await browser.newPage();
await page.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
async function swipe(x, y, dy) { await page.touchscreen.touchStart(x, y); for (let i = 1; i <= 8; i++) await page.touchscreen.touchMove(x, y - (dy * i) / 8); await page.touchscreen.touchEnd(); await warte(500); }
const st = () => page.evaluate(() => document.scrollingElement.scrollTop);
const reset = async () => { await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.scrollingElement.scrollTop = 0; }); await warte(600); };
async function serie(nom) {
  for (const y of [500, 600, 650, 700, 750, 800]) {
    await reset();
    const el = await page.evaluate((y) => { const es = document.elementsFromPoint(195, y).slice(0, 3); return es.map((p) => p.tagName.toLowerCase() + (typeof p.className === "string" && p.className ? "." + p.className.split(" ")[0] : "") + (p.dataset.anker ? "[" + p.dataset.anker + "]" : "") + " ta=" + getComputedStyle(p).touchAction + " pos=" + getComputedStyle(p).position).join(" | "); }, y);
    const a = await st(); await swipe(195, y, 300); const b = await st();
    console.log(`${nom} y=${y}: ${a}->${b}  ${el}`);
  }
}
await page.goto(BASE + "/?dev=ma&mid=dorian-hellmann", { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForSelector('[data-anker="sakra-mappe-zu-oeffnen"]', { timeout: 90000 });
await warte(1500);
await serie("heute");
await page.evaluate(() => { const l = [...document.querySelectorAll('[data-anker="sakra-mappe-zu-oeffnen"]')]; (l.find((x) => x.classList.contains("btn-prim")) || l[0]).click(); });
await warte(2500);
await serie("dokument");
console.log(await page.evaluate(() => { const m = document.querySelector(".mobbar, [data-anker*=mobbar]"); if (!m) return "pas de mobbar"; const r = m.getBoundingClientRect(); return "mobbar " + m.className + " top=" + r.top + " h=" + r.height + " pos=" + getComputedStyle(m).position; }));
await browser.close();
