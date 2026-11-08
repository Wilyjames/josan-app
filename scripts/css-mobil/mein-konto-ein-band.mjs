// 08.11.2026 · Mein Konto — un seul bandeau navy (B, DÉCIDÉ ; banc src/__tests__/mein-konto-ein-band.test.js).
// Usage : node scripts/css-mobil/mein-konto-ein-band.mjs <url> <sortie.json> [images]
// Compte les bandeaux navy peints en haut de l'écran Mein Konto : un élément visible, au fond sombre
// (luminance < 0,08, fond plein ou dégradé), d'au moins 50 % de la largeur du contenu et 40 px de haut,
// dont le haut est dans les 480 premiers pixels ; seuls les plus extérieurs comptent. Attendu : 1 à chaque taille.
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs"; const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const G = [[390, 844], [768, 1024], [1024, 768], [1440, 900]];
const b = await chromium.launch(); const out = []; let rot = 0;
for (const [w, h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 })).newPage();
  const fe = []; p.on("pageerror", (e) => fe.push(e.message));
  await p.goto(process.argv[2] + "/konto?dev=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
  await p.getByText("Administrator", { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(5000);
  await p.evaluate(() => { history.pushState({}, "", "/konto" + location.search); dispatchEvent(new PopStateEvent("popstate", { state: {} })); }); await p.waitForTimeout(3500);
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(() => null);
  const r = await p.evaluate(() => {
    const schirm = document.querySelector(".konto-schirm"); if (!schirm) return { fehlt: true };
    const W = (document.querySelector(".content") || document.body).getBoundingClientRect().width;
    const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return 1; const [r, g, b] = m.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const dunkel = (e) => { const s = getComputedStyle(e); const farben = [s.backgroundColor, ...(s.backgroundImage.match(/rgba?\([^)]*\)/g) || [])].filter((c) => !/rgba\([^)]*,\s*0(\.0+)?\)$/.test(c)); return farben.length > 0 && farben.every((c) => lum(c) < 0.08); };
    const kand = [...document.querySelectorAll("body *")].filter((e) => { const q = e.getBoundingClientRect(); const s = getComputedStyle(e); return q.width >= W * 0.5 && q.height >= 40 && q.top < 480 && q.bottom > 0 && s.visibility !== "hidden" && s.display !== "none" && dunkel(e) && !e.closest(".side"); });
    const aussen = kand.filter((e) => !kand.some((o) => o !== e && o.contains(e)));
    return { baender: aussen.map((e) => ({ cls: String(e.className).slice(0, 60), anker: e.getAttribute("data-anker"), top: Math.round(e.getBoundingClientRect().top), h: Math.round(e.getBoundingClientRect().height) })), zentraleSichtbar: !!(schirm.querySelector(":scope>.zentrale") && schirm.querySelector(":scope>.zentrale").getBoundingClientRect().height > 0), quer: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  const R = [];
  if (r.fehlt) R.push({ art: "fehlt", was: ".konto-schirm" });
  else { if (r.baender.length !== 1) R.push({ art: "baender", was: r.baender.length }); if (r.zentraleSichtbar) R.push({ art: "zentrale-sichtbar" }); if (r.quer) R.push({ art: "quer" }); }
  if (fe.length) R.push({ art: "pageerror", was: fe[0].slice(0, 90) });
  out.push({ w, h, baender: r.baender, R }); rot += R.length;
  if (process.argv[4]) await p.screenshot({ path: `${process.argv[4]}/mk-${w}x${h}.png` });
  await p.context().close();
}
await b.close(); writeFileSync(process.argv[3], JSON.stringify({ rot, out }, null, 1));
console.log(`Mein Konto · bandeaux navy : ${G.length} tailles, ${rot} rouge(s)`); for (const e of out) console.log(e.w + "x" + e.h, (e.baender || []).length, JSON.stringify(e.R).slice(0, 200), JSON.stringify((e.baender || []).map((x) => x.cls)).slice(0, 160));
