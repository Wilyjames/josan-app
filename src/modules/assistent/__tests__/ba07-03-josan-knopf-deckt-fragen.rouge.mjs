// ============================================================
//  BA-07 F3 · BANC .rouge (11.11.2026, M1.ba-07) — FAUTE pour A (styles.js) :
//  LE BOUTON FLOTTANT JOSAN COUVRE « FRAGEN » DU JOSAN-ASSISTENT.
//
//  Mesuré au banc local (build, monde PGlite, chefin et statistiker) :
//  .jd-knopf (fixed, right/bottom var(--sp-4), 56 px, styles.js:17961) se pose
//  sur le bouton « Fragen » de la barre collante `.ja-gross .ja-eingabe`
//  (styles.js:16629) : 1440×900 Fragen [1319..1393]×[842..886], Knopf
//  [1368..1424]×[828..884] — un clic sur la moitié droite de « Fragen » tombe
//  sur le Knopf ; idem 820×1180 et 1920×1080 (chefin). Sous 430 px le Knopf
//  est dans la barre du bas (styles.js:17979) : pas de conflit.
//  Correction proposée (styles.js, après la règle :19229) :
//    @media (min-width:431px){ .ja-gross .ja-eingabe{padding-right:calc(56px + var(--sp-4))} }
//  (La carte de l'écran laisse ~40 px à droite : le gabarit les reproduit.)
//  Ce banc pose la VRAIE feuille dans Chromium (1440 et 820 px) et sort en
//  code 1 tant que les deux rectangles se recouvrent.
//  node src/modules/assistent/__tests__/ba07-03-josan-knopf-deckt-fragen.rouge.mjs
// ============================================================
import process from "node:process";
import { chromium } from "playwright";
import { css } from "../../../styles.js";

const HTML = `<div style="padding:1900px 40px 0 280px"><div class="ja-gross" style="width:100%">
  <div class="ja-eingabe"><input class="inp ja-inp" style="flex:1"><button class="ja-ic ja-ic-gross">🎤</button>
  <button class="ja-btn ja-btn-stark" id="fragen">Fragen</button></div></div></div>
  <button class="jd-knopf" id="knopf">J</button>`;
const browser = await chromium.launch({ args: ["--no-sandbox"] });
let schlecht = 0;
for (const [w, h] of [[1440, 900], [820, 1180]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(`<!doctype html><html><head><style>${css}${process.env.PATCH || ""}</style></head><body style="margin:0">${HTML}</body></html>`);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const r = await page.evaluate(() => { const b = (id) => { const x = document.getElementById(id).getBoundingClientRect(); return [x.left, x.top, x.right, x.bottom].map(Math.round); };
    const f = b("fragen"), k = b("knopf"); return { f, k, ueber: !(k[0] >= f[2] || k[2] <= f[0] || k[1] >= f[3] || k[3] <= f[1]) }; });
  if (r.ueber) schlecht++;
  console.log(`${w}×${h}  ${r.ueber ? "ÜBERDECKT" : "frei"}  Fragen ${r.f.join(",")}  Knopf ${r.k.join(",")}`);
  await page.close();
}
await browser.close();
console.log(schlecht ? `ROUGE : le Knopf couvre « Fragen » (${schlecht} largeur(s))` : "VERT : « Fragen » libre");
process.exit(schlecht ? 1 : 0);
