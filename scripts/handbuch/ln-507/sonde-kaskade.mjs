import puppeteer from "puppeteer-core";
import process from "node:process";
import { nimmWennFrei, gib } from "../../v10/moteur/schleuse.mjs";
const BASE = "http://127.0.0.1:5268";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const MOI = `sonde4-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 600000 });
if (!j.genommen) process.exit(2);
process.on("exit", () => gib("CHROME", MOI, j.marke));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions"] });
const page = await browser.newPage();
await page.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
await page.goto(BASE + "/?dev=ma&mid=dorian-hellmann", { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForSelector('[data-anker="sakra-mappe-zu-oeffnen"]', { timeout: 90000 });
await warte(1500);
await page.evaluate(() => { const l = [...document.querySelectorAll('[data-anker="sakra-mappe-zu-oeffnen"]')]; (l.find((x) => x.classList.contains("btn-prim")) || l[0]).click(); });
await warte(2500);
console.log(await page.evaluate(() => {
  const e = document.elementFromPoint(195, 700); const out = [];
  for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); out.push(`${p.tagName.toLowerCase()}.${String(p.className).split(" ").slice(0,2).join(".")} ov=${s.overflowX}/${s.overflowY} osb=${s.overscrollBehaviorX}/${s.overscrollBehaviorY} ta=${s.touchAction} h=${p.clientHeight}/${p.scrollHeight} w=${p.clientWidth}/${p.scrollWidth} disp=${s.display} mh=${s.maxHeight}`); }
  return out.join("\n");
}));
// qui a défilé ? écouter scroll en capture
await page.evaluate(() => { window.__sc = []; document.addEventListener("scroll", (e) => { const t = e.target; window.__sc.push(t === document ? "document" : t.tagName.toLowerCase() + "." + String(t.className).split(" ")[0] + " st=" + t.scrollTop + " sl=" + t.scrollLeft); }, true); });
await page.touchscreen.touchStart(195, 700); for (let i = 1; i <= 8; i++) await page.touchscreen.touchMove(195, 700 - 300 * i / 8); await page.touchscreen.touchEnd(); await warte(500);
console.log("scroll events: " + JSON.stringify(await page.evaluate(() => window.__sc.slice(0, 10))));
await browser.close();
