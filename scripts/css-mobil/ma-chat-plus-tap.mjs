// ============================================================
//  07.11.2026 · B.ma2 · t-3 · MJ-S1 (C.rel-dt, chfb) — LE VRAI TAP SUR LE 🎤.
//  App réelle sur le serveur de dev LOCAL (`npx vite --port 5201`, ?demo=ma) — jamais prod ni staging.
//  Fil d'Abteilung ouvert, 14 tailles × clair/sombre. Rouges :
//   mikro-verdeckt   l'élément au centre du 🎤 (elementFromPoint) n'est pas le 🎤
//   menu-offen       un vrai tap au centre du 🎤 ouvre le menu 📎 (.chat-anh-menu)
//   klammer-schnitt  le 📎 sort de la rangée (bord gauche ou droit) ou son contenu déborde de sa boîte
//   klammer-verdeckt l'élément au centre du 📎 n'est pas le 📎
//   quer             défilement horizontal de la page
//   unter-tabbar     même page défilée au maximum, le 🎤 reste sous la barre d'onglets fixe (inatteignable)
//  Usage : node scripts/css-mobil/ma-chat-plus-tap.mjs [url] [sortie.json]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://localhost:5201"; const AUS = process.argv[3] || "ma-chat-plus-tap.json";
const G = [[320,568],[568,320],[360,640],[375,667],[667,375],[390,844],[844,390],[414,896],[896,414],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const b = await chromium.launch(); const out = []; let rot = 0;
for (const thema of ["hell", "dunkel"]) for (const [w, h] of G) {
  const mobil = w < 900;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobil, hasTouch: mobil, colorScheme: thema === "dunkel" ? "dark" : "light" });
  const p = await ctx.newPage(); const R = [];
  await p.goto(BASIS + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.click('[data-anker="ma-tab-chat"]'); await p.waitForTimeout(1200);
  await p.click('[data-anker="ma-chat.fil.a_verwaltung_dorian-hellmann"]'); await p.waitForTimeout(1200);
  await p.evaluate(() => { for (const x of document.querySelectorAll(".nbell-ruf")) x.remove(); });
  const mik = p.locator('[data-anker="ma-chat.sprache"]').first();
  if (!(await mik.count())) { out.push({ thema, w, h, R: [{ art: "kein-mikro" }] }); rot++; await ctx.close(); continue; }
  // comme un pouce : le 🎤 amené au milieu de l'écran (instantané). scrollIntoViewIfNeeded le croyait visible
  // alors qu'il était sous la barre d'onglets FIXE (1280×800 après la prod 680bd30511) : la page défile, elle le libère.
  await p.evaluate(() => document.querySelector('[data-anker="ma-chat.sprache"]').scrollIntoView({ block: "center", behavior: "instant" }));
  await p.waitForTimeout(300);
  const m = await p.evaluate(() => {
    const R = []; const W = innerWidth;
    if (document.documentElement.scrollWidth > W + 1) R.push({ art: "quer", was: document.documentElement.scrollWidth });
    const mk = document.querySelector('[data-anker="ma-chat.sprache"]'); const kl = document.querySelector('[data-anker="ma-chat.anhaengen"]');
    const row = mk.closest(".chat-send-row").getBoundingClientRect();
    const r = mk.getBoundingClientRect(); const o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!o || !(o === mk || mk.contains(o))) R.push({ art: "mikro-verdeckt", was: o ? (o.getAttribute("data-anker") || o.className || o.tagName) : "rien" });
    const k = kl.getBoundingClientRect();
    if (k.left < row.left - 1 || k.right > row.right + 1 || k.left < 0) R.push({ art: "klammer-schnitt", was: `${Math.round(k.left)}..${Math.round(k.right)} / ${Math.round(row.left)}..${Math.round(row.right)}` });
    if (kl.scrollWidth > kl.clientWidth + 1) R.push({ art: "klammer-schnitt", was: `inhalt ${kl.scrollWidth} > ${kl.clientWidth}` });
    const ok = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2);
    if (!ok || !(ok === kl || kl.contains(ok))) R.push({ art: "klammer-verdeckt", was: ok ? String(ok.className || ok.tagName) : "rien" });
    const tb = document.querySelector('[data-anker="ma-tabbar"]');
    if (tb && getComputedStyle(tb).position === "fixed") { const t = tb.getBoundingClientRect(); if (r.bottom > t.top + 1 && Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight) R.push({ art: "unter-tabbar", was: `${Math.round(r.bottom)} > ${Math.round(t.top)}` }); }
    return { R, mitte: [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)], mikro: Math.round(r.width), klammer: Math.round(k.width) };
  });
  R.push(...m.R);
  if (mobil) await p.touchscreen.tap(m.mitte[0], m.mitte[1]); else await p.mouse.click(m.mitte[0], m.mitte[1]);
  await p.waitForTimeout(500);
  if (await p.locator(".chat-anh-menu").count()) R.push({ art: "menu-offen" });
  out.push({ thema, w, h, mikro: m.mikro, klammer: m.klammer, R }); rot += R.length; await ctx.close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ basis: BASIS, rot, out }, null, 1));
console.log(`ma-chat-plus vrai tap 🎤 : ${out.length} mesures, ${rot} rouge(s)`); for (const e of out) if (e.R.length) console.log(e.thema, e.w + "x" + e.h, JSON.stringify(e.R));
process.exit(rot ? 1 : 0);
