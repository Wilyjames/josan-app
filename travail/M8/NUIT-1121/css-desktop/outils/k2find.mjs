import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:5195/?dev=dispo");
const b = page.getByRole("button").filter({ hasText: /^Administrator/ }).first(); await b.waitFor({ state: "visible", timeout: 120000 }); await b.click();
await page.waitForSelector("[data-anker^='menue-eintrag-']", { state: "attached" }); await page.waitForTimeout(2000);
await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-plan']").click()); await page.waitForTimeout(1500);
const n = await page.locator(".geld-banner .linkbtn").count(); console.log("liens", n);
for (let i = 0; i < Math.min(n, 14); i++) {
  const l = page.locator(".geld-banner .linkbtn").nth(i); const t = (await l.innerText().catch(() => "")).slice(0, 40);
  await l.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(700);
  const c = await page.evaluate(() => [...document.querySelectorAll(".k2-dayh .wchip")].map((e) => e.innerText.trim() + " " + getComputedStyle(e).backgroundColor));
  console.log(i, t, "→", JSON.stringify(c).slice(0, 300));
}
await br.close();
