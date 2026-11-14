// Mesures C.rel-dt (la34) : Saldo (2 thèmes × 2 signes), Wochenplan Kasten ouvert (14 tailles), focus clavier.
// Usage : node scripts/css-mobil/dispo-saldo-wochenplan-mess.mjs <url> <sortie.json> [images]
import "../sondes-garde/nur-vitest.cjs";   // 14.11 · sondes-garde (train 34) : refuse hors vitest / garde / piège
import { writeFileSync } from "node:fs"; const { chromium } = (await import("../lib/playwright-garde.mjs"));
const U = process.argv[2], OUT = process.argv[3], IMG = process.argv[4];
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const b = await chromium.launch(); const res = { saldo: [], groessen: [], fokus: null };
async function oeffnen(w, h) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 })).newPage();
  const fe = []; p.on("pageerror", (e) => fe.push(e.message));
  await p.goto(U + "/plan?dev=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
  await p.getByText("Administrator", { exact: true }).first().click(); await p.waitForTimeout(5000);
  await p.evaluate(() => { history.pushState({}, "", "/plan" + location.search); dispatchEvent(new PopStateEvent("popstate", { state: {} })); }); await p.waitForTimeout(3500);
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(() => null);
  return { p, fe };
}
const L = (r, g, bl) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl); };
const K = (a, c) => { const [x, y] = [L(...a), L(...c)].sort((m, n) => n - m); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
const zahl = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
// 1. Saldo : le vrai signe de la démo, et l'autre signe par la MÊME expression (injectée à côté, même bannière)
{ const { p } = await oeffnen(1440, 900);
  for (const theme of ["light", "dark"]) {
    await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme); await p.waitForTimeout(300);
    const r = await p.evaluate(() => {
      const ban = [...document.querySelectorAll(".geld-banner")].find((x) => /Saldo/.test(x.textContent)); if (!ban) return null;
      const echt = [...ban.querySelectorAll("b[style]")].pop();
      const neg = document.createElement("b"); neg.style.color = "var(--st-gefahr)"; neg.textContent = "−1.000,00 €"; ban.appendChild(neg);
      const pos = document.createElement("b"); pos.style.color = "var(--st-ok)"; pos.textContent = "1.000,00 €"; ban.appendChild(pos);
      const cs = getComputedStyle(ban); const bgs = (cs.backgroundImage.match(/rgba?\([^)]*\)/g) || [cs.backgroundColor]);
      const o = { echt: [echt.getAttribute("style"), echt.textContent, getComputedStyle(echt).color], plus: getComputedStyle(pos).color, minus: getComputedStyle(neg).color, fonds: bgs };
      neg.remove(); pos.remove(); return o; });
    if (!r) { res.saldo.push({ theme, fehlt: true }); continue; }
    for (const [sign, c] of [["≥ 0", r.plus], ["< 0", r.minus]]) res.saldo.push({ theme, sign, farbe: c, kontrast_min: Math.min(...r.fonds.map((f) => K(zahl(c), zahl(f)))), fonds: r.fonds });
    res.saldo.push({ theme, echt: r.echt });
  }
  await p.context().close(); }
// 2. 14 tailles, Kasten ouvert
for (const [w, h] of G) {
  const { p, fe } = await oeffnen(w, h);
  const z = p.locator(".wm .wm-zl").first(); await z.click({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(1500);
  const R = await p.evaluate(() => {
    const R = []; const W = innerWidth;
    if (document.documentElement.scrollWidth > W + 1) R.push({ art: "quer", was: document.documentElement.scrollWidth });
    const sc = document.querySelector(".wm-scroll"); if (!sc) return [{ art: "fehlt", was: ".wm-scroll" }];
    const cs = getComputedStyle(sc); if (cs.maxHeight !== "none") R.push({ art: "borne", was: cs.maxHeight });
    if (sc.getAttribute("style")) R.push({ art: "style-en-ligne", was: sc.getAttribute("style") });
    if (document.querySelector(".wm-resize")) R.push({ art: "poignee" });
    const k = document.getElementById("k2-detail"); if (!k) R.push({ art: "kasten-fehlt" });
    else { const r = k.getBoundingClientRect(); if (r.width < 2) R.push({ art: "kasten-invisible" }); if (r.left < -1 || r.right > W + 1) R.push({ art: "kasten-hors-ecran", was: `${Math.round(r.left)}..${Math.round(r.right)}` }); }
    const mb = [...document.querySelectorAll(".modal-bg")].filter((e) => e.getBoundingClientRect().width > 0);
    if (mb.length) { const zm = Math.max(...mb.map((e) => +getComputedStyle(e).zIndex || 0)); for (const f of document.querySelectorAll("[class*=fab]")) if ((+getComputedStyle(f).zIndex || 0) > zm && f.getBoundingClientRect().width > 0) R.push({ art: "fab-sur-modal", wo: f.className }); }
    return R; });
  if (fe.length) R.push({ art: "pageerror", was: fe[0].slice(0, 100) });
  res.groessen.push({ w, h, R }); if (IMG) await p.screenshot({ path: `${IMG}/wp-${w}x${h}.png` });
  await p.context().close();
}
// 3. Clavier : Entrée sur une ligne ouvre le Kasten ; aucun séparateur focusable ; la tabulation atteint le Kasten sans arrêt mort
{ const { p } = await oeffnen(1440, 900);
  const z = p.locator(".wm .wm-zl").first(); await z.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(1500);
  const f = await p.evaluate(() => ({ kasten: !!document.getElementById("k2-detail"), separator: [...document.querySelectorAll("[role=separator][tabindex]")].map((e) => e.className) }));
  await z.focus(); let erreicht = -1; const halte = [];
  for (let i = 1; i <= 400; i++) { await p.keyboard.press("Tab"); const a = await p.evaluate(() => { const e = document.activeElement; const k = document.getElementById("k2-detail"); return { inK: !!(k && k.contains(e)), name: (e.getAttribute("aria-label") || e.getAttribute("title") || e.textContent || "").trim().slice(0, 30), tag: e.tagName, cls: String(e.className).slice(0, 40), leer: !(e.getAttribute("aria-label") || e.getAttribute("title") || (e.textContent || "").trim() || e.getAttribute("placeholder") || e.value) }; }); if (a.leer) halte.push(a.cls || a.tag); if (a.inK) { erreicht = i; break; } }
  res.fokus = { ...f, tabs_bis_kasten: erreicht, arrets_sans_nom: [...new Set(halte)].slice(0, 10) };
  await p.context().close(); }
await b.close(); writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log("saldo", JSON.stringify(res.saldo.filter((x) => x.sign).map((x) => `${x.theme} ${x.sign} ${x.farbe} ${x.kontrast_min}:1`)));
console.log("tailles", res.groessen.length, "rouges", res.groessen.reduce((a, g) => a + g.R.length, 0)); for (const g of res.groessen) if (g.R.length) console.log(g.w + "x" + g.h, JSON.stringify(g.R).slice(0, 220));
console.log("fokus", JSON.stringify(res.fokus));
