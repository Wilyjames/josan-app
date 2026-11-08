// 08.11.2026 · E1 (A 6e73) : dès 600 px le Kasten ouvert reste collé en bas de la fenêtre ; m1 : « HEUTE » ne dépasse pas .wm.
// Usage : node scripts/css-mobil/wochenplan-kasten-klebt.mjs <url> <sortie.json> [mutant]
//   mutant = « nicht-klebend » : la sonde force .k2-detail{position:static} (le Kasten d'avant) et DOIT rougir.
// Mesure, après un clic sur la PREMIÈRE ligne du plan (.wm-zl) : la distance entre la ligne tapée et le Kasten
// (≤ 1 hauteur de fenêtre), le Kasten visible dans la fenêtre, la page qui ne saute pas ; et le dépassement de .wm-today hors de .wm.
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs"; const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const U = process.argv[2], OUT = process.argv[3], MUTANT = process.argv[4] === "nicht-klebend";
const G = [[390, 844], [600, 900], [667, 375], [768, 1024], [1024, 768], [1440, 900]];
const b = await chromium.launch(); const out = []; let rot = 0;
for (const [w, h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 })).newPage();
  const fe = []; p.on("pageerror", (e) => fe.push(e.message));
  await p.goto(U + "/plan?dev=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
  await p.getByText("Administrator", { exact: true }).first().click(); await p.waitForTimeout(5000);
  await p.evaluate(() => { history.pushState({}, "", "/plan" + location.search); dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
  await p.waitForFunction(() => !!document.querySelector(".wm .wm-zl"), null, { timeout: 90000 }); await p.waitForTimeout(1500);
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(() => null);
  if (MUTANT) await p.addStyleTag({ content: ".k2-detail{position:static!important;max-height:none!important}" });
  const heute = await p.evaluate(() => { const wm = document.querySelector(".wm"); if (!wm) return []; const r = wm.getBoundingClientRect(); return [...document.querySelectorAll(".wm .wm-today")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const q = e.getBoundingClientRect(); return Math.round(Math.max(0, q.right - r.right, r.left - q.left)); }); });
  const zeile = p.locator(".wm .wm-zl").first(); await zeile.scrollIntoViewIfNeeded();
  const vor = await p.evaluate(() => scrollY + ((document.querySelector(".main") || {}).scrollTop || 0));
  await zeile.click(); await p.waitForSelector("#k2-detail"); await p.waitForTimeout(1800);
  const m = await p.evaluate(() => {
    const k = document.getElementById("k2-detail").getBoundingClientRect(); const z = document.querySelector(".wm .wm-zl").getBoundingClientRect();
    return { kTop: Math.round(k.top), kBottom: Math.round(k.bottom), kH: Math.round(k.height), zTop: Math.round(z.top), zBottom: Math.round(z.bottom), H: innerHeight, pos: getComputedStyle(document.getElementById("k2-detail")).position, scroll: scrollY + ((document.querySelector(".main") || {}).scrollTop || 0) };
  });
  const R = [];
  const abstand = Math.max(0, m.kTop - m.zBottom, m.zTop - m.kBottom);
  if (abstand > m.H) R.push({ art: "abstand", was: `${abstand} px > ${m.H}` });
  if (!(m.kTop < m.H && m.kBottom > 0)) R.push({ art: "kasten-ausser-sicht", was: `${m.kTop}..${m.kBottom}` });
  if (!(m.zBottom > 0 && m.zTop < m.H)) R.push({ art: "zeile-ausser-sicht", was: `${m.zTop}..${m.zBottom}` });
  for (const d of heute) if (d > 1) R.push({ art: "heute-ragt", was: d });
  if (fe.length) R.push({ art: "pageerror", was: fe[0].slice(0, 90) });
  out.push({ w, h, abstand, sprung: Math.round(m.scroll - vor), ...m, heute, R }); rot += R.length;
  await p.context().close();
}
await b.close(); writeFileSync(OUT, JSON.stringify({ mutant: MUTANT, rot, out }, null, 1));
console.log(`Wochenplan · Kasten collé${MUTANT ? " (MUTANT non collant)" : ""} : ${G.length} tailles, ${rot} rouge(s)`);
for (const e of out) console.log(`${e.w}x${e.h} pos=${e.pos} Abstand=${e.abstand} Zeile ${e.zTop}..${e.zBottom} Kasten ${e.kTop}..${e.kBottom} Sprung=${e.sprung} heute=${JSON.stringify(e.heute)}`, e.R.length ? JSON.stringify(e.R).slice(0, 160) : "");
