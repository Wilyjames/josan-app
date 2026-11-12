// 08.11.2026 · ma-v22-k5 (B.k5) · Team MA : le Sakra-Kanal et les groupes sur l'app RÉELLE
// (dev `npx vite`, ?dev=ma&mid=dorian-hellmann&welt=ma → Team ; données de démonstration
// ERFUNDEN, aucun réseau hors localhost : tout le reste est coupé). 14 tailles × clair/sombre.
// Contrôles (verdict C.rel-css 20gr) :
//   B1  fenêtre Sakra : la tête « Mitglieder & Kontakt » est le PREMIER élément sous le doigt
//       une fois amenée dans la vue, et un VRAI tap l'ouvre (« Mitglieder ausblenden »).
//   m1  côté MA, la démo n'offre pas « + Neue Gruppe ».
//   m2  « Gruppe verwalten » (et « + Neue Gruppe » s'il existait) ≥ 44 px.
//   quer défilement horizontal de la page ; cible : un bouton de la fenêtre Sakra < 44 px.
// Usage : node scripts/css-mobil/ma-team-kanaele-tap.mjs [url] [sortie.json]   (EXIT 1 si un constat)
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = (await import("../lib/playwright-garde.mjs"));

const BASIS = process.argv[2] || "http://localhost:5291", AUS = process.argv[3] || null;
const GROESSEN = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [412, 915], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1920, 1080]];

// Ce qu'un DOIGT peut faire : défiler les seuls conteneurs « auto/scroll » (jamais un
// overflow:hidden, que seul le code sait défiler — c'est là que la tête se cachait, B1).
const unterDemFinger = (sel) => {
  const e = document.querySelector(sel); if (!e) return { fehlt: sel };
  for (let a = e.parentElement; a; a = a.parentElement) {
    const cs = getComputedStyle(a);
    if (!/(auto|scroll)/.test(cs.overflowY)) continue;
    const r = e.getBoundingClientRect(), q = a.getBoundingClientRect();
    if (r.top < q.top) a.scrollTop -= q.top - r.top + 8;
    else if (r.bottom > q.bottom) a.scrollTop += r.bottom - q.bottom + 8;
  }
  const r = e.getBoundingClientRect();
  const x = r.left + Math.min(r.width / 2, 12), y = r.top + r.height / 2;
  const o = document.elementFromPoint(x, y);
  return { frei: !!o && (o === e || e.contains(o)), wo: o ? (typeof o.className === "string" && o.className) || o.tagName : null, x, y, h: Math.round(r.height) };
};

const b = await chromium.launch(); const aus = {}; let befunde = 0;
for (const theme of ["light", "dark"]) for (const [w, h] of GROESSEN) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  await p.route("**/*", (r) => (new URL(r.request().url()).hostname === "localhost" ? r.continue() : r.abort()));
  await p.goto(BASIS + "/?dev=ma&mid=dorian-hellmann&welt=ma", { waitUntil: "networkidle" });
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await p.getByRole("button", { name: /^Team/ }).first().tap(); await p.waitForTimeout(900);
  const R = [];
  if (await p.locator('[data-anker="team.gruppen.neu"]').count()) R.push("m1 « Neue Gruppe » côté MA");
  // B1 — la fenêtre Sakra
  await p.locator('[data-anker="team.ma.sakra-kanal"]').tap(); await p.waitForTimeout(700);
  const kopf = '[data-anker="team.ma.sakra-kanal.fenster"] .kanal-head .linkbtn';
  const f = await p.evaluate(unterDemFinger, kopf);
  if (f.fehlt || !f.frei) R.push("B1 tête cachée sous " + (f.wo || f.fehlt));
  else {
    await p.touchscreen.tap(f.x, f.y); await p.waitForTimeout(300);   // vrai tap, au point, sans défilement par le code
    if (!/ausblenden/.test(await p.locator(kopf).innerText())) R.push("B1 le tap n'ouvre pas les Mitglieder");
  }
  for (const [t, hh] of await p.$$eval('[data-anker="team.ma.sakra-kanal.fenster"] button', (bs) => bs.filter((x) => !x.classList.contains("m-x") && x.getBoundingClientRect().width > 2).map((x) => [(x.innerText || "").trim().slice(0, 20), Math.round(x.getBoundingClientRect().height)])))
    if (hh < 44) R.push("cible " + t + " " + hh + " px");
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) R.push("quer");
  await p.locator('[data-anker="team.ma.sakra-kanal.fenster"] .m-x').tap(); await p.waitForTimeout(300);
  // m2 — la fenêtre d'un groupe
  await p.locator('[data-anker="team.gruppe"]').first().tap(); await p.waitForTimeout(500);
  const vw = await p.evaluate(() => { const e = document.querySelector('[data-anker="team.gruppe.verwalten"]'); return e ? Math.round(e.getBoundingClientRect().height) : null; });
  if (vw != null && vw < 44) R.push("m2 Gruppe verwalten " + vw + " px");
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) R.push("quer (Gruppe)");
  aus[theme + " " + w + "x" + h] = R; if (R.length) { befunde++; console.log(theme, w + "x" + h, R.join(" | ")); }
  await p.close();
}
await b.close();
if (AUS) writeFileSync(AUS, JSON.stringify(aus, null, 1));
console.log("ansichten", Object.keys(aus).length, "mit befund", befunde);
process.exit(befunde ? 1 : 0);
