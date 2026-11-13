// sonde de travail (non commitée) : joue un chapitre, liste à chaque étape les ancres visibles (FILTER=regex)
import process from "node:process";
import { chromium } from "playwright";
import { alleKapitel } from "../../lib/tutorial/kapitel/index.js";
const ids = process.argv.slice(2);
const W = Number(process.env.W || 1280), H = Number(process.env.H || 800), F = process.env.FILTER || ".";
const b = await chromium.launch();
for (const id of ids) {
  const k = alleKapitel().find((x) => x.id === id);
  const ctx = await b.newContext({ viewport: { width: W, height: H }, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.addInitScript((a) => { sessionStorage.setItem("josan_demo", "1"); sessionStorage.setItem("josan_tutorial", JSON.stringify(a)); }, { profil: k.profil, kapitel: k.id, von: "demo" });
  await page.goto("http://localhost:5199/?dev=dispo", { waitUntil: "domcontentloaded" });
  await page.waitForSelector('[data-anker="tutorial.karte"]', { timeout: 30000 });
  console.log("=== " + id + " " + W);
  for (let i = 0; i < k.schritte.length; i++) {
    await page.waitForTimeout(2500);
    const r = await page.evaluate((F) => {
      const re = new RegExp(F); const m = new Map();
      for (const el of document.querySelectorAll("[data-anker]")) {
        const a = el.getAttribute("data-anker"); if (!re.test(a) || /^tutorial\./.test(a)) continue;
        const q = el.getBoundingClientRect(); const vis = q.width > 0 && q.height > 0 && !(el.closest("details:not([open])") && !el.matches("details"));
        const v = m.get(a) || { n: 0, vis: 0 }; v.n++; if (vis) v.vis++; m.set(a, v);
      }
      const z = document.querySelector('[data-anker="tutorial.halo"]') ? "HALO" : document.querySelector('[data-anker="tutorial.fehlt"]') ? "FEHLT" : "-";
      return z + " | " + [...m].map(([a, v]) => a + (v.n > 1 ? "×" + v.n : "") + (v.vis ? "" : "(caché)")).join("  ");
    }, F);
    console.log(" " + (i + 1) + " " + k.schritte[i].anker + " → " + r.slice(0, 1500));
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "/" + id + "-" + W + "-" + (i + 1) + ".png" });
    await page.click('[data-anker="tutorial.weiter"]');
  }
  await ctx.close();
}
await b.close();
