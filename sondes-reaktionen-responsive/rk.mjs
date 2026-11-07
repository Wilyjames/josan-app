import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const BREITEN = [[320, 568], [375, 812], [414, 896], [568, 320], [768, 1024], [844, 390], [1024, 768], [1440, 900]];
const browser = await chromium.launch();
const res = {}; let rouge = 0;
for (const [w, h] of BREITEN) {
  const k = w + "x" + h;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(`${BASIS}/ma/chat?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 });
  await page.waitForTimeout(1500);
  const sp = page.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await page.waitForTimeout(800); }
  await page.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {}); await page.waitForTimeout(800);
  const fil = page.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first();
  try { await fil.click({ timeout: 8000 }); } catch { res[k] = "fil Verwaltung absent"; rouge++; await ctx.close(); continue; }
  await page.waitForTimeout(1000);
  const bulle = page.locator("[data-anker^='ma-chat.nachricht.']").first();
  try { await bulle.click({ button: "right", timeout: 8000 }); } catch { res[k] = "pas de bulle"; rouge++; await page.screenshot({ path: `${AUS}/${k}-absent.png` }); await ctx.close(); continue; }
  await page.waitForTimeout(500);
  if (!(await page.locator(".rk-leiste").count())) { res[k] = "barre .rk-leiste absente"; rouge++; await page.screenshot({ path: `${AUS}/${k}-absent.png` }); await ctx.close(); continue; }
  const m = await page.evaluate(() => {
    const W = document.documentElement.clientWidth, H = innerHeight, r = { quer: [], hors: [], petits: [], inatteignable: [] };
    const sw = document.scrollingElement.scrollWidth - W; if (sw > 0) r.quer.push(sw + "px");
    const L = document.querySelector(".rk-leiste"); const lb = L.getBoundingClientRect();
    r.leiste = [Math.round(lb.left), Math.round(lb.top), Math.round(lb.right), Math.round(lb.bottom)]; r.z = getComputedStyle(L).zIndex;
    if (lb.left < 0 || lb.right > W || lb.top < 0 || lb.bottom > H) r.hors.push("barre hors écran");
    const tb = document.querySelector("[data-anker=ma-tabbar]"); if (tb) { const t = tb.getBoundingClientRect(); if (getComputedStyle(tb).display !== "none" && lb.bottom > t.top + 1 && t.width > 0) r.hors.push(`barre sur la tabbar (${Math.round(lb.bottom)} > ${Math.round(t.top)})`); }
    for (const b of L.querySelectorAll("button")) {
      const x = b.getBoundingClientRect(); if (x.width < 1) continue;
      if (x.width < 32 || x.height < 32) r.petits.push(`${b.innerText.trim()} ${Math.round(x.width)}x${Math.round(x.height)}`);
      if (x.left < 0 || x.right > W) r.hors.push(b.innerText.trim() + " hors écran");
      const hit = document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2);
      if (!(hit && (hit === b || b.contains(hit)))) r.inatteignable.push(b.innerText.trim() + " → " + (hit ? (hit.getAttribute("data-anker") || hit.className || hit.tagName) : "rien"));
    }
    r.n = L.querySelectorAll("button").length;
    // empilement : une vraie .modal-bg posée par-dessus, puis un .chat-fab à la place de la barre
    const mb = document.createElement("div"); mb.className = "modal-bg"; document.querySelector(".maapp").appendChild(mb);
    const c = [lb.left + lb.width / 2, lb.top + lb.height / 2];
    let hit = document.elementFromPoint(...c); r.sousModale = !(hit && L.contains(hit)); mb.remove();
    const fab = document.createElement("button"); fab.className = "chat-fab"; fab.style.cssText = `left:${lb.left}px;top:${lb.top}px;right:auto;bottom:auto`;
    (document.querySelector(".maapp .ma-team, .maapp") ).appendChild(fab);
    hit = document.elementFromPoint(...c); r.surFab = !!(hit && L.contains(hit)); r.fabZ = getComputedStyle(fab).zIndex; fab.remove();
    return r;
  });
  await page.screenshot({ path: `${AUS}/${k}-reaktionen.png` });
  await page.mouse.click(5, Math.round(h / 3)); await page.waitForTimeout(400);
  m.fermeParToucher = !(await page.locator(".rk-leiste").count());
  res[k] = m;
  if (m.quer.length || m.hors.length || m.petits.length || m.inatteignable.length || !m.sousModale || !m.surFab) rouge++;
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1)); console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
