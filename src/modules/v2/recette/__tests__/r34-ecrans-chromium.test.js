// ============================================================
//  V2-RECETTE · LOT 2 (18.12.2026) — R34 et la tranche §17.2 sur les VRAIS écrans V2 (src/modules/v2/ansicht),
//  clés concept:v2_ecran_*_1217 AN dans le banc, dans Chromium (Playwright préinstallé, assemblage rolldown de la maison).
//   R34 : 390 / 768 / 1 440 / 1 920 px × clair / sombre : aucun défilement en largeur, montants avec unité lisibles,
//         statut = mot + icône (jamais la couleur seule), contraste ≥ 4,5:1 ; clavier seul, retour au contexte ; langue.
//   §17.2 : étapes 1 à 7 de bout en bout : besoin, candidats, conséquence de la combinaison, poste manquant, renfort
//         fictif, même identifiant Lage / Wochenplan / Dossier, contre-épreuves (sans renfort, sites inversés, dimanche
//         soir, source coupée) et ÉTAPE 7 : espions posés AVANT le premier script sur TOUTES les portes d'écriture du
//         navigateur (fetch, XHR, WebSocket, sendBeacon, BroadcastChannel, Notification, window.open, stockages,
//         IndexedDB, service worker) + toute requête réseau → aucune.
//  DONNÉES INVENTÉES (monde tranche172 et hotfix-regler-1213). À lancer en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const BREITEN = [390, 768, 1440, 1920];
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h, Fragment } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { setActiveLang, LANGS } from "src/i18n.js";
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { LeitstandPremiumAnsicht } from "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2Selbst } from "src/modules/v2/ansicht/V2Selbst.jsx";
import * as ZwVh from "src/modules/zwillingRegler/f5bAppHosts.js";
// porte de banc de la Selbstständigkeit (lecture seule ici ; « setzen » noté comme une écriture)
const SELBST = { global: 3, darf: true, bereiche: [["planung", null], ["terrain", 4], ["leistung", null], ["projekte", null], ["ressourcen", null], ["konformitaet", null], ["kommunikation", null], ["ablaeufe", null], ["zentral", null]].map(([bereich, stufe]) => ({ bereich, stufe, wirksam: stufe == null ? 3 : stufe })) };
const selbstPorten = () => ({ lesen: async () => JSON.parse(JSON.stringify(SELBST)), heute: async () => ({ automatisch_heute: 3, alle: { terrain: 44, geld: 0, kommunikation: 2, planung: 1 } }),
  setzen: async (x) => { window.__schreiben.push("selbst.setzen " + JSON.stringify(x)); return x; } });
window.__sprachen = LANGS.map((l) => l[0]);
window.__zeigen = (ansicht, extra = {}) => {
  const karte = { ...extra, "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:q1_konzept_1213": "an",
    "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an",
    "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_dossier_1217": "an",
    "concept:v2_ecran_vergleich_1217": "an", "concept:v2_ecran_krise_1217": "an", "concept:v2_ecran_selbst_1217": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); setActiveLang();
  window.__geh = [];
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  const daten = RW.leitstand(KW.HEUTE);
  const geh = (z) => window.__geh.push(z);
  const el = ansicht === "lage"
    ? h(Fragment, null, h(V2LageKopf, { daten, faelle: [], heute: KW.HEUTE, onGehZu: geh }), h(LeitstandPremiumAnsicht, { daten, faelle: [], heute: KW.HEUTE, jetzt: new Date(KW.JETZT), darf: true, porten: { autonomieMelden: () => {} }, onGehZu: geh }))
    : ansicht === "wochenplan" ? h(ZwVh.PlanZwilling, { weeks: [], week: null, sd: { mitarbeiter: [] } })
    : ansicht === "vergleich" ? h(V2Vergleich, null)
    : ansicht === "krise" ? h(V2Krise, null)
    : ansicht === "selbst" ? h(V2Selbst, { porten: selbstPorten() })
    : h(V2Dossier, null);
  window.__root.render(el);
};
`;

// Espions : posés avant tout script de la page ; chaque tentative d'écriture ou d'envoi est notée.
const SPIONE = `(() => {
  const log = (w, x = "") => { (window.__schreiben = window.__schreiben || []).push(w + (x ? " " + String(x).slice(0, 80) : "")); };
  window.__schreiben = [];
  const f = window.fetch; window.fetch = function (u, o) { log("fetch", u); return f.apply(this, arguments); };
  const xo = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u) { if (!(m === "GET" && /^http:[/][/]127[.]0[.]0[.]1:[0-9]+[/][0-9]+[.]js$/.test(u))) log("xhr " + m, u); /* seule lecture admise : le script du banc lui-même, posé par _playwright-schnell.js à son adresse locale ; tout autre XHR reste noté */ return xo.apply(this, arguments); };
  const WS = window.WebSocket; window.WebSocket = function (u) { log("websocket", u); return new WS(u); };
  if (navigator.sendBeacon) { const b = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = (u, d) => { log("beacon", u); return b(u, d); }; }
  const BC = window.BroadcastChannel; if (BC) { const p = BC.prototype.postMessage; BC.prototype.postMessage = function (m) { log("broadcast", this.name); return p.call(this, m); }; }
  window.Notification = function (t) { log("notification", t); };
  window.open = (u) => { log("window.open", u); return null; };
  for (const s of ["localStorage", "sessionStorage"]) { try { const st = window[s]; const set = st.setItem.bind(st); Storage.prototype.setItem = function (k, v) { log((this === window.localStorage ? "localStorage" : "sessionStorage") + ".setItem", k); return set.call(this, k, v); }; } catch (e) { /* stockage absent */ } }
  // IndexedDB : l'OUVERTURE (lecture de la file hors ligne de l'app au chargement, src/lib/files.js) est notée à part ;
  // seules les écritures (put, add, delete, clear) sont des portes d'écriture.
  window.__geoeffnet = [];
  try { const io = indexedDB.open.bind(indexedDB); indexedDB.open = (n, v) => { window.__geoeffnet.push(n); return io(n, v); }; } catch (e) { /* absent */ }
  try { for (const m of ["put", "add", "delete", "clear"]) { const o = IDBObjectStore.prototype[m]; IDBObjectStore.prototype[m] = function () { log("indexedDB." + m, this.name); return o.apply(this, arguments); }; } } catch (e) { /* absent */ }
  try { if (navigator.serviceWorker) navigator.serviceWorker.register = (u) => { log("serviceWorker.register", u); return Promise.reject(new Error("banc")); }; } catch (e) { /* absent */ }
})();`;

// contraste WCAG (texte visible) contre le premier fond opaque des ancêtres
const KONTRAST = `(sel) => {
  // toute couleur calculée (rgb, oklab de color-mix…) ramenée en sRGB par un canvas : [r, g, b, alpha 0–1]
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgb = (s) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] === 1) return c.slice(0, 3); } return [255, 255, 255]; };
  return [...document.querySelectorAll(sel)].filter((e) => e.offsetParent && e.textContent.trim() && !e.closest("[disabled]")).map((e) => {
    const a = lum(rgb(getComputedStyle(e).color).slice(0, 3)), b = lum(fond(e));
    return { text: e.textContent.trim().slice(0, 40), k: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100 };
  });
}`;
const LESBAR = `(b) => {
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (!/\\d\\s?(€|Std\\.)/.test(n.nodeValue)) continue;
    const el = n.parentElement; if (!el.offsetParent || !el.closest(".v2e")) continue;
    const r = el.getBoundingClientRect(), sc = el.closest(".v2e-scroll");
    out.push({ t: n.nodeValue.trim().slice(0, 30), px: parseFloat(getComputedStyle(el).fontSize), drin: !!sc || (r.left >= -1 && r.right <= b + 1) });
  }
  return out;
}`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel = false }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
  const anfragen = [];
  await ctx.route(/^(?!about:|data:)/, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  await ctx.addInitScript(SPIONE);
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
// éléments d'un écran V2 qui sortent de la fenêtre (hors tableaux à défilement voulu `.v2e-scroll`) : l'app coupe le
// débordement du document, la largeur du document seule ne prouverait rien
const RAUS = () => [...document.querySelectorAll(".v2e *")].filter((e) => e.offsetParent && !e.closest(".v2e-scroll") && e.getClientRects().length)
  .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1); }).map((e) => `${e.tagName.toLowerCase()}.${e.className}`.slice(0, 50));
const ANSICHTEN = [["lage", '[data-anker="v2.lage.kopf"]'], ["wochenplan", '[data-anker="v2.wochenplan.band"]'], ["dossier", '[data-anker="v2.dossier.172"]'],
  ["vergleich", '[data-anker="v2.vergleich"]'], ["krise", '[data-anker="v2.krise"]'], ["selbst", '[data-anker="v2.selbst"]']];
// la Selbstständigkeit ne porte ni verdict ni montant en € / Std. (des cas comptés) : ces deux contrôles ne s'y appliquent pas
const OHNE_VERDIKT = new Set(["selbst"]);
const WARTEN = { selbst: '[data-anker="v2.selbst"] tr[data-bereich="terrain"] [data-geste="v2-stopp"]' };

describe("R34 · les écrans V2 réels, quatre largeurs, deux thèmes", () => {
  for (const breite of BREITEN) for (const dunkel of [false, true]) {
    const wo = `${breite} px · ${dunkel ? "dunkel" : "hell"}`;
    it(`R34 · ${wo} : Lage, Wochenplan, Dossier, Vergleich, Krise, Selbst lisibles, statut mot + icône, contraste ≥ 4,5, aucune écriture`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      const kontrast = [];
      try {
        for (const [ansicht, anker] of ANSICHTEN) {
          await page.evaluate((a) => window.__zeigen(a), ansicht);
          await page.locator(WARTEN[ansicht] || anker).waitFor();
          // ouvrir ce qui est replié côté V2 (verdicts de la Lage, détails du dossier)
          for (const s of await page.locator(".v2e details:not([open]) > summary").all()) await s.click();
          if (ansicht === "wochenplan") await page.locator('[data-baustelle="B"] button.v2e-vd').click();
          const [sw, iw] = await page.evaluate(breitOk);
          expect(sw, `${wo} · ${ansicht} : défilement en largeur`).toBeLessThanOrEqual(iw);
          expect(await page.evaluate(RAUS), `${wo} · ${ansicht} : hors fenêtre`).toEqual([]);
          const zahlen = await page.evaluate(`(${LESBAR})(${breite})`);
          if (!OHNE_VERDIKT.has(ansicht)) expect(zahlen.length, `${wo} · ${ansicht} : montants`).toBeGreaterThan(0);
          expect(zahlen.filter((z) => !z.drin || z.px < 12), `${wo} · ${ansicht}`).toEqual([]);
          const text = await page.locator(anker).innerText();
          expect(text, `${wo} · ${ansicht} : « Std. », jamais « h »`).not.toMatch(/\d\s?h\b/);
          const vds = await page.evaluate(() => [...document.querySelectorAll(".v2e .v2e-vd")].filter((e) => e.offsetParent).map((e) => {
            const i = e.querySelector("svg"); const r = i && i.getBoundingClientRect();
            return { wort: e.textContent.trim(), icon: !!r && r.width > 0 && r.height > 0 && getComputedStyle(i).visibility !== "hidden" };
          }));
          if (!OHNE_VERDIKT.has(ansicht)) expect(vds.length, `${wo} · ${ansicht} : pastilles`).toBeGreaterThan(0);
          for (const v of vds) { expect(v.icon, `${wo} · ${ansicht} · ${v.wort}`).toBe(true); expect(v.wort).toMatch(/(bereit|zu bestätigen|nicht möglich)$/); }
          const k = await page.evaluate(`(${KONTRAST})(".v2e .v2e-vd, .v2e p, .v2e b, .v2e td, .v2e th, .v2e button, .v2e h2, .v2e h3")`);
          for (const x of k.filter((y) => y.k < 4.5)) kontrast.push(`${ansicht} · ${x.k} · ${x.text}`);
        }
        expect(kontrast, `${wo} : contraste < 4,5:1`).toEqual([]);
        expect(await page.evaluate(() => window.__schreiben), `${wo} : portes d'écriture`).toEqual([]);
        expect(page.anfragen, `${wo} : réseau`).toEqual([]);
        expect(page.fehler, `${wo} : erreurs`).toEqual([]);
      } finally { await page.context().close(); }
    }, 240000);
  }
});

describe("R34 · contre-épreuve sur les écrans réels sabotés", () => {
  it("R34 · contre-épreuve : texte pâle, icône masquée, contenu trop large → le banc les voit (hell et dunkel)", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    for (const dunkel of [false, true]) {
      const page = await seite({ breite: 390, dunkel });
      try {
        await page.evaluate(() => window.__zeigen("dossier"));
        await page.locator('[data-anker="v2.dossier.172"]').waitFor();
        const vorher = await page.evaluate(`(${KONTRAST})(".v2e-kopie")`);
        expect(vorher.every((x) => x.k >= 4.5)).toBe(true);
        await page.addStyleTag({ content: ".v2e-kopie{color:color-mix(in oklab,var(--akzent) 30%,var(--flaeche)) !important}.v2e .v2e-vd svg{display:none !important}#wurzel{min-width:3000px}" });
        const nachher = await page.evaluate(`(${KONTRAST})(".v2e-kopie")`);
        expect(nachher.length).toBeGreaterThan(0);
        expect(nachher.every((x) => x.k < 4.5)).toBe(true);
        const icon = await page.evaluate(() => [...document.querySelectorAll(".v2e .v2e-vd")].filter((e) => e.offsetParent).some((e) => { const r = e.querySelector("svg").getBoundingClientRect(); return r.width > 0; }));
        expect(icon).toBe(false);
        expect((await page.evaluate(RAUS)).length).toBeGreaterThan(0);
      } finally { await page.context().close(); }
    }
  }, 120000);
});

describe("R34 · clavier seul, retour au contexte, langue", () => {
  it("R34 · Lage au clavier : Schichten prüfen, verdicts, Dossier ouvert puis refermé, la Lage reste ; seule langue active : allemand", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 390 });
    try {
      await page.evaluate(() => window.__zeigen("lage"));
      await page.locator('[data-anker="v2.lage.kopf"]').waitFor();
      expect(await page.evaluate(() => [window.__sprachen, document.documentElement.lang])).toEqual([["de"], "de-DE"]);
      const tabBis = async (pruef, max = 60) => { for (let i = 0; i < max; i += 1) { await page.keyboard.press("Tab"); if (await page.evaluate(pruef)) return true; } return false; };
      expect(await tabBis(() => document.activeElement.dataset.geste === "v2-schichten-pruefen")).toBe(true);
      expect(await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0; })).toBe(true);
      await page.keyboard.press("Enter");
      expect(await page.evaluate(() => window.__geh)).toEqual([{ view: "unbest", anker: null }]);
      expect(await tabBis(() => document.activeElement.tagName === "SUMMARY" && !!document.activeElement.closest("[data-v2-verdikte]"))).toBe(true);
      await page.keyboard.press("Enter");
      expect(await tabBis(() => document.activeElement.dataset.geste === "v2-dossier")).toBe(true);
      await page.keyboard.press("Enter");
      await page.locator('[data-anker="v2.dossier.172"]').waitFor();
      expect(await tabBis(() => document.activeElement.dataset.geste === "v2-verstaerkung")).toBe(true);
      await page.keyboard.press("Enter");
      expect(await page.locator('[data-tabelle="vorher-nachher"]').innerText()).toMatch(/Std\. Dienst möglich\s+16 Std\.\s+32 Std\./);
      // retour : « Dossier schließen » (dans le dossier) au clavier ; la Lage et ses verdicts restent ouverts
      await page.locator('[data-anker="v2.dossier.172"] button', { hasText: "Dossier schließen" }).focus();
      await page.keyboard.press("Enter");
      expect(await page.locator('[data-anker="v2.dossier.172"]').count()).toBe(0);
      expect(await page.evaluate(() => [!!document.querySelector("[data-v2-verdikte][open]"), document.querySelector("[data-v2-satz]") !== null])).toEqual([true, true]);
      expect(await tabBis(() => !!document.activeElement.closest('[data-anker="v2.lage.kopf"]'))).toBe(true);
      expect(await page.evaluate(() => window.__schreiben)).toEqual([]);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
    } finally { await page.context().close(); }
  }, 180000);
});

describe("§17.2 · première tranche de bout en bout sur les écrans", () => {
  it("§17.2 · étapes 1–5 : besoin, candidats, conséquence commune, poste manquant, renfort fictif ; même identifiant Lage / Wochenplan / Dossier", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1440 });
    try {
      await page.evaluate(() => window.__zeigen("lage"));
      await page.locator("[data-v2-verdikte] > summary").click();
      const lage = await page.locator("[data-v2-verdikte] [data-verdikt]").evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt")));
      expect(lage).toHaveLength(2);
      await page.evaluate(() => window.__zeigen("wochenplan"));
      const wp = [];
      for (const b of ["A", "B"]) wp.push(await page.locator(`[data-baustelle="${b}"] button.v2e-vd`).getAttribute("data-verdikt-id"));
      expect(wp).toEqual(lage);
      await page.evaluate(() => window.__zeigen("dossier"));
      const d = page.locator('[data-anker="v2.dossier.172"]');
      // 1 · besoin et candidats admissibles ; 2 · réponses locales et leur combinaison ; 3 · poste manquant, équipe, protégés
      expect(await d.locator("[data-bedarf]").evaluateAll((l) => l.map((x) => x.getAttribute("data-bedarf")))).toEqual(["A", "B"]);
      expect(await d.innerText()).toMatch(/Geschützt: beide Einsätze sind fest/);
      expect(await page.locator('[data-tabelle="einzeln-zusammen"]').innerText()).toMatch(/A · SI\s+machbar mit X\s+X[\s\S]*B · SA\s+machbar mit X\s+niemand frei/);
      expect(await page.locator('[data-ergebnis="posten-fehlt"]').innerText()).toContain("1 Posten fehlt: B · 1 × SA.");
      await d.locator("details > summary").click();
      const dossierIds = await d.locator(".v2e-block[data-verdikt]").evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt")));
      expect(dossierIds).toEqual(lage);                                   // 5 · le même identifiant
      // 4 · renfort fictif sur la copie : ce qu'il résout, exactement
      await page.locator('[data-geste="v2-verstaerkung"]').click();
      expect(await page.locator('[data-tabelle="vorher-nachher"]').innerText()).toMatch(/Teams vollständig\s+1 von 2\s+2 von 2[\s\S]*Std\. Dienst möglich\s+16 Std\.\s+32 Std\.[\s\S]*nicht gemessen/);
      expect(await page.locator('[data-tabelle="einzeln-zusammen"]').innerText()).toMatch(/A · SI\s+machbar mit X\s+Y[\s\S]*B · SA\s+machbar mit X\s+X/);
      expect(await d.innerText()).not.toMatch(/\bbereit\b(?! ?“)/);           // « nur Personal geprüft » : jamais « bereit »
      expect(await page.evaluate(() => window.__schreiben)).toEqual([]);
      expect(page.anfragen).toEqual([]);
    } finally { await page.context().close(); }
  }, 180000);

  it("§17.2 · étapes 6–7 : sans renfort, sites inversés, dimanche soir, source coupée ; personne n'est prévenu, aucune affectation réelle", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 390 });
    try {
      await page.evaluate(() => window.__zeigen("dossier"));
      const d = page.locator('[data-anker="v2.dossier.172"]');
      await d.locator("details > summary").click();
      const ids = () => d.locator(".v2e-block[data-verdikt]").evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt")).sort());
      const normal = await ids();
      // rejouer sans le renfort : ajouter puis retirer Y → l'état de départ revient
      await page.locator('[data-geste="v2-verstaerkung"]').click();
      await page.locator('[data-geste="v2-verstaerkung"]').click();
      expect(await page.locator('[data-ergebnis="posten-fehlt"]').innerText()).toContain("1 Posten fehlt: B · 1 × SA.");
      expect(await page.locator('[data-tabelle="vorher-nachher"]').count()).toBe(0);
      // sites inversés : même réponse, mêmes identifiants
      await page.locator('[data-szenario="tausch"]').click();
      expect(await page.locator('[data-ergebnis="posten-fehlt"]').innerText()).toContain("B · 1 × SA");
      expect(await ids()).toEqual(normal);
      // dimanche soir : même règle, autre nuit donc autres identifiants
      await page.locator('[data-szenario="sonntag"]').click();
      expect(await page.locator('[data-ergebnis="posten-fehlt"]').innerText()).toContain("B · 1 × SA");
      expect(await d.innerText()).toMatch(/So 13\.12\., 22–6 Uhr/);
      const sonntag = await ids();
      expect(sonntag.some((x) => normal.includes(x))).toBe(false);
      // source obligatoire coupée : « Daten fehlen », renfort impossible, aucun « bereit »
      await page.locator('[data-szenario="quelle"]').click();
      expect(await page.locator('[data-ergebnis="daten-fehlen"]').innerText()).toContain("Daten fehlen: Abwesenheiten nicht gelesen.");
      expect(await page.locator('[data-geste="v2-verstaerkung"]').isDisabled()).toBe(true);
      expect(await d.locator('.v2e-vd[data-zustand="bereit"]').count()).toBe(0);
      // 7 · après tous ces gestes : aucune porte d'écriture touchée, aucune requête, le texte le dit
      expect(await d.innerText()).toMatch(/nichts wird gespeichert, niemand wird benachrichtigt/);
      expect(await page.evaluate(() => window.__schreiben)).toEqual([]);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
    } finally { await page.context().close(); }
  }, 180000);

  it("§17.2 · étape 7 (source) : le calcul de la tranche ne touche ni réseau, ni stockage, ni base, ni paquet", () => {
    const r = reinheit(join(HIER, "../../ansicht/tranche172.js"));
    expect(r.verboten).toEqual([]);
    // 25.12.2026 : hors de la V2, un seul fichier, nommé : la pause légale de la maison (personal/ruhe1225.js, 42b537e5aee ; même exception que
    // ziel/__tests__/reinheit.test.js). Il n'importe rien, et cela se vérifie ici.
    expect(r.dateien.filter((f) => !f.includes("/src/modules/v2/")).map((f) => f.slice(f.indexOf("/src/")))).toEqual(["/src/lib/pauseRegel.js"]);
    expect(readFileSync(join(HIER, "../../../../lib/pauseRegel.js"), "utf8")).not.toMatch(/^\s*import\b|\bimport\s*\(|\brequire\s*\(/m);
  });

  it("§17.2 · contre-épreuve : les espions voient bien une écriture quand il y en a une", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 390 });
    try {
      await page.evaluate(() => { try { IDBObjectStore.prototype.put.call({ name: "gegenprobe" }, 1); } catch { /* appel illégal : l'espion a déjà noté */ } fetch("https://faux.invalid/x").catch(() => {}); new BroadcastChannel("b").postMessage(1); window.open("https://faux.invalid"); });
      await page.waitForTimeout(200);
      const s = await page.evaluate(() => window.__schreiben);
      expect(s.some((x) => x.startsWith("fetch"))).toBe(true);
      expect(s.some((x) => x.startsWith("broadcast"))).toBe(true);
      expect(s.some((x) => x.startsWith("window.open"))).toBe(true);
      expect(s.some((x) => x.startsWith("indexedDB.put"))).toBe(true);
      expect(page.anfragen.length).toBeGreaterThan(0);
    } finally { await page.context().close(); }
  }, 60000);
});

// E1-140 (étude ETUDE-1, lot G) : la bande premium V1 du Leitstand (LeitstandPremiumAnsicht, T08), sous la tête V2 de la Lage,
// visible et entière à chaque largeur — 390, 768, 1280, 1440, 1920 — clair et sombre ; contre-épreuve : contenu forcé trop large.
// Clé V1 hotfix:chiffres_lage_1215 AN dans ce banc : sans elle, la boucle du Regelkreis dit « 180 h » (signalé à la coordination).
const PREMIUM = '[data-anker="zwilling.leitstand.premium"]';
const PREMIUM_RAUS = () => [...document.querySelectorAll('[data-anker="zwilling.leitstand.premium"] *')].filter((e) => e.offsetParent && e.getClientRects().length)
  .filter((e) => { const r = e.getBoundingClientRect(); let p = e.parentElement; while (p) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll") return false; p = p.parentElement; } return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1); })
  .map((e) => `${e.tagName.toLowerCase()}.${e.className}`.slice(0, 50));
const PREMIUM_KARTEN = () => [...document.querySelectorAll('[data-anker="zwilling.leitstand.premium"] section, [data-anker="zwilling.leitstand.premium"] .zpl-karte')]
  .filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), t: (e.getAttribute("aria-label") || "").slice(0, 30) }; });

describe("E1-140 · la bande premium du Leitstand à chaque largeur", () => {
  for (const breite of [390, 768, 1280, 1440, 1920]) it(`E1-140 · bande premium · ${breite} px, clair et sombre : visible, entière, aucune écriture`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    for (const dunkel of [false, true]) {
      const page = await seite({ breite, dunkel });
      const wo = `${breite} px · ${dunkel ? "dunkel" : "hell"}`;
      try {
        await page.evaluate(() => window.__zeigen("lage", { "hotfix:chiffres_lage_1215": "an" }));   // correctif V1 « Std. » (fiche hotfix-chiffres-lage-1215) ; AUS, RegelSchleife.jsx:32 écrit « h »
        await page.locator(PREMIUM).waitFor();
        expect(await page.locator(PREMIUM).isVisible(), wo).toBe(true);
        const karten = await page.evaluate(PREMIUM_KARTEN);
        expect(karten.length, `${wo} : cartes`).toBeGreaterThan(0);
        expect(karten.filter((k) => k.w < 40 || k.h < 20), `${wo} : cartes écrasées`).toEqual([]);
        const [sw, iw] = await page.evaluate(breitOk);
        expect(sw, `${wo} : défilement en largeur`).toBeLessThanOrEqual(iw);
        expect(await page.evaluate(PREMIUM_RAUS), `${wo} : hors fenêtre`).toEqual([]);
        { const t = await page.locator(PREMIUM).innerText(); expect(t.match(/.{0,40}\d\s?h\b.{0,20}/g), `${wo} : « Std. », jamais « h »`).toEqual(null); }
        expect(await page.evaluate(() => window.__schreiben), `${wo} : portes d'écriture`).toEqual([]);
        expect(page.anfragen, wo).toEqual([]);
        expect(page.fehler, wo).toEqual([]);
        if (breite === 390 && !dunkel) {
          await page.addStyleTag({ content: '[data-anker="zwilling.leitstand.premium"] section{min-width:2000px !important}' });
          expect((await page.evaluate(PREMIUM_RAUS)).length, "contre-épreuve : trop large → vu").toBeGreaterThan(0);
        }
      } finally { await page.context().close(); }
    }
  }, 240000);
});
