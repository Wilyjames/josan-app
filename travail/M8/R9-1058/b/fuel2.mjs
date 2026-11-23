import { start, seite, geh } from "./lib.mjs"; import fs from "node:fs";
const [W, OUT, CARTE] = process.argv.slice(2); const prod = JSON.parse(fs.readFileSync(CARTE, "utf8")); const an = { ...prod, "ui:entete_alle_1123": "an" };
const env = await start(W); const res = {};
const mess = (page) => page.evaluate(() => { const band = document.querySelector("section.zentrale"), r = document.querySelector("[data-anker=fuel]");
  const inp = [...r.querySelectorAll("input")].find((e) => e.getBoundingClientRect().height > 0); const ks = document.querySelector(".ks-ansicht");
  return { bandUnten: Math.round(band.getBoundingClientRect().bottom), sucheTop: inp ? Math.round(inp.closest("div").getBoundingClientRect().top) : null, ksAnsichtH: ks ? Math.round(ks.getBoundingClientRect().height) : 0,
    vorInhalt: inp ? Math.round(inp.closest("div").getBoundingClientRect().top - band.getBoundingClientRect().top) : null }; });
for (const [m, k] of [["AUS", prod], ["AN", an]]) for (const [w, h] of [[2560, 1080], [390, 844]]) {
  const { ctx, page } = await seite(env, w, h, "Kraftstoff", k); await geh(page, "fuel");
  const o = { leitstand: await mess(page) };
  await page.evaluate(() => { window.__schreib = []; window.__mess = true; });
  if (m === "AUS") { await page.locator(".ks-ansicht button").nth(1).click(); await page.waitForTimeout(2000); await page.locator(".ks-ansicht button").nth(0).click(); }
  else { await page.locator("[data-anker='zentrale.kraftstoff.auswertung']").click(); await page.waitForTimeout(2000); o.auswertung = await mess(page); await page.locator("[data-anker='zentrale.kraftstoff.eingang']").click(); }
  await page.waitForTimeout(2000);
  o.hinUndZurueckSchreib = [...new Set(await page.evaluate(() => window.__schreib))];
  res[`${m}-${w}`] = o; await ctx.close();
}
fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res)); console.log("blockiert", env.blockiert);
await env.browser.close(); await env.server.close(); process.exit(0);
