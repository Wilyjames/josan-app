// Sonde C.rel-dt — team-gruppen : bande, fil, verwalten, neue Gruppe ; ?demo=dispo, Teamleiter, onglet Team.
import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const BREITEN = [[320, 568], [375, 667], [414, 896], [568, 320], [768, 1024], [844, 390], [1024, 768], [1440, 900]];
function messen(sel) {
  const W = document.documentElement.clientWidth, H = innerHeight, r = { quer: [], hors: [], coupe: [], ellipsis: [], petits: [] };
  const sw = document.scrollingElement.scrollWidth - W; if (sw > 0) r.quer.push(sw + "px");
  const root = document.querySelector(sel); if (!root) return { fehlt: sel };
  const vis = (e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 2 && b.height > 2 && s.display !== "none" && s.visibility !== "hidden"; };
  const dansScroll = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll") return true; } return false; };
  const nm = (e) => (e.getAttribute("data-anker") || e.tagName.toLowerCase() + "." + String(e.className || "").split(/\s+/)[0]) + "«" + (e.innerText || e.placeholder || "").replace(/\s+/g, " ").trim().slice(0, 24) + "»";
  const rb = root.getBoundingClientRect(); r.box = [Math.round(rb.left), Math.round(rb.top), Math.round(rb.right), Math.round(rb.bottom)];
  for (const e of [root, ...root.querySelectorAll("*")]) {
    if (!vis(e)) continue;
    const b = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (!dansScroll(e) && (b.right > W + 1 || b.left < -1)) r.hors.push(nm(e) + ` [${Math.round(b.left)},${Math.round(b.right)}]`);
    if (s.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1) r.ellipsis.push(nm(e));
    if (!dansScroll(e) && e.children.length === 0 && (e.innerText || "").trim() && e.scrollWidth > e.clientWidth + 2 && s.overflowX !== "visible" && b.width > 4) r.coupe.push(nm(e) + ` ${e.scrollWidth}>${e.clientWidth}`);
    if (/^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && e.type !== "file" && (b.height < 32 || b.width < 32) && !(e.type === "radio" || e.type === "checkbox")) r.petits.push(nm(e) + ` ${Math.round(b.width)}x${Math.round(b.height)}`);
  }
  return r;
}
async function atteindre(page, sel) {
  const out = [];
  const loc = page.locator(`${sel} button, ${sel} a, ${sel} input:not([type=file]), ${sel} textarea, ${sel} label`);
  const n = await loc.count();
  for (let i = 0; i < n; i++) {
    const l = loc.nth(i);
    if (!(await l.isVisible().catch(() => false))) continue;
    if (await l.isDisabled().catch(() => false)) continue;
    try { await l.click({ trial: true, timeout: 2500 }); }
    catch (x) { const t = await l.evaluate((e) => (e.getAttribute("data-anker") || e.tagName) + "«" + (e.innerText || e.placeholder || "").trim().slice(0, 18) + "»").catch(() => "?"); out.push(t + " : " + (String(x.message).split("\n").find((s) => /intercepts|viewport|not visible|not stable/.test(s)) || "échec").trim().slice(0, 110)); }
  }
  return out;
}
async function voile(page) {
  return page.evaluate(() => {
    const all = [...document.querySelectorAll(".modal-bg")]; const bg = all[all.length - 1]; if (!bg) return "pas de .modal-bg";
    const W = innerWidth, H = innerHeight, pts = [[4, 4], [W - 4, 4], [4, H - 4], [W - 4, H - 4], [W / 2, H - 6], [W - 30, H - 90]];
    const fuites = [];
    for (const [x, y] of pts) { const e = document.elementFromPoint(x, y); if (e && !bg.contains(e)) fuites.push(`${Math.round(x)},${Math.round(y)} → ` + (e.getAttribute("data-anker") || String(e.className).split(" ")[0] || e.tagName)); }
    return fuites;
  });
}
const browser = await chromium.launch();
const res = {}; let rouge = 0;
const bad = (m) => !m || typeof m !== "object" || m.fehlt || m.quer.length || m.hors.length || m.coupe.length || m.ellipsis.length || (m.atteindre || []).length || (Array.isArray(m.voile) && m.voile.length);
for (const [w, h] of BREITEN) {
  const k = w + "x" + h;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(1200);
  await p.getByText("Teamleiter", { exact: true }).first().click({ timeout: 8000 }).catch(() => {}); await p.waitForTimeout(2200);
  await p.evaluate(() => { const b = document.querySelector('.mobbar [data-view="showroom"]') || document.querySelector('[data-view="showroom"]'); if (b) b.click(); });
  await p.waitForTimeout(2000);
  if (!(await p.locator(".dt-tab-rahmen").count())) await p.evaluate(() => { const go = window.__josanGo; if (go) go("showroom"); });
  await p.waitForTimeout(1200);
  const R = res[k] = {};
  await p.locator("[data-anker='team.gruppen']").first().scrollIntoViewIfNeeded().catch(() => {});
  R.bande = await p.evaluate(messen, "[data-anker='team.gruppen']");
  if (!R.bande.fehlt) R.bande.atteindre = await atteindre(p, "[data-anker='team.gruppen']");
  await p.screenshot({ path: `${AUS}/${k}-bande.png` });
  const ouvrir = async (nom, cliquer) => {
    try { await cliquer(); } catch (x) { R[nom] = "ouverture impossible : " + String(x.message).split("\n")[0].slice(0, 100); return; }
    await p.waitForTimeout(800);
    if (!(await p.locator(".modal-bg .modal").count())) { R[nom] = "pas de fenêtre .modal"; return; }
    await p.evaluate(() => { document.querySelectorAll("[data-zz-top]").forEach((e) => e.removeAttribute("data-zz-top")); const all = [...document.querySelectorAll(".modal-bg")]; const top = all[all.length - 1]; const m = top && top.querySelector(".modal"); if (m) m.setAttribute("data-zz-top", "1"); });
    const m = await p.evaluate(messen, "[data-zz-top]"); m.atteindre = await atteindre(p, "[data-zz-top]"); m.nModales = await p.locator(".modal-bg").count(); m.voile = await voile(p);
    m.dansEcran = !!(m.box && m.box[0] >= 0 && m.box[2] <= w + 1);
    R[nom] = m; await p.screenshot({ path: `${AUS}/${k}-${nom}.png` });
  };
  const fermer = async () => { await p.keyboard.press("Escape"); await p.waitForTimeout(300); if (await p.locator(".modal-bg").count()) { await p.locator(".modal-bg .m-x, .modal-bg [aria-label*=chlie]").first().click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(300); } if (await p.locator(".modal-bg").count()) await p.mouse.click(3, 3); await p.waitForTimeout(300); };
  // fil d'une Unterweisung si possible, sinon le premier groupe
  await ouvrir("fil", async () => { const u = p.locator("[data-anker='team.gruppe']").filter({ hasText: /Unterweisung/ }); const l = (await u.count()) ? u.first() : p.locator("[data-anker='team.gruppe']").first(); await l.click({ timeout: 5000 }); });
  if (typeof R.fil === "object") {
    await ouvrir("verwalten", async () => { await p.locator("[data-anker='team.gruppe.verwalten']").first().click({ timeout: 4000 }); });
  }
  await fermer(); await fermer();
  await ouvrir("neu", async () => { await p.locator("[data-anker='team.gruppen.neu']").first().click({ timeout: 4000 }); });
  await fermer();
  for (const nom of ["bande", "fil", "verwalten", "neu"]) if (bad(R[nom])) { rouge++; break; }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
