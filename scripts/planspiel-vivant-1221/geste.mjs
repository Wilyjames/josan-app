// PLANSPIEL VIVANT 21.12 — réaction à un geste, clé fix:planspiel_keine_fakezahlen_1219 AN (PL_APP.ohneFakezahlen) :
//  un geste sur un bâtiment (Entrée, comme le clic) → ses liens (bz-linie) vers les autres quartiers COULENT (animation CSS en marche, pas en pause).
//  Usage : node scripts/planspiel-vivant-1221/geste.mjs [<planspiel.gen.js>] [<image.png>]
import process from "node:process";
import { chromiumOeffnen, buendeln } from "../../src/__tests__/mod-gemeinsam-1111/_chromium.js";
const GEN = process.argv[2] || "src/modules/planspiel1215/host/planspiel.gen.js", BILD = process.argv[3] || null;
const skript = await buendeln(`import { planspielStarten, PS_CSS } from ${JSON.stringify(GEN)};
window.__start = () => { const s = document.createElement("style"); s.textContent = PS_CSS; document.head.appendChild(s);
  const h = document.createElement("div"); h.className = "ps1215"; h.style.height = "100vh"; document.getElementById("platz").appendChild(h);
  planspielStarten(h, { profil: "chefin", leitung: true, ohneFakezahlen: true }); window.dispatchEvent(new Event("resize")); };`);
const c = await chromiumOeffnen(); const out = {};
for (const breite of [390, 1280]) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1 }); await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage(); const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message)));
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0}#platz{height:100vh}</style></head><body><div id="platz"></div></body></html>`);
  await page.addScriptTag({ content: skript }); await page.evaluate(() => window.__start());
  await page.waitForFunction(() => document.querySelector(".ps1215 .pl-svg .orte .o"), null, { timeout: 60000 }); await page.waitForTimeout(3000);
  const r = await page.evaluate(async () => {
    const ziele = [...document.querySelectorAll(".ps1215 .orte .o")]; let n = 0, id = null;
    for (const o of ziele) { o.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await new Promise((f) => setTimeout(f, 400)); n = document.querySelectorAll(".ps1215 .bz-linie").length; if (n) { id = o.dataset.o; break; } }
    await new Promise((f) => setTimeout(f, 14000));
    const L = [...document.querySelectorAll(".ps1215 .bz-linie")], laufend = L.filter((l) => { const cs = getComputedStyle(l); return cs.animationName !== "none" && cs.animationPlayState === "running"; }).length;
    return { geklickt: id, linien: n, laufend, still: document.querySelector(".ps1215 .pl-svg").classList.contains("still") };
  });
  if (BILD && breite === 1280) await page.screenshot({ path: BILD });
  out[breite] = { ...r, fehler }; await ctx.close();
}
await c.browser.close(); console.log(JSON.stringify(out));
