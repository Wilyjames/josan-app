// ============================================================
//  08.11.2026 · MA-DESIGN-2c (inventaire premium n°7) — « Urlaub beantragen » (Stunden) ouvre une FEUILLE de la palette,
//  plus l'ancienne modale bleu nuit. App réelle du serveur de dev LOCAL (?dev=ma&welt=palette, MA-13) — jamais staging
//  ni prod — en clair ET en sombre, 320 / 390 / 1440. Rouge si :
//   · kopf     : le fond de l'en-tête n'est pas celui de la feuille (l'ancien bleu nuit, ou un dégradé) ;
//   · kontrast : titre < 4,5:1 sur ce fond ;
//   · ziel     : la croix « Schließen » < 44 × 44, ou sans nom accessible ;
//   · emoji    : une émoticône dans la feuille (📄 🏖 ✕ → icônes de la palette) ;
//   · fuss     : un bouton du pied < 44 de haut, ou son texte non centré ;
//   · dialog   : la feuille sans role="dialog" ;
//   · offen    : la feuille ne s'ouvre pas, ou la croix ne la ferme pas.
//  `--mutant` : les classes mx-q-ub* retirées après ouverture (l'ancienne modale) — la sonde DOIT voir rouge.
//  Usage : node scripts/css-mobil/ma-urlaub-blatt.mjs [url] [sortie.json] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-urlaub-blatt.json";
const G = [[320, 700], [390, 844], [1440, 900]];

function messen() {
  const R = []; const m = document.querySelector(".maapp .modal"); if (!m) return [{ art: "offen" }];
  const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 4).map(Number);
  const lum = (c) => { const [r, g, b] = c.slice(0, 3).map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const kon = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const h = m.querySelector(".modal-h"); const hs = getComputedStyle(h); const ms = getComputedStyle(m);
  if (hs.backgroundImage !== "none" || hs.backgroundColor !== ms.backgroundColor) R.push({ art: "kopf", kopf: hs.backgroundColor, blatt: ms.backgroundColor });
  const t = h.querySelector("b"); const k = kon(rgb(getComputedStyle(t).color), rgb(ms.backgroundColor));
  if (k < 4.5) R.push({ art: "kontrast", k: +k.toFixed(2) });
  const x = h.querySelector(".m-x"); const xr = x.getBoundingClientRect();
  if (xr.width < 43.5 || xr.height < 43.5 || !(x.getAttribute("aria-label") || "").trim()) R.push({ art: "ziel", gr: [xr.width, xr.height] });
  const em = [...m.textContent].filter((c) => /\p{Extended_Pictographic}/u.test(c) || c === "✕"); if (em.length) R.push({ art: "emoji", em: em.join("") });
  for (const b of m.querySelectorAll(".m-actions button")) {
    const r = b.getBoundingClientRect(); const s = getComputedStyle(b);
    if (r.height < 43.5 || !/center/.test(s.justifyContent + s.textAlign)) R.push({ art: "fuss", t: b.textContent.trim(), h: r.height, j: s.justifyContent });
  }
  if (m.getAttribute("role") !== "dialog") R.push({ art: "dialog" });
  return R;
}

const b = await chromium.launch(); const out = { mutant: MUTANT, tailles: {} }; let rot = 0;
for (const thema of ["hell", "dunkel"]) for (const [w, hh] of G) {
  const p = await b.newPage({ viewport: { width: w, height: hh }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/stunden?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator(".maapp nav button, .maapp .mx-side button, .maapp .mx-tabbar button").filter({ hasText: "Stunden" }).first().click(); await p.waitForTimeout(1200);
  const k = p.locator('[data-anker="ma-stunden-urlaub"]'); let R;
  if (!(await k.count())) R = [{ art: "offen", fehlt: "knopf" }];
  else {
    await k.first().scrollIntoViewIfNeeded(); await k.first().click(); await p.waitForTimeout(900);
    if (MUTANT) await p.evaluate(() => document.querySelectorAll('.maapp [class*="mx-q-ub"]').forEach((e) => [...e.classList].filter((c) => c.startsWith("mx-q-ub")).forEach((c) => e.classList.remove(c))));
    R = await p.evaluate(messen);
    const x = p.locator(".maapp .modal .modal-h .m-x"); if (await x.count()) { await x.click(); await p.waitForTimeout(500); if (await p.locator(".maapp .modal").count()) R.push({ art: "offen", zu: false }); }
  }
  out.tailles[`${thema}-${w}`] = R; rot += R.length; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log("rot", rot); process.exit(rot ? 1 : 0);
