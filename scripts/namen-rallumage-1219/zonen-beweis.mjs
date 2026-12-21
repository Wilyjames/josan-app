#!/usr/bin/env node
// ============================================================
//  V2-MZ · PREUVE de zonen.mjs (ordre COORD 08:58Z), dans Chromium, page inventée (aucune donnée de l'app, aucun réseau).
//  (1) la section terrain cachée (display:none à 1280 par media query, <style> dedans) → 0 relevé ; idem sous un ANCÊTRE caché ;
//  (2) un <style> rendu visible dans une zone VISIBLE → toujours relevé (« container-name:v2e » → Kennung « name:… ») ;
//  (3) contre-épreuve : l'ancienne lecture (toutes les zones, innerText) relève le cas (1) — le faux positif du 19.12.
//    node scripts/namen-rallumage-1219/zonen-beweis.mjs   → sortie 0 si les trois tiennent.
// ============================================================
import { chromium } from "playwright";
import { zonenLesen } from "./zonen.mjs";

const KENNUNG = /\bname:[\p{L}]/u;   // le motif du banc des noms qui a mordu le 19.12
const CSS = ".v2e{display:flex;container-type:inline-size;container-name:v2e} .v2e *,.v2e *::before{box-sizing:border-box}";
const seite = (koerper) => `<!doctype html><html><head><style>.v2e.v2t{display:flex} @media (min-width:900px){.v2e.v2t{display:none}}</style></head><body><main>${koerper}</main></body></html>`;
const FAELLE = [
  { id: "1 · section terrain cachée à 1280", html: `<section data-anker="v2.terrain.leitung" class="v2e v2t"><style>${CSS}</style><h3>Heute auf den Baustellen</h3></section><div class="v2e"><style>${CSS}</style>Erika Beispiel</div>`, relevé: false },
  { id: "1b · zone sous un ancêtre caché", html: `<div style="display:none"><div class="v2e"><style>${CSS}</style>x</div></div><div class="v2e">Hans Muster</div>`, relevé: false },
  { id: "1c · zone 0×0 / visibility:hidden", html: `<div class="v2e" style="visibility:hidden"><style>${CSS}</style>x</div><div class="v2e" style="width:0;height:0;overflow:hidden"><style>${CSS}</style></div><div class="v2e">ok</div>`, relevé: false },
  { id: "2 · <style> VISIBLE dans une zone visible", html: `<div class="v2e"><style style="display:block">${CSS}</style>Erika Beispiel</div>`, relevé: true },
];
const ALT = () => { const z = [...document.querySelectorAll("[data-anker^='v2'], [class^='v2'], [class*=' v2']")].filter((z) => !z.parentElement || !z.parentElement.closest("[data-anker^='v2'], [class^='v2'], [class*=' v2']")); return { v2: z.map((x) => x.innerText || "").join("\n") }; };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
let ok = true;
for (const f of FAELLE) {
  await page.setContent(seite(f.html));
  const t = await page.evaluate(zonenLesen);
  const hat = KENNUNG.test(t.v2);
  const gut = hat === f.relevé; ok = ok && gut;
  console.log(`${gut ? "OK " : "KO "} ${f.id} : relevé=${hat} (attendu ${f.relevé}) · zones lues=${t.zonen} · ignorées=${t.verborgen} · texte=${JSON.stringify(t.v2.replace(/\s+/g, " ").slice(0, 60))}`);
}
await page.setContent(seite(FAELLE[0].html));
const alt = KENNUNG.test((await page.evaluate(ALT)).v2);
console.log(`${alt ? "OK " : "KO "} 3 · contre-épreuve, ancienne lecture sur le cas 1 : relevé=${alt} (attendu true : le faux positif du 19.12)`);
ok = ok && alt;
await browser.close();
console.log(ok ? "PREUVE : VERTE" : "PREUVE : ROUGE");
process.exit(ok ? 0 : 1);
