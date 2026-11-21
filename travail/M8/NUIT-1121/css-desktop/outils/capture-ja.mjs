// capture-ja.mjs <basis> <aus> : Assistenz › Josan-Assistent (Administrator) à 1280 × 800, le coin bas-droit (barre de saisie + bouton flottant), clair + sombre.
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const [basis, aus] = process.argv.slice(2); if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(basis)) process.exit(2);
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
const page = await ctx.newPage();
await page.goto(basis + "/?dev=dispo");
const b = page.getByRole("button").filter({ hasText: /^Administrator/ }).first(); await b.waitFor({ state: "visible", timeout: 120000 }); await b.click();
await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }); await page.waitForTimeout(2000);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; } .toast, .toasts { display: none !important; }" });
await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-assistent']").click()); await page.waitForSelector(".ja-gross .ja-eingabe .ja-btn-stark"); await page.waitForTimeout(900);
for (const [t, n] of [["light", "clair"], ["dark", "sombre"]]) { await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t); await page.waitForTimeout(300); await page.screenshot({ path: `${aus}-${n}.png`, clip: { x: 760, y: 700, width: 520, height: 100 } }); console.log(`${aus}-${n}.png`); }
await br.close();
