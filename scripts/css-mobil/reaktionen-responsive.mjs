// ============================================================
//  07.11.2026 · TEAM-CHAT ÉTAPE 4 — CONTRÔLE RESPONSIVE des réactions (fil MA), condition
//  d acceptation (INFO xxhb) : 320, 375, 414, 768, 1024, 1440, 568×320, 844×390. App réelle sur
//  le serveur de dev LOCAL (`npx vite --port 5200`, ?demo=ma) — jamais prod ni staging.
//  Mesure : défilement horizontal, barre dans l écran (8 px de marge), au-dessus de la barre du
//  bas, chaque bouton ≥ 32 px et premier sous le doigt, fermeture par un toucher ailleurs ;
//  rmqa : sous une modale (.modal-bg posée par la sonde), au-dessus du FAB Team (.chat-fab).
//  Usage : node scripts/css-mobil/reaktionen-responsive.mjs [url] [sortie.json] [images]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync, mkdirSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://localhost:5200", AUS = process.argv[3] || "rk-responsive.json", BILDER = process.argv[4] || null;
const GROESSEN = [[320, 640], [375, 812], [414, 896], [768, 1024], [1024, 768], [1440, 900], [568, 320], [844, 390]];
if (BILDER) mkdirSync(BILDER, { recursive: true });
function messen() {
  const R = []; const W = innerWidth, H = innerHeight;
  if (document.documentElement.scrollWidth > W + 1) R.push({ art: "quer", was: document.documentElement.scrollWidth + ">" + W });
  const l = document.querySelector(".rk-leiste");
  if (!l) return { R: [{ art: "keine-leiste" }] };

  const lr = l.getBoundingClientRect(); R.dbg = { top: Math.round(lr.top), bottom: Math.round(lr.bottom), H };
  if (lr.left < -1 || lr.right > W + 1) R.push({ art: "leiste-breite", was: `${Math.round(lr.left)}..${Math.round(lr.right)}/${W}` });
  if (lr.left < 8 || lr.right > W - 8) R.push({ art: "rand", was: `${Math.round(lr.left)}..${Math.round(lr.right)}/${W}` });
  const tb = document.querySelector(".tabbar"); if (tb) { const t = tb.getBoundingClientRect(); if (lr.bottom > t.top + 1) R.push({ art: "ueber-tabbar", was: `${Math.round(lr.bottom)} > ${Math.round(t.top)}` }); }
  for (const k of l.querySelectorAll("button")) {
    const r = k.getBoundingClientRect();
    if (r.width < 32 || r.height < 32) R.push({ art: "klein", was: k.textContent + " " + Math.round(r.width) + "×" + Math.round(r.height) });
    const o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!o || !(o === k || k.contains(o))) R.push({ art: "verdeckt", was: k.textContent + " ← " + (o ? o.className : "rien") });
  }
  // rmqa : la barre passe SOUS une modale (.modal-bg, z 50) et AU-DESSUS du FAB Team (.chat-fab, z 45).
  const mitte = () => document.elementFromPoint(lr.left + lr.width / 2, lr.top + lr.height / 2);
  const bg = document.createElement("div"); bg.className = "modal-bg"; bg.setAttribute("data-sonde", "1"); document.body.appendChild(bg);
  const o1 = mitte(); if (o1 && (o1 === l || l.contains(o1))) R.push({ art: "über-Modal", was: "z " + getComputedStyle(l).zIndex });
  bg.remove();
  const fab = document.createElement("button"); fab.className = "chat-fab"; fab.setAttribute("data-sonde", "1");
  (document.querySelector(".macontent") || document.body).appendChild(fab);
  Object.assign(fab.style, { left: lr.left + "px", top: lr.top + "px", right: "auto", bottom: "auto" });
  const o2 = mitte(); if (!(o2 && (o2 === l || l.contains(o2)))) R.push({ art: "unter-FAB", was: o2 ? String(o2.className) : "rien" });
  fab.remove();
  const bar = document.querySelector(".tabbar"); if (bar && bar.getBoundingClientRect().bottom > H + 1) R.push({ art: "tabbar-weg" });
  return { R, breite: Math.round(lr.width), dbg: R.dbg };
}
const b = await chromium.launch(); const erg = []; let rot = 0;
for (const [w, h] of GROESSEN) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 }); const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(2500);
  await p.click('[data-anker="ma-tab-chat"]'); await p.waitForTimeout(1200);
  await p.click('[data-anker="ma-chat.fil.a_verwaltung_dorian-hellmann"]'); await p.waitForTimeout(1200);
  if (!(await p.locator(".bub").count())) {
    const ta = p.locator("textarea.chat-ta").first();
    await ta.fill("Frage zum Urlaubsantrag — bitte kurz zurückrufen, danke."); await ta.press("Enter"); await p.waitForTimeout(1500);
  }
  const bub = p.locator(".bub").last();
  if (!(await bub.count())) { erg.push({ w, h, R: [{ art: "keine-blase" }] }); rot++; await ctx.close(); continue; }
  await bub.scrollIntoViewIfNeeded(); await bub.dispatchEvent("contextmenu"); await p.waitForTimeout(400);
  const m = await p.evaluate(messen);
  if (BILDER) await p.screenshot({ path: `${BILDER}/reaktion-${w}x${h}.png` });
  await p.mouse.click(5, Math.round(h / 3)); await p.waitForTimeout(300);
  if (await p.locator(".rk-leiste").count()) m.R.push({ art: "bleibt-offen" });
  erg.push({ w, h, ...m }); rot += m.R.length;
  await ctx.close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ basis: BASIS, groessen: GROESSEN, rot, erg }, null, 1));
console.log(`réactions responsive : ${erg.length} mesures, ${rot} rouge(s)`); for (const e of erg) if (e.R.length) console.log(`${e.w}x${e.h} : ${e.R.map((r) => r.art + (r.was ? " (" + r.was + ")" : "")).join(" ; ")}`);
process.exit(rot ? 1 : 0);
