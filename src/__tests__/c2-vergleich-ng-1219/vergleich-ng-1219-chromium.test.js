// ============================================================
//  C2-VERGLEICH-NG (I164c, compte 2, 19.12.2026) — le Vergleich réel DANS CHROMIUM. L'écran de l'app, V2Vergleich →
//  EchtVergleich → echterVergleich(appStand), monté dans une vraie page, sans réseau. Clés posées par la scène :
//  concept:v2_echte_daten_1217 + fix:v2_sans_kopie_1219 + concept:v2_ecran_vergleich_1217 « an », et la clé du lot
//  fix:v2_vergleich_nicht_gelesen_1219.
//   ① relais vide, clé du lot AN : tête sans le patch C1 → le constat mesuré (« Alle Schichten bereit. ») ;
//      VERGLEICH_NG_STRENG=1 (patch posé) → « Wochenplan nicht gelesen. », jamais « Alle Schichten bereit. », 0 Std., 0 von 0 ;
//   ② relais plein : les vrais chiffres (81 Std., 5 von 5), clé AN comme AUS ;
//   ③ clé AUS : le texte de la tête (le constat d'origine), dans les deux modes.
//  Règle A61 face à la règle C1 07:44Z (aucune lecture de paie) : la porte appTor N'EST PAS remplie. Mesuré : le VRAI `faul`
//  (components/FaulerBildschirm.jsx) fait entrer 28 modules de paie dans le paquet (lib/lohn*, modules/lohn/**, woche.js,
//  roles.js, backendFlag.js) ; `hatRecht` (lib/rechte.js → lohnKontoProfile.js) et `meineProfile` (fixProfileSicht1216.js →
//  roles.js) aussi. La chaîne V2Vergleich ne consulte pas la porte (appFaul : les *Host.jsx ; appHatRecht / appMeineProfile :
//  V2Ausfuehrung, EntscheidungAnlegen, V2Pilot) : le banc vérifie la porte VIDE et l'écran monté non vide sans elle, et
//  lit les régions du paquet (le surveillant ne voit pas les lectures natives du bundler) : aucun module de paie.
//  Ni backendFlag.js ni src/styles.js (styles/refonte/index.js importe une feuille de paie) : carte par schalterLeserSetzen,
//  styles de l'écran (V2Stil).
//  Aucune requête, aucune erreur de page.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";

const STRENG = process.env.VERGLEICH_NG_STRENG === "1";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "src/lib/rechteSpeicher.js";
import { VERLAUF_RECHT } from "src/modules/v2/anschluss/sicht.js";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { _laufLeeren } from "src/modules/v2/anschluss/echt.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { appTorTeil } from "src/modules/v2/kern/appTor.js";
// C3 K-R3-C (20.12) : la LECTURE DE CONTRÔLE de la porte par la scène se fait sous window.__a61LeerErlaubt (posé puis retiré ici
// seulement) : elle constate le vide voulu (07:44Z) sans déclencher a61Bewachen ; toute lecture vide par l'ÉCRAN, avant elle,
// reste dénoncée (la garde n'est jamais coupée pendant le rendu). Le rendu non vide est exigé à part (texte > 100).
window.__porte = () => { const avant = window.__a61LeerErlaubt; window.__a61LeerErlaubt = true;
  try { return { faul: typeof appTorTeil("faul"), h: typeof appTorTeil("h"), hatRecht: appTorTeil("hatRecht"), meineProfile: appTorTeil("meineProfile") }; }
  finally { window.__a61LeerErlaubt = avant; } };
window.__porteRoh = () => appTorTeil("hatRecht");   // contre-épreuve K-R3-C : lecture vide HORS de __porte → la garde doit mordre
window.__zeigen = (relais, fix) => {
  const karte = { "concept:v2_echte_daten_1217": "an", "fix:v2_sans_kopie_1219": "an", "concept:v2_ecran_vergleich_1217": "an", ...(fix ? { "fix:v2_vergleich_nicht_gelesen_1219": fix } : {}) };
  schalterLeserSetzen(() => karte);
  akteurLeserSetzen(() => ({ name: "", rolle: "chefin", drole: "chefin" }));
  setRechteZeilen([...new Set(Object.values(VERLAUF_RECHT).flat())].map((p) => ({ rolle: DROLE_ZU_ROLLE.chefin, permission: p })));
  _appStandLeeren(); _laufLeeren();
  if (relais === "voll") appStandMelden(echtStand());
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(V2Vergleich));
};
`;
const SCHRIFT = "html,body{margin:0;font-family:system-ui,sans-serif;background:#fff}#wurzel{padding:1rem;max-width:80rem;margin:0 auto}";
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE, { horsScene: ["src/modules/zielPlan1224/ZielPlanHost.jsx#ZielPlanHost"] }); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function zeigen(relais, fix, breite = 1280) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1 });
  await ctx.clock.setFixedTime(new Date("2026-12-16T09:00:00Z"));
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate(([r, f]) => window.__zeigen(r, f), [relais, fix]);
  await page.waitForFunction(() => document.getElementById("wurzel").innerText.includes("P0"), null, { timeout: 20000 });
  await page.waitForTimeout(200);
  const text = await page.locator("#wurzel").innerText();
  const kopie = await page.locator("[data-v2-kopie]").count();
  const porte = await page.evaluate(() => window.__porte());
  await ctx.close();
  return { text, kopie, porte, anfragen, fehler };
}
const FALSCH = ["Alle Schichten bereit.", "0 Std.", "0 von 0"];

describe("Vergleich réel dans Chromium — Schichten non lues", () => {
  it("A61 / 07:44Z : porte appTor vide (rien de l'app hors V2) ; écran monté non vide sans elle ; 0 [data-v2-kopie] ; aucun réseau, aucune erreur", async () => {
    expect(c.browser, c.grund).toBeTruthy();
    const b = await zeigen("leer", "an");
    expect(b.porte).toEqual({ faul: "object", h: "object", hatRecht: null, meineProfile: null });   // typeof null = "object" : porte vide
    expect(b.text.trim().length).toBeGreaterThan(100);
    expect(b.kopie).toBe(0);
    expect(b.anfragen).toEqual([]); expect(b.fehler).toEqual([]);
  }, 60000);
  it("C3 K-R3-C · contre-épreuve : hors de la lecture de contrôle, une lecture vide de la porte fait toujours rougir (a61Bewachen vivant)", async () => {
    expect(c.browser, c.grund).toBeTruthy();
    const ctx = await c.browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.route(/^https?:\/\//, (q) => q.abort());
    const page = await ctx.newPage();
    await page.setContent('<!doctype html><html lang="de"><body><div id="wurzel"></div></body></html>');
    await page.addScriptTag({ content: skript });
    await page.evaluate(() => window.__zeigen("leer", "an"));
    expect(await page.evaluate(() => window.__porte())).toEqual({ faul: "object", h: "object", hatRecht: null, meineProfile: null });
    expect(await page.evaluate(() => window.__a61LeerErlaubt)).toBe(undefined);   // le drapeau est retiré après la lecture de contrôle
    expect(await page.evaluate(() => window.__porteRoh())).toBe(null);
    await expect(ctx.close()).rejects.toThrow(/\[A61\] ctx\.close : porte A61 vide.*hatRecht/);
  }, 60000);
  it("07:44Z : le paquet de la scène ne contient aucun module de paie (régions du bundler, lues sur le texte assemblé)", () => {
    const regionen = (skript.match(/\/\/#region [^\n]+/g) || []).map((x) => x.slice(10));
    expect(regionen.length).toBeGreaterThan(50);
    expect(regionen.filter((x) => /lohn|lib\/woche\.js|vertretungQuelle|Abwesenheiten|roles\.js|backendFlag|styles\.js/i.test(x))).toEqual([]);
  });
  for (const breite of [390, 1280]) {
    it(`Breite ${breite} · ① relais vide, clé AN : ${STRENG ? "« Wochenplan nicht gelesen. », jamais « Alle Schichten bereit. »" : "tête (R2) : « Keine Schicht gelesen. »"}`, async () => {
      const b = await zeigen("leer", "an", breite);
      if (STRENG) {
        expect(b.text).toContain("Wochenplan nicht gelesen.");
        for (const f of FALSCH) expect(b.text, f).not.toContain(f);
      } else {   // 19.12 : tête = prod R2 (97862c5632)
        expect(b.text).toContain("Keine Schicht gelesen.");
        for (const f of FALSCH) expect(b.text, f).not.toContain(f);
      }
    }, 60000);
  }
  it("② relais plein : les vrais chiffres, clé AN comme AUS (le correctif ne masque rien)", async () => {
    const an = await zeigen("voll", "an");
    expect(an.text).toContain("81 Std."); expect(an.text).toContain("5 von 5");
    expect(an.text).not.toContain("Wochenplan nicht gelesen.");
    expect((await zeigen("voll", undefined)).text).toBe(an.text);
  }, 60000);
  it("③ clé AUS (absente, « aus ») : le texte de la tête (R2), dans les deux modes", async () => {
    const a = await zeigen("leer", undefined);
    expect(a.text).toContain("Keine Schicht gelesen.");   // 19.12 : le texte de la tête depuis R2 (97862c5632)
    for (const f of FALSCH) expect(a.text, f).not.toContain(f);
    expect((await zeigen("leer", "aus")).text).toBe(a.text);
  }, 60000);
});
