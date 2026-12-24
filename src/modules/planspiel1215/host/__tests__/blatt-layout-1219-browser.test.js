// ============================================================
//  FENÊTRE P · perf:planspiel_blatt_layout_1219 — la ville (planspiel.gen.js) dans Chromium, 1280 et 390 :
//   ① clé AUS : 40 fiches ouvertes une par une (un geste par cadre), puis le repos : l'image (canvas), le SVG, tout le
//      conteneur et le texte de chaque fiche ont l'EMPREINTE relevée sur la base 0dcde1d995 (hotfix-planspiel-1219)
//      (fixtures/blatt-layout-1219-aus.json, écrit par CE fichier avec BLATT_DUMP=1 sur le planspiel.gen.js de la base) ; (refaite le 21.12.2026 par BLATT_DUMP=1 sur c2/planspiel-vivant-1221 : le Kreislauf n'est plus caché dans l'app)
//   ② clé AN, même parcours : même empreinte que AUS (la caméra suit au cadre suivant, le résultat est le même) ;
//   ③ clé AN, 160 ouvertures d'affilée sans rendre la main (le parcours du banc sicherheit) : le texte de chaque fiche est
//      celui d'AUS, 0 erreur, et AUCUNE mise en page forcée par la ville pendant la boucle (getBoundingClientRect compté).
//   Mouvement réduit, date fixée (minuteurs libres), 0 requête réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const FIX = path.resolve(__dirname, "fixtures/blatt-layout-1219-aus.json");
const DUMP = process.env.BLATT_DUMP === "1";
const BUEHNE = `
import { planspielStarten, PS_CSS } from "src/modules/planspiel1215/host/planspiel.gen.js";
window.__start = (an) => {
  if (an) window.PL_BLATT_LAYOUT_1219 = () => true;   // la porte que pose schalter.js (banc : blatt-layout-1219-porte)
  const s = document.createElement("style"); s.textContent = PS_CSS; document.head.appendChild(s);
  const h = document.createElement("div"); h.className = "ps1215"; document.getElementById("platz").appendChild(h);
  planspielStarten(h, { profil: "chefin", leitung: true });
  window.dispatchEvent(new Event("resize"));
};
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

const sha = (t) => createHash("sha256").update(t).digest("hex");
// L'empreinte a été refaite le 23.12.2026 avec le nom « Leitwerk » (42000af1e9f). Les noms du 24.12., liste fermée, y sont ramenés AVANT l'empreinte : le reste se compare toujours à l'octet.
const NAME_1223 = [['Mein Überblick · Digitaler Zwilling</small>', 'Mein Zwilling · Leitwerk</small>'], ['</i>Digitaler Zwilling', '</i>Leitwerk'], ['Der Digitale Zwilling', 'Das Leitwerk'], ['„Mein Überblick“', '„Mein Zwilling“'], ['Glocke · Chat · Wily · Entscheidungen', 'Glocke · Chat · Josan · Entscheidungen']];   // 24.12.2026 (ordre du Chef, 23:57) : « Digitaler Zwilling » est la ville, « Mein Überblick » l'écran d'à côté
// « Wily » a une lettre de moins que « Josan » : à 390, l'étiquette « Kommunikation » est 7 px moins large (297 au lieu de 304). Ce seul morceau revient à sa largeur d'avant.
const CHIP_1224 = [['<rect x="-148.5" y="-45.5" width="297"', '<rect x="-152" y="-45.5" width="304"'], ['<rect x="-141.5"', '<rect x="-145"'], ['translate(-139 -38)', 'translate(-142.5 -38)'], ['<text x="-114.5" y="-25.5"', '<text x="-118" y="-25.5"'], ['<text x="-114.5" y="-10"', '<text x="-118" y="-10"']];
const chipWieBasis = (t) => { const e = t.indexOf('Glocke · Chat · Wily · Entscheidungen</text>'); if (e < 0) return t; const a = t.lastIndexOf('<g class="o chip', e); return a < 0 ? t : t.slice(0, a) + CHIP_1224.reduce((x, [neu, alt]) => x.replace(neu, alt), t.slice(a, e)) + t.slice(e); };
const wieBasis = (t) => NAME_1223.reduce((x, [neu, alt]) => x.split(neu).join(alt), chipWieBasis(t));
async function stadt(breite, an) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  await page.addInitScript(() => { const T = Date.parse("2026-12-19T10:00:00Z"), D = Date; class F extends D { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } } window.Date = F; });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0}#platz{height:100vh}</style></head><body><div id="platz"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate((a) => window.__start(a), an);
  await page.waitForFunction(() => window.PL_BEREIT === true && window.PL && window.PL.blatt, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  page.fehler = fehler; page.anfragen = anfragen; page.ctx = ctx;
  return page;
}
const abdruck = (page) => page.evaluate(() => {
  const h = document.querySelector(".ps1215"), cv = h.querySelector("canvas.pl-stadt");
  return { bild: cv ? cv.toDataURL("image/png") : "", svg: (h.querySelector(".pl-svg") || {}).outerHTML || "", ganz: h.innerHTML };
}).then((r) => ({ bild: sha(r.bild), svg: sha(wieBasis(r.svg)), ganz: sha(wieBasis(r.ganz)) }));

async function einzeln(page) {   // un geste par cadre : ouvrir, lire la fiche, laisser passer deux cadres
  const texte = await page.evaluate(async () => {
    const W = document.querySelector(".ps1215"), ids = window.PL.ids().slice(0, 40), T = [];
    const bild = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    for (const id of ids) { window.PL.blatt.oeffnen(id, "was"); const b = W.querySelector(".pl-blatt"); T.push(b ? b.innerText : ""); await bild(); }
    return T;
  });
  await page.waitForTimeout(2500);
  return { texte: sha(JSON.stringify(texte)), abdruck: await abdruck(page) };
}
async function stapel(page) {   // 40 ids × 4 onglets sans rendre la main, comme le banc sicherheit
  const r = await page.evaluate(() => {
    const W = document.querySelector(".ps1215"), ids = window.PL.ids().slice(0, 40), T = [];
    const orig = Element.prototype.getBoundingClientRect; let n = 0; Element.prototype.getBoundingClientRect = function (...a) { n += 1; return orig.apply(this, a); };
    try { for (const id of ids) for (const rr of ["was", "passiert", "stellen", "wenn"]) { window.PL.blatt.oeffnen(id, rr); const b = W.querySelector(".pl-blatt"); T.push(b ? b.innerText : ""); } }
    finally { Element.prototype.getBoundingClientRect = orig; }
    return { T, n };
  });
  await page.waitForTimeout(1000);
  return { texte: sha(JSON.stringify(r.T)), lesungen: r.n, anzahl: r.T.length };
}

const AUS = {};
describe("Planspiel · perf:planspiel_blatt_layout_1219 — AUS à l'octet, AN même ville, sans mise en page forcée", () => {
  for (const breite of [1280, 390]) {
    it(`${breite} : AUS = l'empreinte de la base (fiches une par une, puis d'affilée)`, async () => {
      if (!c.browser) return;
      const p1 = await stadt(breite, false); const e = await einzeln(p1); expect(p1.fehler).toEqual([]); expect(p1.anfragen).toEqual([]); await p1.ctx.close();
      const p2 = await stadt(breite, false); const s = await stapel(p2); expect(p2.fehler).toEqual([]); await p2.ctx.close();
      expect(s.anzahl).toBe(160); expect(s.lesungen).toBeGreaterThan(0);   // AUS : la ville mesure après chaque fiche (comme hier)
      AUS[breite] = { e, s };
      const wert = { einzeln: e, stapel_texte: s.texte };
      if (DUMP) { const alt = fs.existsSync(FIX) ? JSON.parse(fs.readFileSync(FIX, "utf8")) : {}; alt[String(breite)] = wert; fs.writeFileSync(FIX, JSON.stringify(alt, null, 1) + "\n"); return; }
      expect(wert).toEqual(JSON.parse(fs.readFileSync(FIX, "utf8"))[String(breite)]);
    }, 240000);
    it(`${breite} : AN, même ville une fiche par geste ; d'affilée, mêmes fiches et aucune mise en page forcée`, async () => {
      if (!c.browser || DUMP) return;
      const fix = JSON.parse(fs.readFileSync(FIX, "utf8"))[String(breite)];
      const p1 = await stadt(breite, true); const e = await einzeln(p1); expect(p1.fehler).toEqual([]); expect(p1.anfragen).toEqual([]); await p1.ctx.close();
      expect(e).toEqual(fix.einzeln);
      const p2 = await stadt(breite, true); const s = await stapel(p2); expect(p2.fehler).toEqual([]); await p2.ctx.close();
      expect(s.anzahl).toBe(160); expect(s.texte).toBe(fix.stapel_texte); expect(s.lesungen).toBe(0);
    }, 240000);
  }
});
