// 08.11.2026 · ma-v22-k5 (B.k5) · Nachweis option (a) : la carte « Unterweisungen im Team-Chat
// (Lesebestätigung) » (GruppenNachweise, livrée par B.dispo, coord/ma-gruppen-nachweis bf32fbfa94)
// MONTÉE dans MaProfil (jamais sous viewAs), vue sur l'app RÉELLE : dev `npx vite`,
// ?dev=ma&mid=dorian-hellmann&welt=ma → Profil ; données de démonstration ERFUNDEN ; toute
// requête hors localhost est coupée. 14 tailles × clair/sombre.
// Contrôles :
//   fehlt     la carte n'est pas dans le Profil ;
//   quer      la page défile en largeur ;
//   hors      la carte sort de l'écran ;
//   deborde   un enfant dépasse la carte ;
//   aligne    la carte n'a pas les bords de sa voisine ;
//   verdeckt  amenée dans la vue par un DOIGT (seuls les conteneurs auto/scroll défilent, jamais
//             un overflow:hidden — la leçon B1), elle n'est pas le premier élément sous le doigt.
// Usage : node scripts/css-mobil/ma-v22-k5-nachweise-app.mjs [url] [sortie.json]   (EXIT 1 si un constat)
// Contre-preuve : GEGENPROBE=1 décale la carte de 40 px → constats attendus (hors/aligne/deborde).
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = (await import("../lib/playwright-garde.mjs"));

const BASIS = process.argv[2] || "http://localhost:5291", AUS = process.argv[3] || null;
const GROESSEN = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [412, 915], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1920, 1080]];
const KARTE = '[data-anker="profil.gruppen-nachweise"]';

const pruefen = (sel) => {
  const R = []; const W = innerWidth;
  if (document.documentElement.scrollWidth > W + 1) R.push("quer " + document.documentElement.scrollWidth);
  const k = document.querySelector(sel); if (!k) return ["fehlt"];
  // ce qu'un doigt peut faire : défiler les conteneurs auto/scroll seulement
  for (let a = k.parentElement; a; a = a.parentElement) {
    const cs = getComputedStyle(a);
    const q = a === document.documentElement || a === document.body ? { top: 0, bottom: innerHeight } : a.getBoundingClientRect();
    if (!/(auto|scroll)/.test(cs.overflowY) && a !== document.documentElement) continue;
    const r = k.getBoundingClientRect();
    const box = a === document.documentElement ? null : a;
    // « instant » : la page a scroll-behavior:smooth ; un doigt pose la vue, on mesure après
    const dy = r.top < q.top + 60 ? r.top - q.top - 60 : r.top > q.bottom - 60 ? r.top - q.bottom + 120 : 0;
    if (dy) (box || window).scrollBy({ top: dy, behavior: "instant" });
  }
  const kr = k.getBoundingClientRect();
  if (kr.left < -1 || kr.right > W + 1) R.push(`hors ${Math.round(kr.left)}..${Math.round(kr.right)}`);
  for (const e of k.querySelectorAll("*")) { const r = e.getBoundingClientRect(); if (r.width > 2 && (r.right > kr.right + 1 || r.left < kr.left - 1)) { R.push("deborde " + (e.className || e.tagName)); break; } }
  const par = k.previousElementSibling;
  if (par && par.getBoundingClientRect().width > 2) { const pr = par.getBoundingClientRect(); if (Math.abs(pr.left - kr.left) > 2 || Math.abs(pr.right - kr.right) > 2) R.push(`aligne ${Math.round(kr.left)}..${Math.round(kr.right)} ≠ ${Math.round(pr.left)}..${Math.round(pr.right)}`); }
  const o = document.elementFromPoint(kr.left + Math.min(20, kr.width / 2), kr.top + Math.min(10, kr.height / 2));
  if (!o || !k.contains(o)) R.push("verdeckt " + (o ? (typeof o.className === "string" && o.className) || o.tagName : "rien"));
  return R;
};

const b = await chromium.launch(); const aus = {}; let befunde = 0;
for (const theme of ["light", "dark"]) for (const [w, h] of GROESSEN) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  await p.route("**/*", (r) => (new URL(r.request().url()).hostname === "localhost" ? r.continue() : r.abort()));
  const fe = []; p.on("pageerror", (e) => fe.push(e.message));
  await p.goto(BASIS + "/?dev=ma&mid=dorian-hellmann&welt=ma", { waitUntil: "networkidle" });
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await p.getByRole("button", { name: /^Profil/ }).first().tap(); await p.waitForTimeout(1200);
  for (const x of await p.locator(".nbell-ruf .nbell-ruf-x").all()) await x.tap({ timeout: 1000 }).catch(() => {});   // le toast passager de la démo, fermé par son ×
  await p.waitForSelector(KARTE, { timeout: 4000 }).catch(() => {});
  if (process.env.GEGENPROBE === "1") await p.addStyleTag({ content: ".tg-nachweise{margin-left:-40px}" });   // ROUGE prouvé : la carte décalée doit tomber
  const R = await p.evaluate(pruefen, KARTE);
  if (fe.length) R.push("pageerror " + fe[0].slice(0, 90));
  aus[theme + " " + w + "x" + h] = R; if (R.length) { befunde++; console.log(theme, w + "x" + h, R.join(" | ")); }
  await p.close();
}
await b.close();
if (AUS) writeFileSync(AUS, JSON.stringify(aus, null, 1));
console.log("ansichten", Object.keys(aus).length, "mit befund", befunde);
process.exit(befunde ? 1 : 0);
