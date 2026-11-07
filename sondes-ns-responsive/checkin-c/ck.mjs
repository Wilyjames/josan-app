import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const UHR = new Date(process.argv[4] || "2026-10-30T06:40:00+01:00");
const BREITEN = [[320, 568], [360, 740], [375, 667], [414, 896], [568, 320], [768, 1024], [1024, 768], [1440, 900]];
const browser = await chromium.launch();
const res = {}; let rouge = 0;
for (const [w, h] of BREITEN) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(`${BASIS}/ma/antr?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 });
  await page.addStyleTag({ content: "html *{scroll-behavior:auto !important;transition:none !important;animation:none !important}" });
  await page.waitForTimeout(1500);
  const sp = page.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().click(); await page.waitForTimeout(800); }
  let e = page.locator(".antr-checkin");
  if (!(await e.count())) { await page.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {}); await page.waitForTimeout(600); await page.click("[data-anker=ma-meine-antraege]").catch(() => {}); await page.waitForTimeout(800); e = page.locator(".antr-checkin"); }
  try { await e.first().click({ timeout: 8000 }); } catch { res[w + "x" + h] = "pas d'entrée Check-in"; rouge++; await page.screenshot({ path: `${AUS}/${w}x${h}-absent.png` }); await ctx.close(); continue; }
  await page.waitForTimeout(600);
  await page.evaluate(async () => {
    const hint = [...document.querySelectorAll(".maapp .hint")].find((x) => /keine eingeplanten Schichten/.test(x.innerText));
    let screen = hint; while (screen && screen.parentElement && !screen.parentElement.matches(".maapp, main, .ma-main, .ma-content, .maapp > div")) screen = screen.parentElement;
    const box = document.createElement("div"); box.id = "zz-sonde";
    screen.parentElement.insertBefore(box, screen); screen.style.display = "none";
    const mod = await import("/zz-sonde-rel.jsx"); mod.montieren(box);
  });
  try { await page.waitForSelector("[data-anker=mitarbeiter-checkin-status]", { timeout: 8000 }); } catch { res[w + "x" + h] = "pas de Schicht/statut"; rouge++; await page.screenshot({ path: `${AUS}/${w}x${h}-absent.png` }); await ctx.close(); continue; }
  await page.locator("[data-anker=mitarbeiter-checkin-status]").first().scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  const m = await page.evaluate(async () => {
    const W = document.documentElement.clientWidth, r = { quer: [], hors: [], coupe: [], inatteignable: [], lignesVorOrt: [] };
    const sw = document.scrollingElement.scrollWidth - W; if (sw > 0) r.quer.push(sw + "px");
    const blocs = [...document.querySelectorAll("[data-anker=mitarbeiter-checkin]")];
    r.n = blocs.length;
    for (const bl of blocs) {
      const cb = bl.getBoundingClientRect();
      for (const x of bl.querySelectorAll("*")) {
        const b = x.getBoundingClientRect(); if (b.width < 1) continue;
        if (b.right > W + 1 || b.left < -1 || b.right > cb.right + 1 || b.left < cb.left - 1) r.hors.push((x.innerText || x.tagName).trim().slice(0, 30) + ` [${Math.round(b.left)},${Math.round(b.right)}] carte [${Math.round(cb.left)},${Math.round(cb.right)}]`);
      }
      for (const btn of bl.querySelectorAll("button")) {
        if (btn.scrollWidth > btn.clientWidth + 1) r.coupe.push(btn.innerText.trim() + ` ${btn.scrollWidth}>${btn.clientWidth}`);
        if (/vor Ort/.test(btn.innerText)) { const lh = parseFloat(getComputedStyle(btn).lineHeight) || 20; r.lignesVorOrt.push(Math.round(btn.getBoundingClientRect().height) + "px/" + Math.round(btn.getBoundingClientRect().width) + "w"); }
        btn.scrollIntoView({ block: "center" }); await new Promise((q) => setTimeout(q, 80));
        const b = btn.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        if (!(hit && (hit === btn || btn.contains(hit)))) r.inatteignable.push(btn.innerText.trim() + " → " + (hit ? (hit.getAttribute("data-anker") || hit.className || hit.tagName) : "rien"));
      }
    }
    const tb = document.querySelector("[data-anker=ma-tabbar]"); const t = tb && tb.getBoundingClientRect();
    r.tabbar = tb ? (t.bottom <= innerHeight + 1 && t.top >= 0 && getComputedStyle(tb).display !== "none" ? "ok" : "hors") : "absente";
    return r;
  });
  await page.locator("[data-anker=mitarbeiter-checkin-status]").first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${AUS}/${w}x${h}-checkin.png` });
  res[w + "x" + h] = m;
  if (m.quer.length || m.hors.length || m.coupe.length || m.inatteignable.length || (m.tabbar !== "ok" && w < 1024)) rouge++;
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1)); console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
