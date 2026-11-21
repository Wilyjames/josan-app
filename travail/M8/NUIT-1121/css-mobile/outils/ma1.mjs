import { browser, ouvrir, theme, fremd, MESSE } from "./balai.mjs";
import fs from "node:fs";
const out = process.argv[3] || "ma1"; fs.mkdirSync(out, { recursive: true });
const { page } = await ouvrir();
await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 });
await page.waitForTimeout(2500);
const all = {};
for (const tab of ["heute", "plan", "stunden", "chat", "tank", "material", "profil"]) {
  const b = page.locator(`[data-anker=ma-tab-${tab}]`);
  if (!(await b.count())) { all[tab] = "ABSENT"; continue; }
  await b.first().click(); await page.waitForTimeout(1500);
  for (const t of ["light", "dark"]) {
    await theme(page, t);
    all[tab + "/" + t] = await page.evaluate(MESSE);
    await page.screenshot({ path: `${out}/${tab}-${t}.png`, fullPage: true });
  }
}
fs.writeFileSync(`${out}/mesures.json`, JSON.stringify(all, null, 1));
for (const [k, v] of Object.entries(all)) console.log(k, typeof v === "string" ? v : `hScroll=${v.hScroll} petits=${v.petits.length} dehors=${v.dehors.length} coupes=${v.coupes.length} contraste=${v.contraste.length}`);
console.log("fremd", fremd.length);
await browser.close();
