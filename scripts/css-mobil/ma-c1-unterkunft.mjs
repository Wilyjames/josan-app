// ============================================================
//  08.11.2026 · B.c1-h · charte premium (B 15:25Z, point e) — les RANGÉES UNTERKUNFT du Profil (📆 📍 ☎ 🏗), mesurées avec le seed pseudonyme
//  (seedPalette.profil.js : « Pension Musterstadt (Test) », MA-13). App réelle, dev LOCAL (`npx vite --port 5179`). 320/390/1440, clair ET sombre. Rouges :
//   zeile-fehlt    l'une des 5 rangées (Unterkunft, 📆, 📍, ☎, 🏗) n'est pas rendue ;
//   groesse-mix    l'emoji d'une rangée n'a pas la taille de sa valeur (mélange de tailles dans une même rangée) ;
//   klebt          l'emoji touche sa valeur (écart < --sp-1 = 4 px, sur la même ligne) ;
//   ueberlauf      une valeur sort de la carte ou est coupée.
//  Mutant (--mutant) : une règle injectée grossit les emoji et les colle → ROUGE.
//  Usage : node scripts/css-mobil/ma-c1-unterkunft.mjs [url] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv.find((a) => a.startsWith("http")) || "http://localhost:5179"; const MUT = process.argv.includes("--mutant");
const b = await chromium.launch(); let rot = 0;
for (const thema of ["hell", "dunkel"]) for (const w of [320, 390, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: thema === "dunkel" ? "dark" : "light", timezoneId: "Europe/Berlin" });
  const p = await ctx.newPage(); const R = [];
  // 08.11 MA-DESIGN-2c : le séjour du semis commence en KW48 (lun. 23.11, décision A 17:01Z) — l'horloge s'y cale, les rangées restent mesurées.
  await p.clock.setFixedTime(new Date("2026-11-23T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/heute?dev=ma&welt=palette&mid=ma-13", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp", { timeout: 90000 }); await p.waitForTimeout(2000);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  const av = p.locator(".mx-avb");
  if (await av.first().isVisible()) { await av.first().click(); await p.waitForTimeout(500); await p.locator(".mx-sheet.on button").filter({ hasText: /Profil/ }).first().click(); }
  else { await p.locator('[data-anker="ma-tab-profil"]').first().click(); await p.waitForTimeout(500); await p.locator("button").filter({ hasText: /^MProfil$/ }).first().click(); }
  await p.waitForSelector('[data-anker="mitarbeiter-unterkunft"] .mx-kv', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500);
  if (MUT) await p.addStyleTag({ content: ".maapp .mx-kv>span{font-size:28px!important;margin-right:-30px!important;position:relative;z-index:1}" });
  const m = await p.evaluate(() => {
    const kv = document.querySelector('[data-anker="mitarbeiter-unterkunft"] .mx-kv'); if (!kv) return { R: [{ art: "zeile-fehlt", was: "pas de .mx-kv" }] };
    const R = [], k = [...kv.children], q = (e) => e.getBoundingClientRect(), card = q(kv.closest(".mx-card") || kv.parentElement), paare = [];
    for (let i = 0; i < k.length - 1; i += 2) paare.push([k[i], k[i + 1]]);
    if (paare.length !== 5) R.push({ art: "zeile-fehlt", was: paare.length + " rangées / 5" });
    const wort = ["Unterkunft", "📆", "📍", "☎", "🏗"];
    paare.forEach(([s, v], i) => {
      if (!s.textContent.includes(wort[i])) R.push({ art: "zeile-fehlt", was: wort[i] });
      const fs = getComputedStyle(s).fontSize, fv = getComputedStyle(v).fontSize; if (fs !== fv) R.push({ art: "groesse-mix", was: `${wort[i]} ${fs} ≠ ${fv}` });
      const a = q(s), c = q(v); if (Math.abs(a.top - c.top) < a.height && c.left - a.right < 3.99) R.push({ art: "klebt", was: `${wort[i]} écart ${(c.left - a.right).toFixed(1)} px` });
      if (c.right > card.right + 0.5 || c.left < card.left - 0.5 || v.scrollWidth > v.clientWidth + 1) R.push({ art: "ueberlauf", was: wort[i] });
    });
    return { R, n: paare.length, fs: getComputedStyle(k[2]).fontSize, ecart: +(q(k[3]).left - q(k[2]).right).toFixed(1) };
  });
  R.push(...m.R); rot += R.length;
  console.log(thema, w, `rangées ${m.n} · taille ${m.fs} · écart emoji→valeur ${m.ecart} px`, R.length ? JSON.stringify(R) : "");
  await ctx.close();
}
await b.close(); console.log(`ma-c1-unterkunft${MUT ? " MUTANT" : ""} : ${rot} rouge(s)`); process.exit(rot ? 1 : 0);
