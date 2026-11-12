// 08.11.2026 · Mein Konto — un seul bandeau navy (B, DÉCIDÉ ; banc src/__tests__/mein-konto-ein-band.test.jsxx).
// Usage : node scripts/css-mobil/mein-konto-ein-band.mjs <url> <sortie.json> [images]
// Compte les bandeaux navy peints en haut de l'écran Mein Konto : un élément visible, au fond sombre
// (luminance < 0,08, fond plein ou dégradé), d'au moins 50 % de la largeur du contenu et 40 px de haut,
// dont le haut est dans les 480 premiers pixels ; seuls les plus extérieurs comptent. Attendu : 1 à chaque taille.
// ET les sauts de Mein Konto (boutons .zentrale-glied de la bande de l'écran) : tous visibles, lisibles (≥ 4,5:1, clair et
// sombre), atteints à la tabulation, et Entrée amène leur section dans l'écran (en haut, ou aussi haut que la fin de page le permet) (le propriétaire : « aucune fonction manquante »).
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs"; const require = createRequire(import.meta.url); const { chromium } = require("../lib/playwright-garde.mjs");
const G = [[390, 844], [768, 1024], [1024, 768], [1440, 900]];
const { KONTO_ABSCHNITTE } = await import("../../src/modules/gemeinsam/zentralen.js");
const TITEL = Object.fromEntries(KONTO_ABSCHNITTE.map((a) => [a.label, a.titel]));
const b = await chromium.launch(); const out = []; let rot = 0;
for (const theme of ["light", "dark"]) for (const [w, h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 })).newPage();
  const fe = []; p.on("pageerror", (e) => fe.push(e.message));
  await p.goto(process.argv[2] + "/konto?dev=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
  await p.getByText("Administrator", { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(5000);
  await p.evaluate(() => { history.pushState({}, "", "/konto" + location.search); dispatchEvent(new PopStateEvent("popstate", { state: {} })); }); await p.waitForTimeout(3500);
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(() => null);
  await p.evaluate((th) => document.documentElement.setAttribute("data-theme", th), theme); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const schirm = document.querySelector(".konto-schirm"); if (!schirm) return { fehlt: true };
    const W = (document.querySelector(".content") || document.body).getBoundingClientRect().width;
    const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return 1; const [r, g, b] = m.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const dunkel = (e) => { const s = getComputedStyle(e); const farben = [s.backgroundColor, ...(s.backgroundImage.match(/rgba?\([^)]*\)/g) || [])].filter((c) => !/rgba\([^)]*,\s*0(\.0+)?\)$/.test(c)); return farben.length > 0 && farben.every((c) => lum(c) < 0.08); };
    const kand = [...document.querySelectorAll("body *")].filter((e) => { const q = e.getBoundingClientRect(); const s = getComputedStyle(e); return q.width >= W * 0.5 && q.height >= 40 && q.height <= 240 && q.top < 480 && q.bottom > 0 && s.visibility !== "hidden" && s.display !== "none" && dunkel(e) && !e.closest(".side"); });
    const aussen = kand.filter((e) => !kand.some((o) => o !== e && o.contains(e)));
    const kon = (a, c) => { const [x, y] = [lum(a), lum(c)].sort((m, n) => n - m); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
    const fondVon = (e) => { for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor; if (!/rgba\([^)]*,\s*0(\.0+)?\)$/.test(c) && c !== "transparent") return c; } return "rgb(255,255,255)"; };
    const glieder = [...schirm.querySelectorAll(":scope>.zentrale .zentrale-glied")].map((g) => { const q = g.getBoundingClientRect(); return { t: g.textContent.trim().slice(0, 30), sichtbar: q.width > 2 && q.height > 2 && getComputedStyle(g).visibility !== "hidden", hoehe: Math.round(q.height), kontrast: kon(getComputedStyle(g).color, fondVon(g)), imBild: q.left >= -1 && q.right <= innerWidth + 1 }; });
    return { baender: aussen.map((e) => ({ cls: String(e.className).slice(0, 60), anker: e.getAttribute("data-anker"), top: Math.round(e.getBoundingClientRect().top), h: Math.round(e.getBoundingClientRect().height) })), glieder, quer: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  // le clavier : chaque saut se reçoit à la tabulation, et Entrée amène sa section
  const tasten = [];
  if (!r.fehlt) for (let i = 0; i < r.glieder.length; i++) {
    const g = p.locator(".konto-schirm>.zentrale .zentrale-glied").nth(i);
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
    await p.evaluate((n) => { const els = [...document.querySelectorAll(".konto-schirm>.zentrale .zentrale-glied")]; const vor = els[n].previousElementSibling || document.querySelector(".konto-schirm>.zentrale"); if (vor && vor.focus) { vor.setAttribute("tabindex", "-1"); vor.focus(); } }, i);
    if (i === 0) await p.evaluate(() => { const z = document.querySelector(".konto-schirm>.zentrale"); z.setAttribute("tabindex", "-1"); z.focus(); });
    await p.keyboard.press("Tab");
    const fokus = await p.evaluate((n) => document.activeElement === document.querySelectorAll(".konto-schirm>.zentrale .zentrale-glied")[n], i);
    await p.keyboard.press("Enter"); await p.waitForTimeout(1200);
    const label = (await g.locator(".zentrale-glied-t").innerText()).trim();
    const ziel = await p.evaluate((titel) => { const s = [...document.querySelectorAll(".konto-schirm .sec")].find((x) => { const t = x.querySelector(".sec-t"); return t && t.textContent.trim().toUpperCase() === String(titel).toUpperCase(); }); if (!s) return null; return Math.round(s.getBoundingClientRect().top); }, TITEL[label] || label);
    tasten.push({ i, label, fokus, zielTop: ziel });
  }
  const R = [];
  if (r.fehlt) R.push({ art: "fehlt", was: ".konto-schirm" });
  else {
    // le compte des bandeaux navy n a de sens qu en clair (en sombre, toute la page est sombre)
    if (theme === "light" && r.baender.length !== 1) R.push({ art: "baender", was: r.baender.length });
    if (r.glieder.length < 3) R.push({ art: "sauts-manquants", was: r.glieder.length });
    for (const g of r.glieder) { if (!g.sichtbar) R.push({ art: "saut-invisible", was: g.t }); if (g.kontrast < 4.5) R.push({ art: "saut-illisible", was: `${g.t} ${g.kontrast}` }); if (g.hoehe < 44) R.push({ art: "saut-petit", was: `${g.t} ${g.hoehe}` }); if (!g.imBild) R.push({ art: "saut-coupe", was: g.t }); }
    for (const k of tasten) { if (!k.fokus) R.push({ art: "tab", was: k.i }); if (k.zielTop == null || k.zielTop < -2 || k.zielTop > h - 120) R.push({ art: "entree", was: `${k.i}: ${k.zielTop}` }); }
    if (r.quer) R.push({ art: "quer" });
  }
  if (fe.length) R.push({ art: "pageerror", was: fe[0].slice(0, 90) });
  out.push({ w, h, theme, baender: r.baender, glieder: r.glieder, tasten, R }); rot += R.length;
  if (process.argv[4]) { await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: `${process.argv[4]}/mk-${theme}-${w}x${h}.png` }); }
  await p.context().close();
}
await b.close(); writeFileSync(process.argv[3], JSON.stringify({ rot, out }, null, 1));
console.log(`Mein Konto · bandeaux navy + sauts : ${G.length} tailles × 2 thèmes, ${rot} rouge(s)`); for (const e of out) console.log(e.theme, e.w + "x" + e.h, (e.glieder || []).length + " sauts", (e.baender || []).length, JSON.stringify(e.R).slice(0, 200), JSON.stringify((e.baender || []).map((x) => x.cls)).slice(0, 160));
