// ============================================================
//  Z1 · REVUE D'INTÉGRATION 13.12 — ARBITRAGE (3) : les onglets de Josan à 390 px (clé josan:antwort_breit_1213).
//   La rangée « Heute · Unterhaltung · Aufträge · Favoriten · Verlauf » défilait à l'horizontale au téléphone
//   (refonte/szene.js : une ligne qui défile ; « Verlauf » hors du cadre). Sous la clé, elle passe à la ligne.
//   Vrai navigateur, vraie feuille de l'app (styles.js + refonte/szene.js), vrai écran (AssistentFrage, gross).
//   ① clé allumée : aucun défilement horizontal, chaque onglet entier dans le cadre, cible ≥ 44 px, texte lisible (≥ 12 px) ;
//   ② témoin : sans la feuille de la clé, la rangée défile (le défaut de la capture) ;
//   ③ clé éteinte : reiterUmbruch() ne pose rien et retire une feuille restée posée.
//   Lancer : TZ=UTC npx vitest run <ce fichier>  (exclu des passes ordinaires par « *-browser.test.* »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import { css as APP_CSS } from "../../../styles.js";
import { REFONTE_SZENE_CSS } from "../../../styles/refonte/szene.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import AssistentFrage from "../components/AssistentFrage.jsx";
import { REITER_CSS, reiterUmbruch, ANTWORT_BREIT_SCHALTER } from "../antwortPremium/AntwortBreit.jsx";

const WELT = { jetzt: new Date(2026, 11, 13, 9), data: { stammdaten: { mitarbeiter: [], kunden: [] }, weeks: [] } };
const seite = () => renderToStaticMarkup(createElement(AssistentFrage, {
  welt: WELT, kontext: { drole: "chefin", schreibRechte: {}, person: { name: "Testperson" } }, sprache: "de", gross: true,
  ki: () => new Promise(() => {}), tueren: { sende: async () => ({}), logEreignis: async () => {} }, jetzt: WELT.jetzt, speicher: null,
}));

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function messen(mitRegel, breite = 390) {
  const p = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await p.setContent(`<!doctype html><html><head><style>${APP_CSS}</style><style>${REFONTE_SZENE_CSS}</style>${mitRegel ? `<style>${REITER_CSS}</style>` : ""}</head>
    <body style="margin:0"><div class="shell"><main class="content">${seite()}</main></div></body></html>`);
  const r = await p.evaluate(() => {
    const nav = document.querySelector('.ja-reiter[data-anker="assistent.reiter"]');
    const n = nav.getBoundingClientRect();
    const knoepfe = [...nav.querySelectorAll(".ja-reit")].map((b) => { const q = b.getBoundingClientRect(); return { t: b.textContent.trim(), links: q.left, rechts: q.right, hoehe: q.height, voll: b.scrollWidth <= b.clientWidth + 1, schrift: parseFloat(getComputedStyle(b).fontSize) }; });
    return { scroll: nav.scrollWidth - nav.clientWidth, links: n.left, rechts: n.right, knoepfe, seite: document.documentElement.scrollWidth };
  });
  await p.close();
  return r;
}

describe("③ Josan : la rangée des onglets au téléphone", () => {
  it("cinq onglets, dans l'ordre", () => {
    expect(seite().match(/class="ja-reit[^"]*"[^>]*>([^<]+)</g).map((x) => x.replace(/.*>/, "").replace("<", ""))).toEqual(["Heute", "Unterhaltung", "Aufträge", "Favoriten", "Verlauf"]);
  });
  for (const breite of [390, 360]) {
    it(`${breite} px, clé allumée : rien ne défile, chaque onglet entier dans le cadre, 44 px, lisible`, async () => {
      const r = await messen(true, breite);
      expect(r.scroll).toBeLessThanOrEqual(1);
      expect(r.seite).toBeLessThanOrEqual(breite);
      expect(r.knoepfe).toHaveLength(5);
      for (const k of r.knoepfe) {
        expect(k.links, k.t).toBeGreaterThanOrEqual(r.links - 0.5);
        expect(k.rechts, k.t).toBeLessThanOrEqual(r.rechts + 0.5);
        expect(k.hoehe, k.t).toBeGreaterThanOrEqual(44);
        expect(k.voll, k.t).toBe(true);
        expect(k.schrift, k.t).toBeGreaterThanOrEqual(12);
      }
    });
  }
  it("témoin : sans la feuille de la clé, la rangée défile et « Verlauf » sort du cadre", async () => {
    const r = await messen(false, 320);   // 24.12.2026 : Wily n'a plus de cadre autour de ses cartes ; à 390 les cinq onglets tiennent même sans la clé, à 320 le défaut se voit encore
    expect(r.scroll).toBeGreaterThan(10);
    expect(r.knoepfe.at(-1).rechts).toBeGreaterThan(r.rechts);
  });
  it("1440 px (souris) : la feuille ne change rien — mêmes mesures avec et sans elle", async () => {
    expect(await messen(true, 1440)).toEqual(await messen(false, 1440));
  });
});

describe("la feuille suit la clé", () => {
  it("reiterUmbruch() ne rend rien ; clé éteinte, aucune feuille (et une feuille restée posée est retirée)", () => {
    const liste = []; const kopf = { appendChild: (s) => liste.push(s) };
    const alt = globalThis.document;
    globalThis.document = { head: kopf, createElement: () => ({ remove() { liste.splice(liste.indexOf(this), 1); } }), getElementById: (id) => liste.find((s) => s.id === id) || null };
    try {
      schalterLeserSetzen(() => ({ [ANTWORT_BREIT_SCHALTER]: "an" }));
      expect(reiterUmbruch()).toBeNull();
      reiterUmbruch();
      expect(liste).toHaveLength(1);
      expect(liste[0].textContent).toBe(REITER_CSS);
      schalterLeserSetzen(() => ({ [ANTWORT_BREIT_SCHALTER]: "aus" }));
      expect(reiterUmbruch()).toBeNull();
      expect(liste).toHaveLength(0);
    } finally { schalterLeserSetzen(null); globalThis.document = alt; }
  });
});
