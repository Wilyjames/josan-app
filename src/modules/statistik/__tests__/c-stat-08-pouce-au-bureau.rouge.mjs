// ============================================================
//  c-stat 08 · BANC .rouge (11.11.2026, M1.c-stat) — FAUTE pour A (styles.js) : AU BUREAU, LES
//  BOUTONS DE LA MAISON TOMBENT À 35 px. La loi du pouce n'agit que sous 820 px ou au toucher.
//
//  Wortlaut (185), l.4037 : « La loi du pouce (44 px, WCAG 2.5.5 niveau AAA) s'applique PLEINEMENT
//  à tout ce qui COMMANDE : boutons, onglets, croix de fermeture, entrées de menu, liens — partout,
//  à toutes les largeurs. » (seules exemptées : les cellules d'un tableau de saisie dense).
//  styles.js:4390 (@media max-width:640px) et :4856 (@media max-width:820px, pointer:coarse)
//  posent les 44 px ; au-delà, `.btn` / `.btn-ghost.sm` font 35 px (`.sm`, styles.js:138).
//  MESURÉ dans le build local (monde de banc, chefin, 1440 px) : Statistik « Rentabilität » —
//  « ✏ Regeln ändern » 126×35, « PDF » 52×35, « Excel », « CSV », « DATEV … » 35 px ;
//  Kostenmodell « Speichern » 167×42 ; 42 commandes sous 44 px dans les seuls conteneurs `.stk`.
//  Ce banc pose la VRAIE feuille de styles.js dans Chromium, à 1440 et à 390 px, sur les classes
//  de ces boutons, et sort en code 1 tant qu'une commande fait moins de 44 px de haut.
//  node src/modules/statistik/__tests__/c-stat-08-pouce-au-bureau.rouge.mjs  → code 1 aujourd'hui, 0 corrigé.
// ============================================================
import process from "node:process";
import { chromium } from "playwright";
import { css } from "../../../styles.js";

const KNOEPFE = `<div class="shell"><div class="content"><div class="main"><div class="kf-lt stk"><section class="sec"><div class="sec-b">
  <button class="btn">PDF</button> <button class="btn">DATEV Buchungsstapel</button>
  <button class="btn-ghost sm no-print">✏ Regeln ändern</button> <button class="btn ok">Speichern</button>
  <div class="seg"><button class="on">Monat</button><button>Tag</button></div>
</div></section></div></div></div></div>`;
const browser = await chromium.launch({ args: ["--no-sandbox"] });
let schlecht = 0;
for (const breite of [390, 1440]) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body>${KNOEPFE}</body></html>`);
  const m = await page.$$eval(".stk button", (bs) => bs.map((b) => ({ t: b.textContent.trim(), h: Math.round(b.getBoundingClientRect().height) })));
  for (const x of m) { const ok = x.h >= 44; if (!ok) schlecht++; console.log(`${breite} px  ${ok ? "ok " : "ZU KLEIN"}  ${x.h} px  « ${x.t} »`); }
  await page.close();
}
await browser.close();
console.log(schlecht ? `ROUGE : ${schlecht} commande(s) sous 44 px` : "VERT : toutes les commandes ≥ 44 px");
process.exit(schlecht ? 1 : 0);
