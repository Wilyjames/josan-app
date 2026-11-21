import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const B = "http://127.0.0.1:5195";
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR", String(e).slice(0, 200)));
await page.goto(B + "/?dev=dispo", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(15000);
console.log(await page.evaluate(() => document.body.innerText.slice(0, 600)));
console.log(await page.evaluate(() => [...document.querySelectorAll("button")].slice(0, 40).map((b) => b.innerText.replace(/\s+/g, " ").slice(0, 30) + "|" + (b.dataset.anker || ""))));
await page.screenshot({ path: "/tmp/claude-0/-home-user-josan-app/5c739473-cee6-5a5e-ac3d-c3eaf2d30827/scratchpad/p1.png" });
const prof = page.getByRole("button").filter({ hasText: "Administrator" }).first();
if (await prof.isVisible().catch(() => false)) { await prof.click(); await page.waitForTimeout(4000); }
console.log(await page.evaluate(() => [...document.querySelectorAll("[data-anker^='menue-eintrag-']")].map((b) => b.dataset.view + ":" + b.innerText.replace(/\s+/g, " ").slice(0, 24) + (b.dataset.zentrale ? "@" + b.dataset.zentrale : "") + (b.offsetParent ? "" : "(h)"))));
console.log(await page.evaluate(() => Object.keys(localStorage).join(",")));
await page.screenshot({ path: "/tmp/claude-0/-home-user-josan-app/5c739473-cee6-5a5e-ac3d-c3eaf2d30827/scratchpad/p2.png" });
await br.close();
