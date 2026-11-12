// ============================================================
//  08.11.2026 · B.ma2 · t-4 · m-T1 (C.rel-dt) — LE CONTRASTE DES TEXTES DES CARTES DU CHAT MA.
//  App réelle en dev LOCAL (?demo=ma), le vrai balisage (ma-chat-plus-markup.mjs) posé dans les bulles d'un fil
//  ouvert, clair et sombre. Pour chaque texte des cartes (Termin, Umfrage, vocal, statut) : couleur calculée
//  contre le premier fond opaque des ancêtres ; rouge sous 4.5:1.
//  08.11.2026 · MJ-S2 (C.rel-dt nlb8) : chaque bulle du balisage est mesurée DEUX fois, chez autrui (.bub) et
//  chez l'auteur (.bub.me, fond doré en clair) ; + « Sprachnachricht abgelaufen » et « Gelöscht ».
//  Usage : node scripts/css-mobil/ma-chat-plus-kontrast.mjs <url> <markup.json> <sortie.json>
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { readFileSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://localhost:5201"; const M = JSON.parse(readFileSync(process.argv[3], "utf8")); const AUS = process.argv[4] || "ma-chat-plus-kontrast.json";
const SEL = [".ter-text small", ".ter-titel", ".ter-abgesagt", ".umf-hinweis", ".umf-zahl", ".umf-fuss", ".spr-dauer", ".cst-puce", ".spr-abgelaufen", ".bub-t > em"];
const b = await chromium.launch(); const out = []; let rot = 0;
for (const thema of ["hell", "dunkel"]) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: thema === "dunkel" ? "dark" : "light" })).newPage();
  await p.goto(BASIS + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.click('[data-anker="ma-tab-chat"]'); await p.waitForTimeout(1200);
  await p.click('[data-anker="ma-chat.fil.a_verwaltung_dorian-hellmann"]'); await p.waitForTimeout(1200);
  const R = await p.evaluate(({ M, SEL }) => {
    const bb = document.querySelector(".chatwrap .bubbles"); const z = document.createElement("div"); z.style.display = "contents";
    z.innerHTML = M.blasen + M.blasen.replace(/class="bub"/g, 'class="bub me"'); bb.appendChild(z);
    // rgb(a, b, c[, α]) en 0…255 ; color(srgb a b c [/ α]) (sortie de color-mix) en 0…1 : les deux ramenés à 0…255.
    const rgb = (s) => { const m = s.match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; const n = m.map(Number);
      if (/^color\(srgb/.test(s)) return [n[0] * 255, n[1] * 255, n[2] * 255, n.length > 3 ? n[3] : 1]; return [n[0], n[1], n[2], n.length > 3 ? n[3] : 1]; };
    const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let x = e; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if ((c[3] ?? 1) > 0.5) return c; } return [255, 255, 255, 1]; };
    const R = [];
    for (const s of SEL) for (const e of z.querySelectorAll(s)) {
      const v = rgb(getComputedStyle(e).color), h = fond(e); const L1 = lum(v), L2 = lum(h);
      const k = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      R.push({ sel: s + (e.closest(".bub.me") ? " (auteur)" : " (autrui)"), k: Math.round(k * 100) / 100 });
    }
    return R; }, { M, SEL });
  const min = {}; for (const r of R) min[r.sel] = Math.min(min[r.sel] ?? 99, r.k);
  for (const [s, k] of Object.entries(min)) { out.push({ thema, sel: s, k }); if (k < 4.5) rot++; }
  await p.context().close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ rot, out }, null, 1));
console.log(`ma-chat-plus contraste : ${out.length} mesures, ${rot} sous 4.5`); for (const e of out) console.log(e.thema, e.sel, e.k);
process.exit(rot ? 1 : 0);
