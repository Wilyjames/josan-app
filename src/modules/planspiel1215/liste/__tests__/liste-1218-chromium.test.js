// ============================================================
//  FENÊTRE P · H6 (clé planspiel:liste_1218) dans Chromium — 390 et 1280 × clair et sombre, gestes réels :
//   ① bandeau « Echt · Stand », bascule Liste : la ville reste montée (cachée), la liste montre les trois arts ;
//   ② tri par boutons, filtre, recherche ; une ligne ouvre l'intérieur de la ville (PL_SEITE.innen) et revient à la Karte ;
//      une ligne « nur in der Liste » n'ouvre rien ;
//   ③ un Spiel lancé dans la ville : le bandeau dit « Simulation · keine Änderungen am Einsatzplan » ;
//   ④ AUS : seulement la ville ; 0 requête, 0 erreur, pas de défilement en largeur. Captures : seulement si V2_CAPTURES=<dossier>.
//  Ville INVENTÉE (window.PL_APP / PL / PL_SEITE), aucun nom réel.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto}.tor{background:#08121B;border-radius:1.25rem;padding:.375rem}.stadt{height:12rem;border-radius:1rem;background:#0B1722;color:#B9CEDC;display:grid;place-items:center}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import ListeTor from "src/modules/planspiel1215/liste/PlanspielListe.jsx";
import { listeSchichtSetzen } from "src/modules/planspiel1215/liste/schicht.js";
import { lesenSignale } from "src/modules/planspiel1215/lesen/signale.js";
import { lesenAblaeufe } from "src/modules/planspiel1215/lesen/ablaeufe.js";
import { KATALOG_1217 } from "src/modules/planspiel1215/lesen/katalog1217.js";
const BAU = { standard: "2026-12-14", gelesenAm: "2026-12-18T21:40:00Z", wochen: [{ montag: "2026-12-14", kw: "51", gelesen: true,
  mit: [
    { id: "bau.nord", name: "Nordbahnhof", schichten: 3, stunden: 24.5, projekt: { text: "Projekt: Testprojekt" }, zustand: { art: "offen", zeichen: "!", wort: "1 Schicht nicht bestätigt" }, leute: [{ name: "Test Person A" }, { name: "Test Person B" }] },
    { id: "bau.ahorn", name: "Ahornweg", schichten: 1, stunden: 8, projekt: { text: "ohne Projekt" }, zustand: { art: "ok", zeichen: "✓", wort: "alle Schichten bestätigt" }, leute: [{ name: "Test Person C" }] },
  ],
  ohne: [{ id: "bau.zeder", name: "Zederstraße", zuletzt: "50", naechste: null, projekt: { text: "ohne Projekt" } }], ohneName: { schichten: 2 } },
  { montag: "2026-12-07", kw: "50", gelesen: true, mit: [{ id: "bau.alt", name: "Altweg", schichten: 2, stunden: 16, projekt: { text: "ohne Projekt" }, zustand: { art: "ok", zeichen: "✓", wort: "alle Schichten bestätigt" }, leute: null }], ohne: [], ohneName: null },
  { montag: "2026-12-21", kw: "52", gelesen: true, mit: [{ id: "bau.neu", name: "Neuweg", schichten: 3, stunden: 24, projekt: { text: "ohne Projekt" }, zustand: { art: "offen", zeichen: "!", wort: "3 Schichten nicht bestätigt" }, leute: null }], ohne: [], ohneName: null }].sort((a, b) => a.montag.localeCompare(b.montag)) };
const kette = (id, frist) => ({ kette: { id, kette: "funktion_folge", kontext: { folge: { modell: { id: ablaeufe.eintraege[0].id, name: "x" }, schritte: [{ nr: 1, titel: "Erfassen", profil: "teamleiter" }] } } }, lage: [{ nr: 1, stand: "offen", titel: "Erfassen", aufgabe: { deadline: frist } }] });
const ablaeufe = lesenAblaeufe({ verteilung: KATALOG_1217 }, { profil: null, heute: "2026-12-18" });   // la ville sous planspiel:katalog_1217_1218
const signale = lesenSignale({}, { profil: "chefin", heute: "2026-12-18" });
const ids = ["bau.nord", "bau.ahorn", "bau.zeder", "bau.ohne-name", ...ablaeufe.eintraege.slice(0, 20).map((a) => "abl." + a.id), ...signale.eintraege.map((s) => s.art === "signal" ? "sig." + s.id : "ev." + s.bild)];
window.__offen = []; window.__spielt = false;
const KARTE = { "planspiel:ablauf_innen_1218": "an" }; _readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);   // l'intérieur des Abläufe (PLANSPIEL-2) AN
window.PL_APP = { baustellen: BAU, lesen: { ablaeufe, signale }, gelesenAm: "2026-12-18T21:40:00Z", _heute: "2026-12-18",
  _q: { dossiers: { ketten: [kette("k1", "2026-12-09"), kette("k2", "2026-12-16"), kette("k3", "2026-12-22")] }, ereignisStarts: { starts: [{ art: "planaenderung", am: "2026-12-16T09:00:00Z" }, { art: "planaenderung", am: "2026-12-08T09:00:00Z" }] } } };
window.__woche = "2026-12-14";
window.PL = { bauWoche: (m) => { if (m === undefined) return window.__woche; window.__woche = m; return m; }, ids: () => ids, info: (id) => (id === "sig.bestand_niedrig" ? { name: "Bestand niedrig" } : null) };
window.PL_SEITE = { innen: (id) => { window.__offen.push("innen:" + id); return true; }, oeffne: (id) => window.__offen.push("fiche:" + id), stand: () => ({ spielt: window.__spielt }) };
// mode couche (monté par appDaten) : le conteneur de la ville, la ville dedans ; aucune enveloppe React
window.__schicht = (an) => {
  const w = document.getElementById("wurzel"); if (window.__root) { window.__root.unmount(); window.__root = null; }
  w.innerHTML = '<div class="tor"><div class="ps1215-platz" data-anker="planspiel-1215"><div class="ps1215 stadt" data-anker="stadt">Karte der Stadt</div></div></div>';
  const ort = w.querySelector('[data-anker="planspiel-1215"]');
  const p1 = listeSchichtSetzen(ort, { profil: "chefin", an: () => an, takt: 100 });
  const p2 = listeSchichtSetzen(ort, { profil: "chefin", an: () => an, takt: 100 });
  window.__poignee = p1; return { null: p1 === null, gleich: p1 === p2 };
};
window.__zeigen = (an) => {
  const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w);
  window.__root.render(h("div", { className: "tor" }, h(ListeTor, { profil: "chefin", an: () => an, takt: 100 }, h("div", { className: "stadt", "data-anker": "stadt" }, "Karte der Stadt"))));
};
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.locator("#wurzel").screenshot({ path: path.join(ZIEL, `${name}.png`) });
}
const L = '[data-anker="planspiel-liste"]';
const BAND = '[data-anker="planspiel-liste.band"]';

describe("Planspiel · Liste en couche (montée par appDaten) dans Chromium", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`AUS rien ; AN bandeau + bascule au-dessus de la ville, ville cachée puis rendue, KW, abbauen · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      const vorher = '<div class="tor"><div class="ps1215-platz" data-anker="planspiel-1215"><div class="ps1215 stadt" data-anker="stadt">Karte der Stadt</div></div></div>';
      expect(await page.evaluate(() => window.__schicht(false))).toEqual({ null: true, gleich: true });
      expect(await page.locator("#wurzel").innerHTML()).toBe(vorher);
      expect(await page.evaluate(() => window.__schicht(true))).toEqual({ null: false, gleich: true });
      await page.locator(BAND).waitFor();
      expect(await page.locator("[data-ps-liste-schicht]").count()).toBe(1);
      expect(await page.locator('[data-anker="planspiel-1215"] > :first-child').getAttribute("data-ps-liste-schicht")).toBe("");
      await page.getByRole("button", { name: "Liste", exact: true }).click();
      await page.locator(L).waitFor();
      expect(await page.locator('[data-anker="stadt"]').isVisible()).toBe(false);
      await page.getByRole("button", { name: "Vorige KW" }).click();
      await page.locator('[data-anker="planspiel-liste.kw"]:has-text("KW 50")').waitFor();
      await knipsen(page, `schicht-liste-${wo}`);
      await page.locator(`${L} [data-art="baustelle"]`).click();
      await page.locator(`${L} .pl-zeile`).first().click();
      await page.locator('[data-anker="stadt"]').waitFor({ state: "visible" });
      await page.waitForFunction(() => window.__offen.includes("innen:bau.alt"));
      expect(await page.evaluate(breitOk).then(([s, w]) => s <= w)).toBe(true);
      await page.evaluate(() => window.__poignee.abbauen());
      expect(await page.locator("#wurzel").innerHTML()).toBe(vorher.replace('data-anker="stadt">', 'data-anker="stadt" style="">'));
      expect(page.fehler).toEqual([]);
      expect(page.anfragen).toEqual([]);
      await page.context().close();
    }, 120000);
  }
});

describe("Planspiel · Liste dans Chromium", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`bandeau, bascule, tri, ouverture, Simulation ; AUS · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      // ④ AUS : seulement la ville
      await page.evaluate(() => window.__zeigen(false));
      await page.locator('[data-anker="stadt"]').waitFor();
      expect(await page.locator(BAND).count()).toBe(0);
      expect(await page.locator("#wurzel").innerHTML()).toBe('<div class="tor"><div class="stadt" data-anker="stadt">Karte der Stadt</div></div>');
      // ① AN
      await page.evaluate(() => window.__zeigen(true));
      await page.locator(BAND).waitFor();
      expect(await page.locator(BAND).innerText()).toContain("Echte Daten · Stand 22:40");
      await knipsen(page, `liste-karte-${wo}`);
      await page.getByRole("button", { name: "Liste", exact: true }).click();
      await page.locator(L).waitFor();
      expect(await page.locator('[data-anker="stadt"]').isVisible()).toBe(false);
      expect(await page.locator('[data-anker="stadt"]').count()).toBe(1);
      for (const t of ["Nordbahnhof", "3 Schichten · 24,5 Std.", "Wer: Test Person A, Test Person B", "Ohne Baustellenname"]) expect(await page.locator(L).innerText()).toContain(t);
      expect(await page.locator(L).innerText()).not.toContain("nur in der Liste");   // clé ablauf_innen AN : chaque Ablauf a son intérieur
      await knipsen(page, `liste-${wo}`);
      // ② tri, filtre, recherche
      await page.locator(`${L} [data-sort="zustand"]`).click();
      expect(await page.locator(`${L} .pl-zeile`).first().getAttribute("data-zustand")).toBe("offen");
      await page.locator(`${L} [data-art="baustelle"]`).click();
      expect(await page.locator(`${L} .pl-zeile`).count()).toBe(4);
      await page.locator(`${L} [data-sort="name"]`).click();
      expect(await page.locator(`${L} .pl-zeile b`).first().innerText()).toBe("Ahornweg");
      await page.locator(`${L} input[type="search"]`).fill("nordbahn");
      expect(await page.locator(`${L} .pl-zeile`).count()).toBe(1);
      expect(await page.evaluate(breitOk).then(([s, w]) => s <= w)).toBe(true);
      await page.locator(`${L} .pl-zeile`).first().click();
      await page.locator('[data-anker="stadt"]').waitFor({ state: "visible" });
      await page.waitForFunction(() => window.__offen.length > 0);
      expect(await page.evaluate(() => window.__offen)).toEqual(["innen:bau.nord"]);
      // « nur in der Liste » : rien ne s'ouvre
      await page.getByRole("button", { name: "Liste", exact: true }).click();
      await page.locator(`${L} [data-art="ablauf"]`).click();
      const nur = page.locator(`${L} .pl-zeile[aria-disabled="true"]`).first();
      if (await nur.count()) { await nur.click({ force: true }); expect(await page.locator(L).count()).toBe(1); expect(await page.evaluate(() => window.__offen.length)).toBe(1); }
      await page.locator(`${L} [data-art="signal"]`).click();
      for (const t of ["Lohn: manuell", "Bestand niedrig"]) expect(await page.locator(L).innerText()).toContain(t);
      // ⑤ LA KW : le curseur de la liste = celui de la ville ; passée, future ; la ville déplacée → la liste suit ; 0 requête
      await page.locator(`${L} [data-art="baustelle"]`).click();
      const KWW = '[data-anker="planspiel-liste.kw"]';
      expect(await page.locator(KWW).innerText()).toContain("KW 51");
      await page.getByRole("button", { name: "Vorige KW" }).click();
      await page.waitForFunction(() => window.__woche === "2026-12-07");
      await page.locator(`${KWW}:has-text("KW 50")`).waitFor();
      expect(await page.locator(KWW).innerText()).toContain("Vergangene KW · was gelesen wurde");
      expect(await page.locator(`${L} .pl-zeile b`).allInnerTexts()).toEqual(["Altweg"]);
      await page.locator(`${L} [data-art="ablauf"]`).click();
      expect(await page.locator(L).innerText()).toContain("KW 50: 1 Frist verpasst, noch offen · Erledigtes: nicht gelesen");
      await knipsen(page, `liste-kw50-${wo}`);
      await page.evaluate(() => window.PL.bauWoche("2026-12-21"));   // la ville bouge son curseur
      await page.locator(`${KWW}:has-text("KW 52")`).waitFor();
      expect(await page.locator(KWW).innerText()).toContain("Kommende KW · der Plan");
      await page.locator(`${L} input[type="search"]`).fill("1 Frist geplant");   // 700 Abläufe : la recherche porte aussi sur la ligne de la KW
      expect(await page.locator(`${L} .pl-zeile`).count()).toBe(1);
      expect(await page.locator(L).innerText()).toContain("KW 52: 1 Frist geplant");
      await page.locator(`${L} input[type="search"]`).fill("");
      expect(await page.getByRole("button", { name: "Nächste KW" }).isDisabled()).toBe(true);
      await page.locator(`${L} [data-art="signal"]`).click();
      expect(await page.locator(L).innerText()).toContain("KW 52: noch nicht geschehen");
      await knipsen(page, `liste-kw52-${wo}`);
      await page.getByRole("button", { name: "Vorige KW" }).click();
      await page.locator(`${KWW}:has-text("KW 51")`).waitFor();
      expect(await page.locator(L).innerText()).toContain("KW 51: 1 Start");
      expect(page.anfragen).toEqual([]);
      // ⑥ le bouton « Innen » d'un Ablauf (PLANSPIEL-2, clé AN) : ouvre l'intérieur « ablauf.<id 1217> » et revient à la Karte
      await page.locator(`${L} [data-art="ablauf"]`).click();
      const innen = page.locator(`${L} button.pl-innen`).first();
      await innen.waitFor();
      const ziel = await innen.getAttribute("data-innen");
      expect(ziel).toMatch(/^ablauf\./);
      await innen.click();
      await page.waitForFunction((z) => window.__offen.includes("innen:" + z), ziel);
      await page.getByRole("button", { name: "Liste", exact: true }).click();
      await page.locator(L).waitFor();
      // ③ un Spiel dans la ville
      await page.evaluate(() => { window.__spielt = true; });
      await page.waitForFunction(() => document.querySelector('[data-anker="planspiel-liste.band"]').getAttribute("data-art") === "simulation");
      expect(await page.locator(BAND).innerText()).toContain("Simulation · keine Änderungen am Einsatzplan");
      await knipsen(page, `liste-simulation-${wo}`);
      expect(await page.evaluate(breitOk).then(([s, w]) => s <= w)).toBe(true);
      expect(page.fehler).toEqual([]);
      expect(page.anfragen).toEqual([]);
      await page.context().close();
    }, 120000);
  }
});
