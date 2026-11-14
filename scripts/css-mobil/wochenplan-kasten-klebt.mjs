// 08.11.2026 · E1 (A 6e73) : dès 600 px le Kasten ouvert reste collé en bas de la fenêtre ; m1 : « HEUTE » ne dépasse pas .wm.
// Usage : node scripts/css-mobil/wochenplan-kasten-klebt.mjs <url> <sortie.json> [mutant]
//   mutant = « nicht-klebend » : la sonde force .k2-detail{position:static} (le Kasten d'avant) et DOIT rougir.
//   mutant = « klebt-niedrig » : collé aussi en fenêtre basse (E2 non corrigé) ; « ohne-j-raum » : padding-right 0 (E3 non corrigé). Chacun DOIT rougir.
// E2 (C.rel-css 6ics) : Kasten collé → bande libre entre la tête collée (.mainbar + .wm-kopfzeile) et le Kasten ≥ 80 px (deux lignes du plan) ;
//   fenêtre basse (≥ 600 de large, < 600 de haut) → feuille fixe, sous la .mainbar.
// E3 (6ics) : aucun bouton ou lien du Kasten sous le J (.jd-knopf, elementFromPoint), Kasten ouvert puis à CHAQUE position de son défilement (pas de 24 px).
// Mesure, après un clic sur la PREMIÈRE ligne du plan (.wm-zl) : la distance entre la ligne tapée et le Kasten
// (≤ 1 hauteur de fenêtre), le Kasten visible dans la fenêtre, la page qui ne saute pas ; et le dépassement de .wm-today hors de .wm.
import "../sondes-garde/nur-vitest.cjs";   // 14.11 · sondes-garde (train 34) : refuse hors vitest / garde / piège
import { writeFileSync } from "node:fs"; const { chromium } = (await import("../lib/playwright-garde.mjs"));
const U = process.argv[2], OUT = process.argv[3], ART = process.argv[4] || "", MUTANT = ART === "nicht-klebend";
const G = [[390, 844], [600, 900], [667, 375], [844, 390], [768, 1024], [1024, 768], [1440, 900]];
const b = await chromium.launch(); const out = []; let rot = 0;
// La page prete : connexion, ecran du plan, cloches fermees, mutants poses.
async function pageBereit(w, h) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 })).newPage();
  const fe = []; p.on("pageerror", (e) => fe.push(e.message));
  await p.goto(U + "/plan?dev=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
  await p.getByText("Administrator", { exact: true }).first().click(); await p.waitForTimeout(5000);
  await p.evaluate(() => { history.pushState({}, "", "/plan" + location.search); dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
  await p.waitForFunction(() => !!document.querySelector(".wm .wm-zl"), null, { timeout: 90000 }); await p.waitForTimeout(1500);
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(() => null);
  if (MUTANT) await p.addStyleTag({ content: ".k2-detail{position:static!important;max-height:none!important}" });
  if (ART === "klebt-niedrig") await p.addStyleTag({ content: "@media (min-width:600px) and (max-height:599px){.k2-detail{position:sticky!important;left:auto!important;right:auto!important;border-radius:0!important}}" });
  if (ART === "ohne-j-raum") await p.addStyleTag({ content: ".k2-detail{padding-right:0!important}" });
  return { p, fe };
}

// TEMOIN (decision M4, 19:20Z) — LE PREMIER CONTACT, SANS VERDICT.
// Kasten ouvert sur la TOUTE PREMIERE ligne du plan : l en-tete colle du plan n est pas encore
// epingle, il est dans le flux, et la bande qui reste est celle-la. C est une MESURE, pas une
// regle : aucun rouge n en depend, le verdict se prend sur la ligne du milieu. Page A PART,
// pour ne pas laisser un Kasten ouvert devant la ligne du milieu — il intercepte le clic (vu).
async function temoinErsteZeile(w, h) {
  const { p } = await pageBereit(w, h);
  const z = p.locator(".wm .wm-zl").first(); await z.scrollIntoViewIfNeeded();
  await z.click(); await p.waitForSelector("#k2-detail").catch(() => null); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    const kk = document.getElementById("k2-detail"); if (!kk) return null;
    const k = kk.getBoundingClientRect(); let kopf = 0;
    for (const e of document.querySelectorAll(".wm *")) { if (kk.contains(e)) continue; const cs = getComputedStyle(e);
      if (cs.position !== "sticky" && cs.position !== "fixed") continue; const q = e.getBoundingClientRect();
      if (q.height && q.bottom < k.top + 1) kopf = Math.max(kopf, q.bottom); }
    return { band: Math.round(k.top - kopf), kopf: Math.round(kopf), kTop: Math.round(k.top), pos: getComputedStyle(kk).position };
  });
  await p.context().close();
  return r;
}

for (const [w, h] of G) {
  const ersteZeile = await temoinErsteZeile(w, h);   // temoin : le premier contact, sans verdict
  const { p, fe } = await pageBereit(w, h);
  const heute = await p.evaluate(() => { const wm = document.querySelector(".wm"); if (!wm) return []; const r = wm.getBoundingClientRect(); return [...document.querySelectorAll(".wm .wm-today")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const q = e.getBoundingClientRect(); return Math.round(Math.max(0, q.right - r.right, r.left - q.left)); }); });
  // 14.11.2026 · train 41 (M1.allumage, décision M4 18:34Z) — LA LIGNE TAPÉE EST AU MILIEU DU PLAN,
  // plus la toute première. L'en-tête collé du plan (.wm-kopfzeile) ne s'ÉPINGLE qu'une fois la page
  // défilée : sur la toute première ligne il est encore dans le flux et occupe 385 px des 1024 en
  // 768x1024, ce qui laisse 17 px de bande — un chiffre qui dit la position de l'en-tête, pas le
  // Kasten. Dès que l'en-tête est épinglé (kopf 130), la bande vaut 259 px : mesuré, à +300, +800 et
  // +1600 px de défilement. La ligne du milieu est aussi le geste ordinaire. Le cas du HAUT du plan
  // reste MESURÉ, sans verdict : `ersteZeile` ci-dessous, et le banc addb l'épingle (17 px).
  const zeilen = await p.locator(".wm .wm-zl").all();
  const zeile = p.locator(".wm .wm-zl").nth(Math.min(Math.floor(zeilen.length / 2), Math.max(zeilen.length - 1, 0)));
  await zeile.evaluate((el) => el.setAttribute("data-sonde-zeile", "1"));   // la MESURE lit la ligne tapee, pas la premiere
  await zeile.scrollIntoViewIfNeeded();
  const vor = await p.evaluate(() => scrollY + ((document.querySelector(".main") || {}).scrollTop || 0));
  await zeile.click(); await p.waitForSelector("#k2-detail"); await p.waitForTimeout(1800);
  const m = await p.evaluate(() => {
    const k = document.getElementById("k2-detail").getBoundingClientRect(); const z = (document.querySelector('.wm .wm-zl[data-sonde-zeile="1"]') || document.querySelector(".wm .wm-zl")).getBoundingClientRect();
    const kk = document.getElementById("k2-detail");
    // bande libre : du bas de la tête collée du plan (éléments sticky de .wm au-dessus du Kasten) au haut du Kasten
    let kopf = 0; for (const e of document.querySelectorAll(".wm *")) { if (kk.contains(e)) continue; const cs = getComputedStyle(e); if (cs.position !== "sticky" || cs.top === "auto") continue; const q = e.getBoundingClientRect(); if (q.height > 0 && q.top < k.top && q.bottom > kopf) kopf = q.bottom; }
    const unterJ = () => { const j = document.querySelector(".jd-knopf"); if (!j) return { j: null, n: 0, was: [] }; const jr = j.getBoundingClientRect(); if (!jr.width) return { j: null, n: 0, was: [] }; const was = [];
      for (const e of kk.querySelectorAll("button,a[href],[role=button],input,select")) { const q = e.getBoundingClientRect(); if (!q.width || !q.height) continue;
        // partie VISIBLE : coupée par chaque ancêtre qui défile (le Kasten, et p. ex. la table d équipe .k2-teamwrap qui défile en largeur)
        let l = q.left, rr = q.right, t = q.top, u = Math.min(q.bottom, innerHeight);
        for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== "visible" || s.overflowY !== "visible") { const c = a.getBoundingClientRect(); if (s.overflowX !== "visible") { l = Math.max(l, c.left); rr = Math.min(rr, c.right); } if (s.overflowY !== "visible") { t = Math.max(t, c.top); u = Math.min(u, c.bottom); } } if (a === kk) break; }
        if (u <= t || rr <= l) continue; if (!(rr > jr.left && l < jr.right && u > jr.top && t < jr.bottom)) continue;
        const x = (Math.max(l, jr.left) + Math.min(rr, jr.right)) / 2, y = (Math.max(t, jr.top) + Math.min(u, jr.bottom)) / 2, oben = document.elementFromPoint(x, y);
        if (oben && j.contains(oben)) was.push((e.innerText || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 24)); }
      return { j: [Math.round(jr.left), Math.round(jr.top), Math.round(jr.right), Math.round(jr.bottom)], n: was.length, was }; };
    const j0 = unterJ(); const alle = new Set(j0.was); let schritte = 0;
    for (let y = 24; y < kk.scrollHeight; y += 24) { kk.scrollTop = y; schritte += 1; for (const x of unterJ().was) alle.add(x); if (kk.scrollTop < y) break; }
    kk.scrollTop = kk.scrollHeight; const j1 = unterJ(); for (const x of j1.was) alle.add(x); j1.n = alle.size; j1.was = [...alle]; j1.schritte = schritte; kk.scrollTop = 0;
    const mb = document.querySelector(".mainbar"); const mbB = mb ? Math.round(mb.getBoundingClientRect().bottom) : 0;
    return { mbB, band: Math.round(k.top - kopf), kopf: Math.round(kopf), padR: getComputedStyle(kk).paddingRight, j0, j1, kTop: Math.round(k.top), kBottom: Math.round(k.bottom), kH: Math.round(k.height), zTop: Math.round(z.top), zBottom: Math.round(z.bottom), H: innerHeight, pos: getComputedStyle(document.getElementById("k2-detail")).position, scroll: scrollY + ((document.querySelector(".main") || {}).scrollTop || 0) };
  });
  m.ersteZeile = ersteZeile;   // temoin, jamais un verdict
  const R = [];
  const abstand = Math.max(0, m.kTop - m.zBottom, m.zTop - m.kBottom);
  if (abstand > m.H) R.push({ art: "abstand", was: `${abstand} px > ${m.H}` });
  if (!(m.kTop < m.H && m.kBottom > 0)) R.push({ art: "kasten-ausser-sicht", was: `${m.kTop}..${m.kBottom}` });
  if (!(m.zBottom > 0 && m.zTop < m.H)) R.push({ art: "zeile-ausser-sicht", was: `${m.zTop}..${m.zBottom}` });
  if (m.pos === "sticky" && m.band < 80) R.push({ art: "plan-verdeckt", was: `Band ${m.band} px < 80` });
  if (w >= 600 && h < 600 && m.pos !== "fixed") R.push({ art: "niedrig-nicht-blatt", was: m.pos });
  if (m.pos === "fixed" && m.kTop < m.mbB) R.push({ art: "blatt-ueber-mainbar", was: `${m.kTop} < ${m.mbB}` });
  if (m.j0.n) R.push({ art: "unter-j-offen", was: m.j0.was.join("|") });
  if (m.j1.n) R.push({ art: "unter-j-defilement", was: m.j1.was.join("|") });
  for (const d of heute) if (d > 1) R.push({ art: "heute-ragt", was: d });
  if (fe.length) R.push({ art: "pageerror", was: fe[0].slice(0, 90) });
  out.push({ w, h, abstand, sprung: Math.round(m.scroll - vor), ...m, heute, R }); rot += R.length;
  await p.context().close();
}
await b.close(); writeFileSync(OUT, JSON.stringify({ mutant: ART || false, rot, out }, null, 1));
console.log(`Wochenplan · Kasten collé${ART ? " (MUTANT " + ART + ")" : ""} : ${G.length} tailles, ${rot} rouge(s)`);
for (const e of out) console.log(`${e.w}x${e.h} pos=${e.pos} Abstand=${e.abstand} Zeile ${e.zTop}..${e.zBottom} Kasten ${e.kTop}..${e.kBottom} Band=${e.band} J=${e.j0.n}/${e.j1.n} padR=${e.padR} Sprung=${e.sprung} heute=${JSON.stringify(e.heute)}`, e.R.length ? JSON.stringify(e.R).slice(0, 160) : "");
