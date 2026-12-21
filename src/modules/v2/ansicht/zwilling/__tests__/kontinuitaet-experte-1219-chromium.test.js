// ============================================================
//  C2-KONTINUITAET-EXPERTE dans Chromium (compte 2, lot F38, 19.12.2026) — clé concept:v2_kontinuitaet_experte_1219,
//  390 et 1280 × clair et sombre, gestes réels, page servie sur une vraie adresse (http://bank.test/zwilling?tab=1#oben) :
//   ① Szenarien : choisir « neue Baustelle » écrit ?v2zfrage=neu ; l'écran démonté puis remonté (le retour) rouvre la même
//     réponse ; le volet « Für Fachleute » s'ouvre et montre les objets du calcul ;
//   ② Digitaler Zwilling : le mode Karte revient au retour (?v2zmodus=karte) ;
//   ③ Zwilling-Steuerung : la recherche trouve « Vertretung » ; une question trouvée ouvre l'onglet Szenarien sur elle ;
//   ④ Büro (porte INJECTÉE, réponses inventées) : deux lectures, la seconde comparée à la première ;
//   ⑤ clé AUS : ni recherche, ni volet, et l'adresse ne bouge pas ; 0 requête hors page, 0 erreur, pas de défilement en largeur.
//  Données inventées. Captures : seulement si V2_CAPTURES=<dossier>.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2Szenarien, V2Modi, V2Steuerung } from "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
import { BueroEcht } from "src/modules/v2/ansicht/zwilling/BueroEcht.jsx";
import { bueroPorten } from "src/modules/v2/ansicht/zwilling/echt.js";
import { V2Stil } from "src/modules/v2/ansicht/Teile.jsx";
import { V2Z_CSS } from "src/modules/v2/ansicht/zwilling/stil.js";
const BASIS = { "concept:v2_ecran_szenarien_1218": "an", "concept:v2_ecran_modi_1218": "an", "concept:v2_ecran_steuerung_1218": "an",
  "concept:v2_zwilling_suite_1218": "an", "concept:v2_zwilling_echt_1218": "an" };
const TABS = [["ziele", "Ziele"], ["glieder", "Glieder"], ["szenarien", "Szenarien"], ["autonomie", "Selbstständigkeit"], ["einstellen", "Einstellen"]];
const PROFILE = [{ profil: "einsatzleiter", konten: [{ id: "k1", name: "Testkonto Eins" }, { id: "k2", name: "Testkonto Zwei" }], vertretung: "chefin" },
  { profil: "chefin", konten: [{ id: "k5", name: "Testkonto Fünf" }], vertretung: null }];
const ALT = { profile: PROFILE, offen: [{ id: "f1", titel: "Ersatz einplanen", frist: "2026-12-21", schwere: "rot", profile: ["einsatzleiter"], inhaber: [] }] };
const NEU = { profile: PROFILE, offen: [{ id: "f1", titel: "Ersatz einplanen", frist: "2026-12-20", schwere: "rot", profile: ["einsatzleiter"], inhaber: [] },
  { id: "f3", titel: "Fahrzeug melden", frist: "2026-12-22", schwere: "gelb", profile: ["einsatzleiter"], inhaber: [] }] };
window.__karte = (an, audit) => { const k = { ...BASIS, ...(an ? { "concept:v2_kontinuitaet_experte_1219": "an" } : {}), ...(audit ? { "concept:v2_audit_zwilling_1218": "an" } : {}) };
  _readFromFuerBank(k); schalterLeserSetzen(() => k); };
window.__tab = null;
window.__zeigen = (was) => { const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w);
  const huelle = (x) => h("section", { className: "v2e" }, h(V2Stil), h("style", null, V2Z_CSS), x);
  if (was === "szenarien") return window.__root.render(h(V2Szenarien));
  if (was === "modi") return window.__root.render(h(V2Modi));
  if (was === "steuerung") return window.__root.render(h(V2Steuerung, { tabs: TABS, zuTab: (t) => { window.__tab = t; } }));
  if (was === "leer") return window.__root.render(h("div"));
  let n = 0;
  const P = bueroPorten(async () => { n += 1; return n === 1 ? ALT : NEU; });
  window.__root.render(huelle(h(BueroEcht, { porten: P }))); };
`;

const ADRESSE = "http://bank.test/zwilling?tab=1#oben";
const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  await ctx.route("http://bank.test/zwilling**", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>` }));
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.goto(ADRESSE);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
const suche = () => window.location.search;
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}

describe("C2-KONTINUITAET-EXPERTE dans Chromium", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`retour, recherche, Fachleute, deux lectures, AUS · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      const Z = '[data-anker="v2.szenarien"]';
      // ① Szenarien : la question choisie survit au retour
      await page.evaluate(() => { window.__karte(true, false); window.__zeigen("szenarien"); });
      await page.locator(`${Z} [data-frage="neu"]`).click();
      await page.locator(`${Z} [data-anker="v2.szenarien.neu"]`).waitFor();
      expect(await page.evaluate(suche)).toBe("?tab=1&v2zfrage=neu");
      expect(await page.evaluate(() => window.location.hash)).toBe("#oben");
      await page.evaluate(() => { window.__zeigen("leer"); window.__zeigen("szenarien"); });
      await page.locator(`${Z} [data-anker="v2.szenarien.neu"]`).waitFor();
      expect(await page.locator(`${Z} [data-frage="neu"]`).getAttribute("aria-pressed")).toBe("true");
      const F = `${Z} [data-fachleute="neu"]`;
      expect(await page.locator(`${F} [data-fach="objekte"]`).isVisible()).toBe(false);
      await page.locator(`${F} summary`).click();
      expect(await page.locator(`${F} [data-fach="objekte"]`).innerText()).toContain("Einsätze: A, B, C");
      expect(await page.locator(`${F} [data-fach="versionen"]`).innerText()).toContain("concept:v2_kontinuitaet_experte_1219: an");
      expect(await page.evaluate(breitOk), `${wo} : Szenarien en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `kontinuitaet-szenarien-${wo}`);
      await page.locator(`${Z} [data-frage="neu"]`).click();                        // refermer : le paramètre part
      expect(await page.evaluate(suche)).toBe("?tab=1");
      // ② Modi : le mode revient
      await page.evaluate(() => window.__zeigen("modi"));
      await page.locator('[data-modus-wahl="karte"]').click();
      await page.locator('[data-modus="karte"]').waitFor();
      await page.evaluate(() => { window.__zeigen("leer"); window.__zeigen("modi"); });
      await page.locator('[data-modus="karte"]').waitFor();
      expect(await page.locator('[data-modus="unternehmen"]').count()).toBe(0);
      expect(await page.locator('[data-fachleute="modus-karte"]').count()).toBe(1);
      // ③ Steuerung : recherche
      await page.evaluate(() => window.__zeigen("steuerung"));
      const S = '[data-anker="v2.steuerung.suche"]';
      await page.locator(`${S} input[type="search"]`).fill("Vertretung");
      expect(await page.locator(`${S} [data-eintrag="reiter:glieder"]`).count()).toBe(1);
      await page.locator(`${S} input[type="search"]`).fill("neue Baustelle");
      await page.locator(`${S} [data-eintrag="frage:neu"] button`).click();
      expect(await page.evaluate(() => window.__tab)).toBe("szenarien");
      expect(await page.evaluate(suche)).toContain("v2zfrage=neu");
      expect(await page.evaluate(breitOk), `${wo} : Suche en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `kontinuitaet-suche-${wo}`);
      // ④ Büro : deux lectures comparées (sans la clé de l'audit : le bouton du lot)
      await page.evaluate(() => window.__zeigen("buero"));
      const B = '[data-anker="v2.szenarien.buero"]';
      await page.locator(`${B} [data-geste="v2-buero-nochmal"]`).waitFor();
      expect(await page.locator(`${B} [data-anker="v2.buero.unterschied"]`).count()).toBe(0);
      await page.locator(`${B} [data-konto="k1"]`).click();
      await page.locator(`${B} [data-geste="v2-buero-nochmal"]`).click();
      await page.locator(`${B} [data-anker="v2.buero.unterschied"]`).waitFor();
      const u = await page.locator(`${B} [data-anker="v2.buero.unterschied"]`).innerText();
      expect(u).toContain("Fahrzeug melden");
      expect(u).toContain("Mo 21.12.2026 → So 20.12.2026");
      await page.locator(`${B} [data-fachleute="buero"] summary`).click();
      expect(await page.locator(`${B} [data-fachleute="buero"] [data-fach="lesen"]`).innerText()).toMatch(/Gelesen um \d{2}:\d{2}/);
      expect(await page.evaluate(breitOk), `${wo} : Büro en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `kontinuitaet-buero-${wo}`);
      // ④bis avec la clé de l'audit : son bouton « Erneut lesen » sert, pas de doublon
      await page.evaluate(() => { window.__karte(true, true); window.__zeigen("buero"); });
      await page.locator(`${B} [data-geste="v2-buero-erneut"]`).waitFor();
      expect(await page.locator(`${B} [data-geste="v2-buero-nochmal"]`).count()).toBe(0);
      await page.locator(`${B} [data-geste="v2-buero-erneut"]`).click();
      await page.locator(`${B} [data-anker="v2.buero.unterschied"]`).waitFor();
      // ⑤ AUS : rien de neuf, l'adresse ne bouge pas
      await page.evaluate(() => { history.replaceState(null, "", "/zwilling?tab=1#oben"); window.__karte(false, false); window.__zeigen("szenarien"); });
      await page.locator(`${Z} [data-frage="neu"]`).click();
      await page.locator(`${Z} [data-anker="v2.szenarien.neu"]`).waitFor();
      expect(await page.locator("[data-fachleute]").count()).toBe(0);
      expect(await page.evaluate(suche)).toBe("?tab=1");
      await page.evaluate(() => window.__zeigen("steuerung"));
      expect(await page.locator('[data-anker="v2.steuerung.suche"]').count()).toBe(0);
      await page.evaluate(() => window.__zeigen("buero"));
      await page.locator(`${B} [data-konto]`).first().waitFor();
      expect(await page.locator(`${B} [data-geste="v2-buero-nochmal"]`).count()).toBe(0);
      expect(page.anfragen.filter((x) => !x.startsWith("http://bank.test/")), wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
