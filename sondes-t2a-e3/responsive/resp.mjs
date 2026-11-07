import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const BREITEN = [[320,640],[375,812],[414,896],[768,1024],[1024,768],[1440,900]];
function messen(sel) {
  const W = document.documentElement.clientWidth, H = window.innerHeight, r = { quer: [], coupe: [], hors: [], ziel: [] };
  const sw = document.scrollingElement.scrollWidth - W; if (sw > 0) r.quer.push(sw + "px");
  const vis = (e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 1 && b.height > 1 && s.display !== "none" && s.visibility !== "hidden" && s.opacity !== "0"; };
  const nm = (e) => (e.getAttribute("data-anker") || e.tagName.toLowerCase() + "." + String(e.className || "").split(/\s+/)[0]) + "«" + (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 24) + "»";
  const root = sel ? document.querySelector(sel) : document.querySelector(".maapp");
  if (!root) return { fehlt: sel };
  for (const e of root.querySelectorAll("*")) {
    if (!vis(e)) continue;
    const b = e.getBoundingClientRect();
    if (b.right > W + 1 || b.left < -1) r.hors.push(nm(e) + ` [${Math.round(b.left)},${Math.round(b.right)}]`);
    const s = getComputedStyle(e);
    if (/^(BUTTON|LABEL|SPAN|B|SMALL|DIV)$/.test(e.tagName) && e.children.length === 0 && (e.innerText||"").trim() && e.scrollWidth > e.clientWidth + 1 && s.overflowX !== "visible" && s.textOverflow !== "ellipsis") r.coupe.push(nm(e) + ` ${e.scrollWidth}>${e.clientWidth}`);
  }
  r.boutons = [...root.querySelectorAll("button, a, input, label.filebtn, [role=button]")].filter(vis).map(nm);
  return r;
}
async function atteignable(page, sel) {
  return await page.evaluate(async (sel) => {
    const root = sel ? document.querySelector(sel) : document.querySelector(".maapp");
    const vis = (e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 1 && b.height > 1 && s.display !== "none" && s.visibility !== "hidden"; };
    const out = [];
    for (const e of [...root.querySelectorAll("button, a, input:not([type=file]), label.filebtn")].filter(vis)) {
      e.scrollIntoView({ block: "center", inline: "center" });
      await new Promise((r) => setTimeout(r, 120));
      const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
      const hit = document.elementFromPoint(x, y);
      if (!(hit && (hit === e || e.contains(hit) || hit.contains(e))) || x < 0 || x > innerWidth || y < 0 || y > innerHeight)
        out.push((e.getAttribute("data-anker") || e.tagName + "." + String(e.className).split(" ")[0]) + "«" + (e.innerText || e.value || "").trim().slice(0, 20) + "» → " + (hit ? (hit.getAttribute("data-anker") || hit.tagName + "." + String(hit.className).split(" ")[0]) : "rien"));
    }
    return out;
  }, sel);
}
const fixe = async (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return "absent"; const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return (s.display === "none" || s.visibility === "hidden" || b.width < 2) ? "caché" : (b.bottom > innerHeight + 1 || b.top < 0 || b.right > innerWidth + 1 || b.left < -1) ? `hors écran [${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}] vp ${innerWidth}x${innerHeight}` : "ok"; }, sel);
const zuTeam = async (page) => { await page.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {}); await page.waitForTimeout(600); };
const ueberdeckt = async (page, sel) => page.evaluate((sel) => { const f = document.querySelector("[data-anker='ma-team.neu']"); const root = document.querySelector(sel); if (!f || !root) return [];
  const fb = f.getBoundingClientRect(); const fs = getComputedStyle(f); if (fs.display === "none" || fb.width < 2) return [];
  const out = []; for (const e of root.querySelectorAll("button, a, input, textarea, label.filebtn")) { const b = e.getBoundingClientRect(); if (b.width < 2) continue;
    if (b.left < fb.right && b.right > fb.left && b.top < fb.bottom && b.bottom > fb.top) { const hit = document.elementFromPoint(Math.max(b.left, fb.left) + 2, Math.max(b.top, fb.top) + 2); if (hit && (hit === f || f.contains(hit))) out.push((e.getAttribute("data-anker") || e.tagName) + "«" + (e.innerText || e.placeholder || "").trim().slice(0, 20) + "»"); } }
  return out; }, sel);
const browser = await chromium.launch();
const res = {}; let rouge = 0;
for (const [w, h] of BREITEN) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const R = res[w] = {};
  const pas = async (nom, sel) => {
    const m = await page.evaluate(messen, sel); const a = m.fehlt ? [] : await atteignable(page, sel);
    await page.screenshot({ path: `${AUS}/${w}-${nom}.png` });
    const u = sel ? await ueberdeckt(page, sel) : [];
    R[nom] = { ...m, inatteignable: a, sousFab: u }; if (u.length) rouge++; delete R[nom].boutons; R[nom].nBoutons = (m.boutons || []).length;
    if (m.fehlt || m.quer.length || m.coupe.length || m.hors.length || a.length) rouge++;
  };
  await page.goto(`${BASIS}/ma/chat?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 });
  await page.addStyleTag({ content: "html *{scroll-behavior:auto !important;transition:none !important;animation:none !important}" });
  await page.waitForTimeout(1500);
  const spaeter = page.getByText(/Später einrichten/); if (await spaeter.count()) { await spaeter.first().click(); await page.waitForTimeout(800); }
  await page.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {}); await page.waitForTimeout(800);
  await page.waitForSelector("[data-anker=ma-einreichen]", { timeout: 15000 }).catch(async () => { await page.screenshot({ path: `${AUS}/${w}-blocage.png` }); });
  R.tabbar = await fixe(page, "[data-anker=ma-tabbar]"); R.fab = await fixe(page, "[data-anker='ma-team.neu']");
  if (R.tabbar !== "ok" || R.fab !== "ok") rouge++;
  for (const x of await page.$$("[aria-label*=chlie], .toast .x, .ntoast button")) await x.click().catch(() => {});
  await page.waitForTimeout(6000);
  await pas("team");
  for (const typ of ["urlaub", "krank", "gespraech", "sonstiges", "vorschuss"]) {
    await zuTeam(page);
    await page.click("[data-anker=ma-einreichen]"); await page.waitForSelector("[data-anker='ma-einreichen.blatt']");
    await page.waitForTimeout(400);
    if (typ === "urlaub") await pas("blatt", "[data-anker='ma-einreichen.blatt']");
    const e = await page.$(`[data-anker='ma-einreichen.${typ}']`);
    if (!e) { R["modal-" + typ] = "entrée absente"; rouge++; await page.keyboard.press("Escape"); continue; }
    await e.click(); await page.waitForSelector(".modal", { timeout: 5000 }).catch(() => {}); await page.waitForTimeout(400);
    await pas("modal-" + typ, ".modal");
    const x = await page.$(".modal .m-x"); if (x) await x.click(); await page.waitForTimeout(300);
  }
  await zuTeam(page); await page.click("[data-anker='ma-team.neu']"); await page.waitForTimeout(400);
  await pas("neu-blatt", "[data-anker='ma-team.neu.blatt']");
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1)); console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
