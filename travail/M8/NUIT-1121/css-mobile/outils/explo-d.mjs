// Explore un onglet MA : clique chaque bouton (page rechargée à chaque fois), mesure les états nouveaux.
import { browser, ouvrir, theme, fremd, MESSE, pixelKontrast } from "./balai.mjs";
import fs from "node:fs";
const [, , , out = "explo", tabs = "plan,unbest"] = process.argv;
fs.mkdirSync(out, { recursive: true });
const KAND = () => { const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === "none" || s.visibility === "hidden") return false; } return true; };
  return [...document.querySelectorAll("button, [role=button], a, summary, [role=tab], [onclick]")].filter((e) => vis(e) && !e.disabled && !e.closest(".side, .bnav, nav, header, .topbar, [data-anker=ma-tabbar]") && !/^(tel|mailto|http)/.test(e.getAttribute("href") || "")).map((e) => (e.getAttribute("aria-label") || e.innerText || e.title || e.className || "").trim().replace(/\s+/g, " ").slice(0, 40)); };
const SIG = () => document.querySelectorAll("body *").length + "|" + (document.querySelector("[role=dialog],.modal,.sheet,[aria-modal=true]") ? "D" : "") + "|" + document.body.innerText.length;
const cle = (x) => x.s + "|" + x.n;
const { page } = await ouvrir();
page.on("dialog", (d) => d.dismiss().catch(() => {}));
const erreurs = []; page.on("pageerror", (e) => erreurs.push(String(e).slice(0, 200)));
const aller = async (tab) => { await page.goto("http://127.0.0.1:5199/" + process.argv[2], { waitUntil: "domcontentloaded" }); for (let n = 0; n < 240; n++) { if (await page.locator(".side [data-view]").count()) break; const p = page.getByText(process.env.PROFIL, { exact: true }).first(); if (await p.count()) { await p.click().catch(() => {}); } await page.waitForTimeout(250); } await page.waitForTimeout(700); await page.addStyleTag({ content: ".wtoast,.toast{display:none!important}" }); await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), tab); await page.waitForTimeout(1300); };
const mesurer = async (nom) => { const r = {}; for (const t of ["light", "dark"]) { await theme(page, t); const m = await page.evaluate(MESSE); m.contraste = (await pixelKontrast(page, m.contraste)).filter((c) => c.pix != null && c.pix < (c.px >= 24 || (c.px >= 18.66 && c.fw >= 700) ? 3 : 4.5)); await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: `${out}/${nom}-${t}.png` }); r[t] = m; } await theme(page, "light"); return r; };
const tout = {};
for (const tab of tabs.split(",")) {
  await aller(tab); const base = await mesurer(`${tab}-00`); tout[`${tab}-00`] = { nom: "(base)", ...base };
  const vuP = new Set(base.light.petits.map(cle)), vuK = new Set([...base.light.contraste, ...base.dark.contraste].map(cle));
  await aller(tab); const k = await page.evaluate(KAND); console.log(tab, "candidats", k.length);
  const vusNom = new Set();
  for (let i = 0; i < k.length && i < 45; i++) {
    if (vusNom.has(k[i])) continue; vusNom.add(k[i]);
    try {
      await aller(tab); const s0 = await page.evaluate(SIG);
      const h = (await page.evaluateHandle((i) => { const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === "none" || s.visibility === "hidden") return false; } return true; }; return [...document.querySelectorAll("button, [role=button], a, summary, [role=tab], [onclick]")].filter((e) => vis(e) && !e.disabled && !e.closest(".side, .bnav, nav, header, .topbar, [data-anker=ma-tabbar]") && !/^(tel|mailto|http)/.test(e.getAttribute("href") || ""))[i]; }, i)).asElement();
      if (!h) continue; await h.scrollIntoViewIfNeeded(); await h.click({ timeout: 3000 }); await page.waitForTimeout(1100);
      const s1 = await page.evaluate(SIG); if (s1 === s0) continue; if (await page.evaluate(() => /konnte nicht geladen werden/.test(document.body.innerText))) { console.log("  CRASH", i, k[i]); continue; }
      const id = `${tab}-${String(i + 1).padStart(2, "0")}`; const m = await mesurer(id);
      for (const t of ["light", "dark"]) { m[t].petits = m[t].petits.filter((x) => !vuP.has(cle(x))); m[t].contraste = m[t].contraste.filter((x) => !vuK.has(cle(x))); }
      tout[id] = { nom: k[i], ...m };
      console.log(id, "«" + k[i] + "»", `hS=${m.light.hScroll}/${m.dark.hScroll} dehors=${m.light.dehors.length} petits+=${m.light.petits.length} coupes=${m.light.coupes.length} K=${m.light.contraste.length}/${m.dark.contraste.length}`);
    } catch (e) { console.log("  x", i, k[i], String(e).split("\n")[0].slice(0, 90)); }
  }
}
fs.writeFileSync(`${out}/mesures.json`, JSON.stringify(tout, null, 1));
console.log("erreurs", erreurs.length, erreurs.slice(0, 3), "fremd", fremd.length);
await browser.close();
