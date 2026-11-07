import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const BREITEN = [[320, 640], [375, 812], [414, 896], [768, 1024], [1024, 768], [1440, 900]];
const browser = await chromium.launch();
const res = {}; let rouge = 0;
for (const [w, h] of BREITEN) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(`${BASIS}/ma/profil?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 });
  await page.addStyleTag({ content: "html *{scroll-behavior:auto !important;transition:none !important;animation:none !important}" });
  await page.waitForTimeout(1500);
  const sp = page.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().click(); await page.waitForTimeout(800); }
  await page.locator('header, .ma-kopf, .topbar').getByText('FN').first().click().catch(() => {}); await page.waitForTimeout(1500);
  const zeile = page.locator("[data-anker='push.nicht-stoeren']");
  try { await zeile.waitFor({ timeout: 15000 }); } catch { res[w] = "ABSENT"; rouge++; await page.screenshot({ path: `${AUS}/${w}-absent.png`, fullPage: false }); await ctx.close(); continue; }
  await zeile.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const W = document.documentElement.clientWidth, r = { quer: [], hors: [], coupe: [], ziel: null };
    const sw = document.scrollingElement.scrollWidth - W; if (sw > 0) r.quer.push(sw + "px");
    const z = document.querySelector("[data-anker='push.nicht-stoeren']");
    const sec = z.closest("[data-anker='ma-profil.benachrichtigungen']") || z.parentElement;
    const sb = sec.getBoundingClientRect();
    for (const e of [z, ...z.querySelectorAll("*")]) {
      const b = e.getBoundingClientRect(); if (b.width < 1) continue;
      if (b.right > W + 1 || b.left < -1 || b.right > sb.right + 1 || b.left < sb.left - 1) r.hors.push(e.tagName + "." + e.className + ` [${Math.round(b.left)},${Math.round(b.right)}] sec [${Math.round(sb.left)},${Math.round(sb.right)}]`);
      if (e.children.length === 0 && (e.innerText || "").trim() && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible") r.coupe.push(e.tagName + " " + e.scrollWidth + ">" + e.clientWidth);
    }
    const cb = z.querySelector("input[type=checkbox]"); const lab = z.querySelector("label");
    const b = (lab || cb).getBoundingClientRect(); const hit = document.elementFromPoint(b.left + 12, b.top + b.height / 2);
    r.ziel = { label: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], hitIstZeile: !!(hit && z.contains(hit)), hit: hit ? hit.tagName + "." + hit.className : null };
    const tb = document.querySelector("[data-anker=ma-tabbar]").getBoundingClientRect();
    r.tabbar = tb.bottom <= innerHeight + 1 && tb.top >= 0 ? "ok" : "hors";
    r.ueberTabbar = b.bottom <= tb.top + 1;
    return r;
  });
  const cb = page.locator("[data-anker='push.nicht-stoeren'] input[type=checkbox]");
  let klick = true; try { await cb.click({ trial: true, timeout: 3000 }); } catch (x) { klick = String(x.message).split("\n")[0]; }
  m.klick = klick;
  await page.screenshot({ path: `${AUS}/${w}-nicht-stoeren.png` });
  res[w] = m;
  if (m.quer.length || m.hors.length || m.coupe.length || !m.ziel.hitIstZeile || m.tabbar !== "ok" || klick !== true) rouge++;
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1)); console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
