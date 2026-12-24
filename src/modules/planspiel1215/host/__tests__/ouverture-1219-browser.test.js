// ============================================================
//  FENÊTRE P · perf:planspiel_ouverture_1219 — la ville (planspiel.gen.js) démarrée dans Chromium, 1280 et 390 :
//   ① clé AUS : l'image de la ville (canvas .pl-stadt), le SVG .pl-svg et tout le conteneur ont l'EMPREINTE relevée sur la
//      base 0dcde1d995 (hotfix-planspiel-1219) (fixtures/ouverture-1219-aus.json, écrit par CE fichier avec OUV_DUMP=1 sur le planspiel.gen.js de
//      la base) : AUS = la ville d'hier, à l'octet, image comprise ; (empreinte refaite le 21.12.2026 par OUV_DUMP=1 sur c2/planspiel-vivant-1221 : le Kreislauf n'est plus caché dans l'app ; refaite le 23.12.2026 : seul « ganz » change, « Leitwerk » à la place de « Planspiel », 7920a623274, prouvé sur la page d'avant)
//   ② clé AN : la ville SVG est affichée AVANT l'image de toute la ville (la marque pl-stadt-gemalt-1219 vient après le
//      premier cadre où .pl-svg est là) ; une fois le repos passé, l'image, le SVG et le conteneur ont la MÊME empreinte
//      que AUS (même cache, même rendu : seul l'ordre change) ;
//   0 requête réseau, 0 erreur. Mouvement réduit (le décor ne roule pas) et date fixée : rien ne dépend de l'heure.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const FIX = path.resolve(__dirname, "fixtures/ouverture-1219-aus.json");
const BUEHNE = `
import { planspielStarten, PS_CSS } from "src/modules/planspiel1215/host/planspiel.gen.js";
window.__start = (an) => {
  if (an) window.PL_OUVERTURE_1219 = () => true;   // la porte que pose schalter.js (banc : ouverture-1219-porte)
  const s = document.createElement("style"); s.textContent = PS_CSS; document.head.appendChild(s);
  const h = document.createElement("div"); h.className = "ps1215"; document.getElementById("platz").appendChild(h);
  window.__svgBild = null;
  const f = () => { if (window.__svgBild == null && h.querySelector(".pl-svg")) window.__svgBild = performance.now(); if (window.__svgBild == null) requestAnimationFrame(f); };
  requestAnimationFrame(f);
  planspielStarten(h, { profil: "chefin", leitung: true });
  window.dispatchEvent(new Event("resize"));
};
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

const sha = (t) => createHash("sha256").update(t).digest("hex");
// L'empreinte a été refaite le 23.12.2026 avec le nom « Leitwerk » (42000af1e9f). Les noms du 24.12., liste fermée, y sont ramenés AVANT l'empreinte : le reste se compare toujours à l'octet.
const NAME_1223 = [['Mein Überblick · Digitaler Zwilling</small>', 'Mein Zwilling · Leitwerk</small>'], ['</i>Digitaler Zwilling', '</i>Leitwerk'], ['Der Digitale Zwilling', 'Das Leitwerk'], ['„Mein Überblick“', '„Mein Zwilling“']];   // 24.12.2026 (ordre du Chef, 23:57) : « Digitaler Zwilling » est la ville, « Mein Überblick » l'écran d'à côté
const wieBasis = (t) => NAME_1223.reduce((x, [neu, alt]) => x.split(neu).join(alt), t);
async function stadt(breite, an) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  // la date fixée SANS figer les minuteurs (page.clock les fige : le report de l'image ne partirait jamais)
  await page.addInitScript(() => { const T = Date.parse("2026-12-19T10:00:00Z"), D = Date; class F extends D { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } } window.Date = F; });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0}#platz{height:100vh}</style></head><body><div id="platz"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate((a) => window.__start(a), an);
  await page.waitForFunction(() => window.__svgBild != null, null, { timeout: 60000 });
  if (an) await page.waitForFunction(() => performance.getEntriesByName("pl-stadt-gemalt-1219").length > 0, null, { timeout: 60000 });
  await page.waitForTimeout(2500);   // le repos : la repeinture nette (0,18 s de calme) est passée
  const r = await page.evaluate(() => {
    const h = document.querySelector(".ps1215"), cv = h.querySelector("canvas.pl-stadt"), m = performance.getEntriesByName("pl-stadt-gemalt-1219")[0];
    return { bild: cv ? cv.toDataURL("image/png") : "", svg: (h.querySelector(".pl-svg") || {}).outerHTML || "", ganz: h.innerHTML, svgBild: window.__svgBild, gemalt: m ? m.startTime : null };
  });
  await ctx.close();
  return { abdruck: { bild: sha(r.bild), svg: sha(r.svg), ganz: sha(wieBasis(r.ganz)) }, bildLeer: r.bild.length < 100, svgBild: r.svgBild, gemalt: r.gemalt, fehler, anfragen };
}

const ERGEBNIS = {};
describe("Planspiel · perf:planspiel_ouverture_1219 — AUS à l'octet, AN même ville finale", () => {
  for (const breite of [1280, 390]) {
    it(`${breite} : AUS = l'empreinte de la base (image, SVG, conteneur)`, async () => {
      if (!c.browser) return;
      const aus = await stadt(breite, false);
      ERGEBNIS[`aus-${breite}`] = aus;
      expect(aus.fehler).toEqual([]); expect(aus.anfragen).toEqual([]); expect(aus.bildLeer).toBe(false);
      expect(aus.gemalt).toBe(null);   // AUS : aucune marque, l'image est faite au démarrage, comme hier
      if (process.env.OUV_DUMP === "1") { const alt = fs.existsSync(FIX) ? JSON.parse(fs.readFileSync(FIX, "utf8")) : {}; alt[String(breite)] = aus.abdruck; fs.writeFileSync(FIX, JSON.stringify(alt, null, 1) + "\n"); return; }
      expect(aus.abdruck).toEqual(JSON.parse(fs.readFileSync(FIX, "utf8"))[String(breite)]);
    }, 180000);
    it(`${breite} : AN, la ville SVG avant l'image ; au repos, même empreinte que AUS`, async () => {
      if (!c.browser || process.env.OUV_DUMP === "1") return;
      const an = await stadt(breite, true);
      expect(an.fehler).toEqual([]); expect(an.anfragen).toEqual([]);
      expect(an.gemalt).not.toBe(null); expect(an.gemalt).toBeGreaterThan(an.svgBild);
      expect(an.abdruck).toEqual(JSON.parse(fs.readFileSync(FIX, "utf8"))[String(breite)]);
      if (ERGEBNIS[`aus-${breite}`]) expect(an.abdruck).toEqual(ERGEBNIS[`aus-${breite}`].abdruck);
    }, 180000);
  }
});
