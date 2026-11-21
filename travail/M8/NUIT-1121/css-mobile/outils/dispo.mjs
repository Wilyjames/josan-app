// Balayage des vues d'un profil Disposition à 390 px : node dispo.mjs "?dev=dispo&welt=komm" <out> <Profil>
import { browser, ouvrir, theme, fremd, MESSE, pixelKontrast } from "./balai.mjs";
import fs from "node:fs";
const [, , , out, profil] = process.argv; fs.mkdirSync(out, { recursive: true });
const { page } = await ouvrir();
page.on("dialog", (d) => d.dismiss().catch(() => {}));
const erreurs = []; page.on("pageerror", (e) => erreurs.push(String(e).slice(0, 160)));
await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(1500);
const vues = await page.evaluate(() => [...new Set([...document.querySelectorAll(".side [data-view]")].map((e) => e.dataset.view))]);
console.log(profil, "vues", vues.length, vues.join(","));
const tout = {};
for (const v of vues) {
  try {
    await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), v); await page.waitForTimeout(1800);
    const r = {};
    for (const t of (process.env.LEGER ? ["light"] : ["light", "dark"])) { await theme(page, t); const m = await page.evaluate(MESSE);
      const cand = process.env.LEGER ? [] : m.contraste.filter((c) => !c.dis).slice(0, 40);
      m.contraste = (await pixelKontrast(page, cand)).filter((c) => c.pix != null && c.pix < (c.px >= 24 || (c.px >= 18.66 && c.fw >= 700) ? 3 : 4.5));
      await page.evaluate(() => window.scrollTo(0, 0)); if (!process.env.LEGER) await page.screenshot({ path: `${out}/${v}-${t}.png`, fullPage: true }); r[t] = m; }
    await theme(page, "light"); tout[v] = r;
    console.log(v, `hS=${r.light.hScroll} dehors=${r.light.dehors.filter((d) => !d.clip).length}+${r.light.dehors.filter((d) => d.clip).length}clip petits=${r.light.petits.filter((p) => p.h < 43.5 || p.w < 43.5).length}/${r.light.petits.length} coupes=${r.light.coupes.length} E=${(r.light.ecrases||[]).length}`);
  } catch (e) { console.log("x", v, String(e).split("\n")[0].slice(0, 120)); }
}
fs.writeFileSync(`${out}/mesures.json`, JSON.stringify(tout, null, 1));
console.log("erreurs", erreurs.length, erreurs.slice(0, 3), "fremd", fremd.length);
await browser.close();
