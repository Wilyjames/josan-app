// sonde de travail (non commitée) : ancres visibles à l'écran d'un chapitre
import process from "node:process";
import { chromium } from "playwright";
import { alleKapitel } from "../../lib/tutorial/kapitel/index.js";
const ids = process.argv.slice(2);
const W = Number(process.env.W || 1280), H = Number(process.env.H || 800);
const b = await chromium.launch();
for (const id of ids) {
  const k = alleKapitel().find((x) => x.id === id);
  const ctx = await b.newContext({ viewport: { width: W, height: H }, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.addInitScript((a) => { sessionStorage.setItem("josan_demo", "1"); sessionStorage.setItem("josan_tutorial", JSON.stringify(a)); }, { profil: k.profil, kapitel: k.id, von: "demo" });
  await page.goto("http://localhost:5199/?dev=dispo", { waitUntil: "domcontentloaded" });
  await page.waitForSelector('[data-anker="tutorial.karte"]', { timeout: 30000 });
  await page.waitForTimeout(3500);
  const anker = await page.evaluate(() => {
    const m = new Map();
    for (const el of document.querySelectorAll("[data-anker]")) {
      const a = el.getAttribute("data-anker"); if (/^(tutorial\.|menue-|kopf)/.test(a)) continue;
      const r = el.getBoundingClientRect(); const vis = r.width > 0 && r.height > 0 && !el.closest("details:not([open])");
      const v = m.get(a) || { n: 0, vis: 0 }; v.n++; if (vis) v.vis++; m.set(a, v);
    }
    return [...m].map(([a, v]) => a + (v.n > 1 ? "×" + v.n : "") + (v.vis ? "" : "(caché)")).join("  ");
  });
  console.log("=== " + id + " [" + k.sicht + "] " + W + "px\n" + anker);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "/" + id + "-" + W + ".png", fullPage: false });
  await ctx.close();
}
await b.close();
