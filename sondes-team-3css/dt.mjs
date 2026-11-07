// Sonde C.rel-dt — onglet Team côté Disposition (team-3css), app réelle locale, ?demo=dispo, Teamleiter.
import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const BREITEN = [[320, 568], [375, 667], [414, 896], [568, 320], [768, 1024], [844, 390], [1024, 768], [1440, 900]];
function messen() {
  const W = document.documentElement.clientWidth, H = innerHeight, r = { quer: [], hors: [], coupe: [], ellipsis: [] };
  const sw = document.scrollingElement.scrollWidth - W; if (sw > 0) r.quer.push(sw + "px");
  const root = document.querySelector(".dt-tab-rahmen"); if (!root) return { fehlt: ".dt-tab-rahmen" };
  const vis = (e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 2 && b.height > 2 && s.display !== "none" && s.visibility !== "hidden"; };
  const dansScroll = (e) => { for (let p = e.parentElement; p && p !== root; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll") return true; } return false; };
  const nm = (e) => (e.getAttribute("data-anker") || e.tagName.toLowerCase() + "." + String(e.className || "").split(/\s+/)[0]) + "«" + (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 24) + "»";
  for (const e of root.querySelectorAll("*")) {
    if (!vis(e) || dansScroll(e)) continue;
    const b = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (b.right > W + 1 || b.left < -1) r.hors.push(nm(e) + ` [${Math.round(b.left)},${Math.round(b.right)}]`);
    if (s.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1) r.ellipsis.push(nm(e));
    if (e.children.length === 0 && (e.innerText || "").trim() && e.scrollWidth > e.clientWidth + 2 && s.overflowX !== "visible" && b.width > 4) r.coupe.push(nm(e) + ` ${e.scrollWidth}>${e.clientWidth}`);
  }
  r.n = root.querySelectorAll("button, a, input, textarea").length;
  return r;
}
async function atteignable(page) {
  return page.evaluate(async () => {
    const root = document.querySelector(".dt-tab-rahmen"); const out = [];
    const vis = (e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 2 && b.height > 2 && s.display !== "none" && s.visibility !== "hidden"; };
    for (const e of [...root.querySelectorAll("button, a, input:not([type=file]), textarea")].filter(vis)) {
      e.scrollIntoView({ block: "center", inline: "nearest" }); await new Promise((q) => setTimeout(q, 60));
      const b = e.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2;
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { out.push((e.getAttribute("data-anker") || e.tagName) + " hors fenêtre après défilement"); continue; }
      const hit = document.elementFromPoint(x, y);
      if (!(hit && (hit === e || e.contains(hit) || hit.contains(e)))) out.push((e.getAttribute("data-anker") || e.tagName + "." + String(e.className).split(" ")[0]) + "«" + (e.innerText || e.placeholder || "").trim().slice(0, 18) + "» → " + (hit ? (hit.getAttribute("data-anker") || String(hit.className).split(" ")[0] || hit.tagName) : "rien"));
    }
    return out;
  });
}
const browser = await chromium.launch();
const res = {}; let rouge = 0;
for (const [w, h] of BREITEN) {
  const k = w + "x" + h;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(1200);
  await p.getByText("Teamleiter", { exact: true }).first().click({ timeout: 8000 }).catch(() => {}); await p.waitForTimeout(2200);
  await p.evaluate(() => { const b = document.querySelector('.mobbar [data-view="showroom"]') || document.querySelector('[data-view="showroom"]'); if (b) b.click(); });
  await p.waitForTimeout(2000);
  if (!(await p.locator(".dt-tab-rahmen").count())) await p.evaluate(() => { const go = window.__josanGo; if (go) go("showroom"); });
  await p.waitForTimeout(1000);
  await p.addStyleTag({ content: "html *{scroll-behavior:auto !important;transition:none !important;animation:none !important}" });
  const R = res[k] = {};
  const liste = await p.evaluate(messen);
  if (liste.fehlt) { R.liste = "onglet Team absent"; rouge++; await p.screenshot({ path: `${AUS}/${k}-absent.png` }); await ctx.close(); continue; }
  liste.inatteignable = await atteignable(p);
  R.alle = await p.evaluate(() => { const a = document.querySelector(".alle-kanal"); if (!a) return "absent (démo : team_alle_lesen null)"; const b = a.getBoundingClientRect(); return { box: [Math.round(b.left), Math.round(b.right)], broadcast: !!a.querySelector("[data-anker*=broadcast], [data-anker*=an-alle]") }; });
  R.mobbar = await p.evaluate(() => { const m = document.querySelector(".mobbar"); if (!m || getComputedStyle(m).display === "none") return "pas de mobbar"; const b = m.getBoundingClientRect(); return b.bottom <= innerHeight + 1 && b.top >= 0 ? "ok" : "hors"; });
  await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${AUS}/${k}-liste.png` });
  R.liste = liste;
  const kol = p.locator('.dt-seite [data-anker^="dispoteam.kollege."]').first();
  if (await kol.count()) {
    await kol.click().catch(() => {}); await p.waitForTimeout(1200);
    const f = await p.evaluate(messen); f.inatteignable = await atteignable(p);
    f.saisie = await p.evaluate(() => { const t = document.querySelector(".dt-tab-rahmen textarea, .dt-tab-rahmen input[type=text]"); if (!t) return "pas de saisie"; t.scrollIntoView({ block: "center" }); const b = t.getBoundingClientRect(); return b.bottom <= innerHeight && b.top >= 0 ? "ok" : "hors"; });
    R.faden = f; await p.screenshot({ path: `${AUS}/${k}-faden.png` });
  } else R.faden = "pas de kollege";
  const bad = (m) => typeof m !== "object" || m.quer.length || m.hors.length || m.coupe.length || m.ellipsis.length || (m.inatteignable || []).length;
  if (bad(R.liste) || bad(R.faden) || (R.mobbar === "hors")) rouge++;
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
