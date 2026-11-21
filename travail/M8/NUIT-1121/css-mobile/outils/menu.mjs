import { browser, ouvrir, theme, MESSE, pixelKontrast } from "./balai.mjs";
import fs from "node:fs";
const out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
const { page } = await ouvrir();
page.on("dialog", (d) => d.dismiss().catch(() => {}));
const menu = async () => { await page.goto("http://127.0.0.1:5199/" + process.argv[2], { waitUntil: "domcontentloaded" }); await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 60000 }); await page.waitForTimeout(700); await page.addStyleTag({ content: ".wtoast,.toast{display:none!important}" }); await page.locator("[data-anker=ma-kopf-menu]").first().click(); await page.waitForTimeout(900); };
const ITEMS = () => { const sh = [...document.querySelectorAll(".mx-sheet.on")].pop(); return sh ? [...sh.querySelectorAll("button, a, [role=menuitem]")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.innerText.trim().replace(/\s+/g, " ").slice(0, 40)) : []; };
await menu(); const items = await page.evaluate(ITEMS); console.log("items", items.length, items.join(" | "));
const tout = {};
for (let i = 0; i < items.length && i < 30; i++) {
  if (/abmelden|schlie/i.test(items[i]) || !items[i]) continue;
  try { await menu(); const h = (await page.evaluateHandle((i) => { const sh = [...document.querySelectorAll(".mx-sheet.on")].pop(); return [...sh.querySelectorAll("button, a, [role=menuitem]")].filter((e) => e.getBoundingClientRect().width > 0)[i]; }, i)).asElement(); await h.click({ timeout: 3000 }); await page.waitForTimeout(1500);
    const r = {}; for (const t of ["light", "dark"]) { await theme(page, t); const m = await page.evaluate(MESSE); m.contraste = (await pixelKontrast(page, m.contraste.filter((c) => !c.dis).slice(0, 40))).filter((c) => c.pix != null && c.pix > 1.05 && c.pix < (c.px >= 24 || (c.px >= 18.66 && c.fw >= 700) ? 3 : 4.5)); m.couverts = []; await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: `${out}/m${String(i).padStart(2, "0")}-${t}.png`, fullPage: true }); r[t] = m; }
    tout["m" + i] = { nom: items[i], ...r }; console.log(i, items[i], `hS=${r.light.hScroll}/${r.dark.hScroll} dehors=${r.light.dehors.length} petits<44=${r.light.petits.filter((p) => p.w < 43.5 || p.h < 43.5).length} coupes=${r.light.coupes.filter((c) => (c.cw || c.ch) > 1).length} K=${r.light.contraste.length}/${r.dark.contraste.length}`);
  } catch (e) { console.log("x", i, items[i], String(e).split("\n")[0].slice(0, 100)); }
}
fs.writeFileSync(`${out}/mesures.json`, JSON.stringify(tout, null, 1));
await browser.close();
