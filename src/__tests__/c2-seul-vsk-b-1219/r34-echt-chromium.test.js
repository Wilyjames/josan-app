// ============================================================
//  I167b (2) (COMPTE 2, 19.12.2026) · R34 (§18.3) SUR VRAIES DONNÉES, dans Chromium : la même décision à 390 / 768 /
//  1 440 / 1 920 px, en clair et en sombre, au clavier, dans la langue active.
//  Le lecteur réel est simulé comme dans l'app : appStandMelden(echtStand()) + setRechteZeilen(standardZeilen()), compte
//  Geschäftsführung ; clés concept:v2_echte_daten_1217 AN ET fix:v2_sans_kopie_1219 AN (garde Kopie de la tête), écrans
//  concept:v2_ecran_{dossier,vergleich,krise,wochenplan}_1217 AN. Écrans de l'app : V2Dossier, V2Vergleich, V2Krise, V2WochenplanBand.
//   ① A61 : la porte appTor remplie avec les vraies faul / hatRecht / meineProfile (import en espace de noms) ;
//      « faul est une fonction » ; chaque écran monté et non vide ; aucune requête réseau, aucune erreur de page.
//   ② 4 largeurs × 2 thèmes : aucun défilement en largeur, rien hors fenêtre ; 0 [data-v2-kopie], 0 trace de la copie ;
//      LA MÊME DÉCISION partout : le texte des verdicts et des en-têtes « echte Woche » identique dans les 8 rendus.
//   ③ clavier seul : Tab atteint un bouton de l'écran ; langue active : de-DE.
//   ④ contre-épreuve : Kopie forcée (echte_daten AUS) → [data-v2-kopie] / trace → rouge ; contenu trop large → vu.
//  Données inventées. Lohn jamais lu (aucun montant de paie à l'écran).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { setRechteZeilen } from "src/lib/rechteSpeicher.js";
import { setActiveLang, LANGS } from "src/i18n.js";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { standardZeilen } from "src/modules/v2/anschluss/__tests__/_rechte.js";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { appTorSetzen, appTorTeil } from "src/modules/v2/kern/appTor.js";
import * as _faul from "src/components/FaulerBildschirm.jsx"; import * as _rechte from "src/lib/rechte.js"; import * as _profile from "src/lib/fixProfileSicht1216.js";
appTorSetzen({ faul: _faul.default, hatRecht: _rechte.hatRecht, meineProfile: _profile.meineProfile });   // A61 : la porte, comme l'app
window.__faulTyp = () => typeof appTorTeil("faul");
window.__sprachen = LANGS.map((l) => l[0]);
const ANSICHT = { dossier: V2Dossier, vergleich: V2Vergleich, krise: V2Krise, wochenplan: V2WochenplanBand };
window.__zeigen = (ansicht, echte = "an") => {
  const karte = { "concept:v2_echte_daten_1217": echte, "fix:v2_sans_kopie_1219": "an", "concept:v2_ecran_dossier_1217": "an",
    "concept:v2_ecran_vergleich_1217": "an", "concept:v2_ecran_krise_1217": "an", "concept:v2_ecran_wochenplan_1217": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); setActiveLang();
  akteurLeserSetzen(() => ({ name: "", rolle: "chefin", drole: "chefin" })); setRechteZeilen(standardZeilen());
  _appStandLeeren(); appStandMelden(echtStand());
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });
  window.__root.render(h(QueryClientProvider, { client: qc }, h(ANSICHT[ansicht], null)));
};
`;
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BREITEN = [390, 768, 1440, 1920];
const ANSICHTEN = ["dossier", "vergleich", "krise", "wochenplan"];
const SPUR = /erfunden|Kopie|Baustellen? [ABC](?![\p{L}\d])|v2·36cd/u;
const HINWEIS = "Die Übung auf erfundenen Daten wird nicht gezeigt.";
const spur = (t) => SPUR.test(String(t).split(HINWEIS).join(""));
const RAUS = () => [...document.querySelectorAll(".v2e *")].filter((e) => e.offsetParent && !e.closest(".v2e-scroll") && e.getClientRects().length)
  .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1); }).map((e) => `${e.tagName.toLowerCase()}.${e.className}`.slice(0, 50));
// « la décision » : les verdicts (mot), les titres et la ligne de lecture réelle — sans l'heure du Stand (horloge)
const ENTSCHEIDUNG = () => {
  const w = document.getElementById("wurzel");
  const vd = [...w.querySelectorAll(".v2e-vd")].filter((e) => e.offsetParent).map((e) => e.textContent.replace(/\s+/g, " ").trim()).sort();
  const titel = [...w.querySelectorAll("h2")].filter((e) => e.offsetParent).map((e) => e.textContent.replace(/\s+/g, " ").trim());
  const plaene = [...new Set((w.textContent.match(/P\d · [^·\n]*?(?=zu bestätigen|bereit|nicht möglich|$)/g) || []).map((x) => x.trim()))].sort();
  return { vd, titel, plaene };
};

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite = 1280, dunkel = false } = {}) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
  const anfragen = [];
  await ctx.route(/^(?!about:|data:)/, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
async function zeigen(page, ansicht, echte = "an") {
  await page.evaluate(([a, e]) => window.__zeigen(a, e), [ansicht, echte]);
  await page.waitForFunction(() => document.getElementById("wurzel").innerText.trim().length > 40, null, { timeout: 20000 });
  await page.waitForTimeout(150);
  return { text: await page.locator("#wurzel").innerText(), kopie: await page.locator("[data-v2-kopie]").count() };
}

const REF = {};
describe("R34 sur vraies données — ① A61, écrans montés", () => {
  it("faul est une fonction ; les 4 écrans montés et non vides sur la semaine réelle ; aucun réseau, aucune erreur", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite();
    try {
      expect(await page.evaluate(() => window.__faulTyp())).toBe("function");
      for (const a of ANSICHTEN) {
        const b = await zeigen(page, a);
        expect(b.text.trim().length, a).toBeGreaterThan(100);
        expect(b.text, a).toMatch(/echte Woche|Echte Daten|Aktueller Stand/);
        expect(b.kopie, a).toBe(0); expect(spur(b.text), a).toBe(false);
        for (const x of await page.locator(".v2e details:not([open]) > summary").all()) await x.click();
        REF[a] = await page.evaluate(ENTSCHEIDUNG);
        expect(REF[a].vd.length + REF[a].titel.length, `${a} : décision lisible`).toBeGreaterThan(0);
      }
      expect(page.anfragen).toEqual([]); expect(page.fehler).toEqual([]);
    } finally { await page.context().close(); }
  }, 120000);
});

describe("R34 sur vraies données — ② 4 largeurs × 2 thèmes : la même décision, rien hors fenêtre, 0 Kopie", () => {
  for (const breite of BREITEN) for (const dunkel of [false, true]) {
    const wo = `${breite} px · ${dunkel ? "dunkel" : "hell"}`;
    it(wo, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      expect(Object.keys(REF)).toEqual(ANSICHTEN);
      const page = await seite({ breite, dunkel });
      try {
        for (const a of ANSICHTEN) {
          const b = await zeigen(page, a);
          for (const s of await page.locator(".v2e details:not([open]) > summary").all()) await s.click();
          const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
          expect(sw, `${wo} · ${a} : défilement en largeur`).toBeLessThanOrEqual(iw);
          expect(await page.evaluate(RAUS), `${wo} · ${a} : hors fenêtre`).toEqual([]);
          expect(b.kopie, `${wo} · ${a}`).toBe(0); expect(spur(b.text), `${wo} · ${a}`).toBe(false);
          expect(b.text, `${wo} · ${a} : « Std. », jamais « h »`).not.toMatch(/\d\s?h\b/);
          const e = await page.evaluate(ENTSCHEIDUNG);
          expect(e, `${wo} · ${a} : même décision`).toEqual(REF[a]);
        }
        expect(page.anfragen).toEqual([]); expect(page.fehler).toEqual([]);
      } finally { await page.context().close(); }
    }, 180000);
  }
});

describe("R34 sur vraies données — ③ clavier seul, langue", () => {
  it("Tab atteint un contrôle de chaque écran qui en a ; langue active : de-DE (seule langue)", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 390 });
    try {
      const ohne = [];
      for (const a of ANSICHTEN) {
        await zeigen(page, a);
        expect(await page.evaluate(() => [window.__sprachen, document.documentElement.lang])).toEqual([["de"], "de-DE"]);
        await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
        const ziele = await page.evaluate(() => document.querySelectorAll("#wurzel button, #wurzel a[href], #wurzel summary, #wurzel select, #wurzel input").length);
        if (!ziele) { ohne.push(a); continue; }   // écran en lecture seule : rien à atteindre
        let erreicht = false;
        for (let i = 0; i < 80 && !erreicht; i += 1) { await page.keyboard.press("Tab"); erreicht = await page.evaluate(() => !!(document.activeElement && document.activeElement.closest("#wurzel") && /^(BUTTON|A|SUMMARY|SELECT|INPUT)$/.test(document.activeElement.tagName))); }
        expect(erreicht, `${a} : clavier`).toBe(true);
      }
      expect(ohne.length, `écrans sans contrôle : ${ohne.join(", ")}`).toBeLessThan(ANSICHTEN.length);
      if (process.env.I167B_R34) require("node:fs").writeFileSync(process.env.I167B_R34, `sans contrôle : ${ohne.join(", ")}\n`);
    } finally { await page.context().close(); }
  }, 120000);
});

describe("R34 sur vraies données — ④ contre-épreuves", () => {
  it("Kopie forcée (echte_daten AUS) : la copie revient → rouge ; contenu trop large → vu", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 390 });
    try {
      const b = await zeigen(page, "vergleich", "aus");
      expect(b.kopie > 0 || spur(b.text)).toBe(true);
      await zeigen(page, "dossier");
      await page.addStyleTag({ content: "#wurzel .v2e{min-width:3000px}" });
      expect((await page.evaluate(RAUS)).length).toBeGreaterThan(0);
    } finally { await page.context().close(); }
  }, 120000);
});
