import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: +(process.argv[3] || 1280), height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:5195/?dev=ma&mid=arvid-brachfeld", { waitUntil: "domcontentloaded" });
const sp = page.getByText("Später einrichten", { exact: false }).first(); await sp.waitFor({ timeout: 120000 }).catch(() => {});
if (await sp.isVisible().catch(() => false)) { await sp.click(); await page.waitForTimeout(1500); }
await page.locator(".maapp").first().waitFor({ timeout: 60000 }); await page.waitForTimeout(2000);
const klick = (t) => page.evaluate((t) => { const e = [...document.querySelectorAll("nav button")].find((e) => (e.innerText || "").trim() === t); if (e) e.click(); return !!e; }, t);
console.log(await klick("Team")); await page.waitForTimeout(1500);
console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("nav, aside, .maapp > *, .maapp > * > *")].slice(0, 30).map((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return [e.tagName + "." + String(e.className).slice(0, 60), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), s.position, s.display, s.zIndex].join("|"); })), null, 1));
await page.screenshot({ path: process.argv[2] });
await br.close();
