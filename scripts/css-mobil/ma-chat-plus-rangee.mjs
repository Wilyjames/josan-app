// ============================================================
//  08.11.2026 · B.ma2 · MJ-T2 (C.rel-dt rjyy/ycwf, sonde de référence rangee-ouv.mjs sur
//  coord/preuves-dt-final 7593a6d671) — LA RANGÉE D'ENVOI À L'OUVERTURE DU FIL.
//  App réelle sur le serveur de dev LOCAL (`npx vite --port 5201`, ?demo=ma) — jamais prod ni staging.
//  Fil d'Abteilung ouvert, AUCUN défilement de la sonde (on ne centre pas la cible), 14 tailles ×
//  clair/sombre. Pour 🎤, 📎, ➤ et la zone de texte, rouge si :
//   hors-ecran   la boîte n'est pas entière dans la fenêtre
//   verdeckt     l'élément au centre (elementFromPoint) n'est pas la cible (p. ex. ma-tabbar)
//   unter-tabbar le bas de la cible passe sous le haut de la barre d'onglets fixe
//  puis la même mesure page défilée tout en haut (le MA remonte lire) et tout en bas.
//  Usage : node scripts/css-mobil/ma-chat-plus-rangee.mjs [url] [sortie.json]
// ============================================================
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const BASIS = process.argv[2] || "http://localhost:5201"; const AUS = process.argv[3] || "ma-chat-plus-rangee.json";
const G = [[320,568],[568,320],[360,640],[375,667],[667,375],[390,844],[844,390],[414,896],[896,414],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const messen = () => {
  const R = []; const H = innerHeight;
  const tb = document.querySelector('[data-anker="ma-tabbar"]');
  const tTop = tb && getComputedStyle(tb).position === "fixed" ? tb.getBoundingClientRect().top : H;
  const Z = { mikro: '[data-anker="ma-chat.sprache"]', klammer: '[data-anker="ma-chat.anhaengen"]', senden: ".chat-send-row .sendbtn", text: "textarea.chat-ta" };
  for (const [n, s] of Object.entries(Z)) {
    const e = document.querySelector(s); if (!e) { R.push({ art: "fehlt", was: n }); continue; }
    const b = e.getBoundingClientRect();
    if (b.top < -1 || b.bottom > H + 1) { R.push({ art: "hors-ecran", was: n, y: [Math.round(b.top), Math.round(b.bottom)] }); continue; }
    if (b.bottom > tTop + 1) R.push({ art: "unter-tabbar", was: n, y: [Math.round(b.top), Math.round(b.bottom)], tabbar: Math.round(tTop) });
    const o = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    if (!o || !(o === e || e.contains(o))) R.push({ art: "verdeckt", was: n, von: o ? ((o.closest("[data-anker]") || o).getAttribute("data-anker") || String(o.className).split(" ")[0]) : "rien" });
  }
  return R;
};
const b = await chromium.launch(); const out = []; let rot = 0;
for (const thema of ["hell", "dunkel"]) for (const [w, h] of G) {
  const mobil = w < 900;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobil, hasTouch: mobil, colorScheme: thema === "dunkel" ? "dark" : "light" });
  const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.click('[data-anker="ma-tab-chat"]'); await p.waitForTimeout(1200);
  await p.click('[data-anker="ma-chat.fil.a_verwaltung_dorian-hellmann"]'); await p.waitForTimeout(2500);
  await p.evaluate(() => { for (const x of document.querySelectorAll(".nbell-ruf")) x.remove(); });
  const R = [];
  for (const e of await p.evaluate(messen)) R.push({ wann: "ouverture", ...e });
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })); await p.waitForTimeout(300);
  for (const e of await p.evaluate(messen)) R.push({ wann: "haut", ...e });
  await p.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })); await p.waitForTimeout(300);
  for (const e of await p.evaluate(messen)) R.push({ wann: "bas", ...e });
  out.push({ thema, w, h, R }); rot += R.length; await ctx.close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ basis: BASIS, rot, out }, null, 1));
console.log(`ma-chat-plus rangée d'envoi à l'ouverture : ${out.length} mesures, ${rot} rouge(s)`); for (const e of out) if (e.R.length) console.log(e.thema, e.w + "x" + e.h, JSON.stringify(e.R));
process.exit(rot ? 1 : 0);
