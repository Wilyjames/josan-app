// ============================================================
//  08.11.2026 · MA-DESIGN-2c — Plan, feuille « Leistungsnachweis hochladen » (inventaire n°4 et n°24). App réelle du
//  serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, lun. 17:30, semaine précédente : le LN refusé du ven. 06.11 se redépose) — jamais staging ni prod — clair ET sombre, 320 / 390 / 1440.
//  Rouge si :
//   · datum   : un champ von/bis n'est pas le DatumFeld de la maison, ou < 44 de haut, ou montre « tt.mm.jjjj » ;
//   · emoji   : une émoticône dans la feuille (📄 📎 → icônes au trait) ;
//   · zeile   : « Datei wählen & hochladen » sur plus d'une ligne, ou coupé (texte plus large que son bouton) ;
//   · kontrast: le bouton principal actif < 3:1 sur la feuille, ou son texte < 4,5:1 (C, css2 pdan : sombre) ;
//   · fehler  : bis avant von ne montre pas l'erreur (aria-invalid, message, envoi désactivé avec motif) ;
//   · offen   : la feuille ne s'ouvre pas.
//  `--mutant` : le pied empilé retiré (classe mx-q-stapel ôtée) — la sonde DOIT voir rouge (libellé coupé ou replié).
//  Usage : node scripts/css-mobil/ma-ln-blatt.mjs [url] [sortie.json] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-ln-blatt.json";
const G = [[320, 700], [390, 844], [1440, 900]];
const BLATT = '.maapp [role="dialog"]:has(.mx-q-stapel)';

function messen(sel) {
  const R = []; const b = document.querySelector(sel); if (!b) return [{ art: "offen" }];
  const felder = b.querySelectorAll(".mx-fld");
  const daten = [...felder].filter((f) => /von|bis/i.test(f.firstChild && f.firstChild.textContent || ""));
  for (const f of daten) {
    const d = f.querySelector(".datum-feld"); if (!d) { R.push({ art: "datum", kein: "DatumFeld" }); continue; }
    const h = d.getBoundingClientRect().height; if (h < 43.5) R.push({ art: "datum", h });
    if (/tt\.mm|jjjj|dd\.mm/i.test(d.textContent)) R.push({ art: "datum", text: d.textContent });
  }
  if (daten.length !== 2) R.push({ art: "datum", anzahl: daten.length });
  const em = [...b.textContent].filter((c) => /\p{Extended_Pictographic}/u.test(c)); if (em.length) R.push({ art: "emoji", em: em.join("") });
  const k = [...b.querySelectorAll(".mx-sh-f button")].find((x) => /Datei wählen/.test(x.textContent));
  if (!k) R.push({ art: "zeile", fehlt: true });
  else {
    const s = k.querySelector("span") || k; const lh = parseFloat(getComputedStyle(s).lineHeight) || parseFloat(getComputedStyle(s).fontSize) * 1.3;
    const r = s.getBoundingClientRect(); const kr = k.getBoundingClientRect();
    if (r.height > lh * 1.5) R.push({ art: "zeile", h: r.height, lh });
    if (s.scrollWidth > s.clientWidth + 0.5 || r.right > kr.right + 0.5 || r.left < kr.left - 0.5) R.push({ art: "zeile", coupe: [s.scrollWidth, s.clientWidth, r.right, kr.right] });
  }
  // kontrast (C, css2 pdan) : le bouton principal ACTIF — fond ≥ 3:1 sur la feuille, texte ≥ 4,5:1 sur son fond
  const rgb = (x) => (x.match(/[\d.]+/g) || []).map(Number);
  const lum = (c) => { const [r, g, bb] = c.slice(0, 3).map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * bb; };
  const kon = (p, q) => { const [x, y] = [lum(p), lum(q)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  if (k && !k.disabled) {
    const kb = rgb(getComputedStyle(k).backgroundColor); const fb = rgb(getComputedStyle(b).backgroundColor);
    const f = kon(kb, fb); const t = kon(rgb(getComputedStyle(k).color), kb);
    if (f < 3 || t < 4.5) R.push({ art: "kontrast", fond: +f.toFixed(2), texte: +t.toFixed(2) });
  }
  return R;
}

const b = await chromium.launch(); const out = { mutant: MUTANT, tailles: {} }; let rot = 0;
for (const thema of ["hell", "dunkel"]) for (const [w, h] of G) {
  const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T17:30:00+01:00"));
  await p.goto(BASIS + "/ma/plan?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator(".maapp nav button, .maapp .mx-side button, .maapp .mx-tabbar button").filter({ hasText: "Plan" }).first().click(); await p.waitForTimeout(1200);
  let R = [];
  // KW46 : les LN sont « digital erfasst » ; le LN REFUSÉ du ven. 06.11 (heute-nach.png) est en KW45 → semaine précédente
  const zurueck = p.locator('.maapp [aria-label="Vorherige Woche"]').first(); if (await zurueck.count()) { await zurueck.click(); await p.waitForTimeout(1200); }
  let ln = p.locator('.maapp [data-anker="mitarbeiter-ln"]').filter({ visible: true });
  if (!(await ln.count()) && w < 1024) { const karte = p.locator(".maapp .mx-sc").filter({ visible: true }).first(); if (await karte.count()) { await karte.click(); await p.waitForTimeout(900); } ln = p.locator('.maapp [data-anker="mitarbeiter-ln"]').filter({ visible: true }); }
  if (!(await ln.count())) R = [{ art: "offen", fehlt: "knopf" }];
  else {
    await ln.first().scrollIntoViewIfNeeded(); await ln.first().click(); await p.waitForTimeout(900);
    if (MUTANT) await p.evaluate(() => document.querySelectorAll(".maapp .mx-q-stapel").forEach((e) => e.classList.remove("mx-q-stapel")));
    R = await p.evaluate(messen, MUTANT ? '.maapp [role="dialog"]:has(.mx-sh-f)' : BLATT);
    if (!MUTANT) {
      // bis avant von : l'erreur de la palette
      const bis = p.locator(BLATT + " .mx-fld .datum-feld input").nth(1);
      if (await bis.count()) {
        await bis.fill("2026-11-01"); await p.waitForTimeout(400);
        const f = await p.evaluate((sel) => { const b = document.querySelector(sel); const i = b.querySelectorAll(".mx-fld .datum-feld input")[1];
          const k = [...b.querySelectorAll(".mx-sh-f button")].find((x) => /Datei wählen/.test(x.textContent));
          const rand = getComputedStyle(i.closest(".datum-feld")).boxShadow;
          return { inv: i.getAttribute("aria-invalid"), msg: !!b.querySelector('[role="alert"]'), aus: !!(k && k.disabled && k.title), rand }; }, BLATT);
        if (f.inv !== "true" || !f.msg || !f.aus) R.push({ art: "fehler", ...f });
      } else R.push({ art: "fehler", fehlt: "bis" });
    }
  }
  out.tailles[`${thema}-${w}`] = R; rot += R.length; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log("rot", rot); process.exit(rot ? 1 : 0);
