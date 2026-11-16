// ============================================================
//  08.11.2026 · B.ma2 · MJ-T2 (C.rel-dt rjyy/ycwf, sonde de référence rangee-ouv.mjs sur
//  coord/preuves-dt-final 7593a6d671) — LA RANGÉE D'ENVOI À L'OUVERTURE DU FIL.
//  App réelle sur le serveur de dev LOCAL (`npx vite --port 5201`, ?demo=ma) — jamais prod ni staging.
//  Fil d'Abteilung ouvert, AUCUN défilement de la sonde (on ne centre pas la cible), 14 tailles ×
//  clair/sombre. Pour 🎤, 📎, ➤ et la zone de texte, rouge si :
//   hors-ecran   la boîte n'est pas entière dans la fenêtre
//   verdeckt     en un des 5 points (centre, puis ±35 % en x et ±30 % en y — pas les coins arrondis), elementFromPoint n'est pas
//                la cible (p. ex. ma-tabbar, josan-knopf)
//   unter-tabbar le bas de la cible passe sous le haut de la barre d'onglets fixe
//   unter-josan  la boîte de la cible chevauche celle du bouton flottant Josan ([data-anker=josan-knopf])
//   tap-senden   (MJ-T3, C.rel-dt scsy) un VRAI tap/clic au centre de ➤, texte saisi, n'envoie pas :
//                le texte reste, ou l'écran quitte le fil (p. ex. bascule sur « Heute »)
//  Usage : node scripts/css-mobil/ma-chat-plus-rangee.mjs [url] [sortie.json]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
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
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2; const P = [[cx, cy], [cx - b.width * 0.35, cy], [cx + b.width * 0.35, cy], [cx, cy - b.height * 0.3], [cx, cy + b.height * 0.3]];
    for (const [x, y] of P) {
      const o = document.elementFromPoint(x, y);
      if (!o || !(o === e || e.contains(o))) { R.push({ art: "verdeckt", was: n, von: o ? ((o.closest("[data-anker]") || o).getAttribute("data-anker") || String(o.className).split(" ")[0]) : "rien" }); break; }
    }
    const jk = document.querySelector('[data-anker="josan-knopf"]');
    if (jk && getComputedStyle(jk).display !== "none") { const j = jk.getBoundingClientRect();
      if (j.width && j.left < b.right && j.right > b.left && j.top < b.bottom && j.bottom > b.top) R.push({ art: "unter-josan", was: n, josan: [Math.round(j.left), Math.round(j.top)] }); }
  }
  return R;
};
const b = await chromium.launch(); const out = []; let rot = 0;
// Deux scènes : (A) ?demo=ma, Dorian, fil Verwaltung, téléphone émulé (isMobile/hasTouch sous 900 px) ;
// (B) celle de C.rel-dt (rangee-ouv/t2fix) : /ma/chat?dev=ma, Fabian, onglet Team, DERNIER fil, sans émulation
// (c'est là que le bouton Josan se posait sur ➤ en portrait, MJ-T3).
const SZENEN = (process.env.RANGEE_SZENEN || "A,B").split(",");
for (const szene of SZENEN) for (const thema of ["hell", "dunkel"]) for (const [w, h] of G) {
  const mobil = szene === "A" && w < 900;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobil, hasTouch: mobil, colorScheme: thema === "dunkel" ? "dark" : "light" });
  const p = await ctx.newPage();
  if (szene === "A") {
    await p.goto(BASIS + "/?demo=ma&mid=enno-sandmark", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(2500);
    if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await p.click('[data-anker="ma-tab-chat"]'); await p.waitForTimeout(1200);
    await p.click('[data-anker="ma-chat.fil.a_verwaltung_enno-sandmark"]'); await p.waitForTimeout(2500);
  } else {
    await p.goto(BASIS + "/ma/chat?dev=ma&mid=arvid-brachfeld", { waitUntil: "domcontentloaded", timeout: 60000 });
    await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 120000 }); await p.waitForTimeout(1200);
    if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(600); }
    await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1000);
    await p.locator("[data-anker^='ma-chat.fil.']").last().evaluate((e) => e.click()); await p.waitForTimeout(2000);
  }
  // la cloche de rappel se masque par une feuille de style : retirer ses nœuds sous React fait planter le rendu suivant
  await p.addStyleTag({ content: ".nbell-ruf{display:none!important}" });
  const R = [];
  for (const e of await p.evaluate(messen)) R.push({ wann: "ouverture", ...e });
  // le vrai tap sur ➤ : un texte, puis le doigt (ou la souris) au centre de ➤, sans défiler
  const ta = p.locator("textarea.chat-ta").first();
  if (await ta.count()) {
    await ta.evaluate((t) => { const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set; set.call(t, "Sonde MJ-T3"); t.dispatchEvent(new Event("input", { bubbles: true })); });
    await p.waitForTimeout(200);
    const m = await p.evaluate(() => { const s = document.querySelector(".chat-send-row .sendbtn").getBoundingClientRect(); return [s.left + s.width / 2, s.top + s.height / 2]; });
    if (mobil) await p.touchscreen.tap(m[0], m[1]); else await p.mouse.click(m[0], m[1]);
    await p.waitForTimeout(1200);
    const nach = await p.evaluate(() => ({ fil: !!document.querySelector("textarea.chat-ta"), text: (document.querySelector("textarea.chat-ta") || {}).value || "",
      gesendet: [...document.querySelectorAll(".bubbles")].some((x) => x.textContent.includes("Sonde MJ-T3")) }));
    if (!nach.fil || nach.text || !nach.gesendet) R.push({ wann: "tap", art: "tap-senden", was: nach });
  } else R.push({ wann: "tap", art: "fehlt", was: "textarea" });
  out.push({ szene, thema, w, h, R }); rot += R.length; await ctx.close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ basis: BASIS, rot, out }, null, 1));
console.log(`ma-chat-plus rangée d'envoi à l'ouverture : ${out.length} mesures, ${rot} rouge(s)`); for (const e of out) if (e.R.length) console.log(e.szene, e.thema, e.w + "x" + e.h, JSON.stringify(e.R));
process.exit(rot ? 1 : 0);
