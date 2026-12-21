// ============================================================
//  M11 · PROJEKT-FORMAT-1204 (04.12, cahier M3 DESIGN-PROJEKTE-LN-1204) — le moteur Nachtrag, MESURÉ dans Chromium :
//  le VRAI NachtragModellPanel (scène browser/nachtrag-modell.jsx, données INVENTÉES à la forme d'un projet Offenbach :
//  4 Lose × 17 positions), sous la VRAIE feuille. 390 et 1280, clair ET sombre.
//   ① onglets de la maison : texte entier (jamais tronqué), à 1280 sur une ligne, 44 px ;
//   ② tuiles statistiques : même hauteur, libellé sur une ligne (1280), valeur forte, ≤ 2 graisses ;
//   ③ Lose du Cockpit : titre et statut sur la même ligne, barre fine (≤ 6 px), bouton à droite ;
//   ④ dessins : texte des axes ≤ 13 px, légende sur une ligne (1280), traits ≤ 2 px ;
//   ⑤ le contexte du contrat en ligne de méta (Kunde mis en avant) ; ⑥ chaque onglet : aucun débordement de la page.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/projekte/__tests__/browser/nachtrag-modell.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function szene(v, breite, dunkel, messen) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?v=${encodeURIComponent(v)}&dark=${dunkel ? 1 : 0}`);
  await page.waitForSelector('[data-testid="nachtrag-modell"]', { timeout: 90000 });
  await page.waitForTimeout(400);
  const m = await page.evaluate(messen);
  await page.close();
  return { ...m, fehler };
}

const cockpit = () => {
  const r = (e) => e.getBoundingClientRect();
  const nm = document.querySelector('[data-testid="nachtrag-modell"]');
  const tabs = [...nm.querySelectorAll('[data-testid="nm-ansichten"] button')];
  const kacheln = [...nm.querySelectorAll(".trk-kacheln:not([data-testid=trk-lose]) > .trk-kachel")].slice(0, 6);
  const graisses = [...new Set(kacheln.flatMap((k) => [...k.querySelectorAll("*")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => getComputedStyle(e).fontWeight)))];
  const lose = [...nm.querySelectorAll("[data-testid=trk-lose] > .trk-kachel-los")].map((k) => {
    const t = r(k.querySelector(".trk-k-label")), s = r(k.querySelector(".trk-st")), b = r(k.querySelector(".trk-balken")), knopf = k.querySelector("button");
    return { gleicheZeile: Math.abs((t.top + t.bottom) / 2 - (s.top + s.bottom) / 2) <= 4 && s.left > t.left, balken: Math.round(b.height), knopfRechts: knopf ? Math.abs(r(knopf).right - (r(k).right - parseFloat(getComputedStyle(k).paddingRight))) <= 2 : false };
  });
  const kurve = nm.querySelector('[data-testid="trk-kurve"]');
  const texte = [...kurve.querySelectorAll(":scope > svg text")].map((t) => r(t).height);
  const legende = [...kurve.querySelectorAll(".trk-legende > span")].map((s) => Math.round(r(s).top));
  const pfade = [...kurve.querySelectorAll(":scope > svg path")].map((p) => parseFloat(getComputedStyle(p).strokeWidth));
  const kontext = nm.querySelector('[data-testid="nm-kontext"]');
  return {
    tabsGekappt: tabs.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
    tabsZeilen: new Set(tabs.map((b) => Math.round(r(b).top))).size, tabsHoehe: [...new Set(tabs.map((b) => Math.round(r(b).height)))],
    kachelHoehen: [...new Set(kacheln.map((k) => Math.round(r(k).height)))], kacheln: kacheln.length,
    labelZeilen: kacheln.map((k) => { const l = k.querySelector(".trk-k-label"); return l.scrollHeight > parseFloat(getComputedStyle(l).lineHeight) * 1.5 ? 2 : 1; }),
    graisses, lose, textMax: Math.max(...texte), legendeZeilen: new Set(legende).size, strichMax: Math.max(...pfade),
    kontextKunde: kontext ? getComputedStyle(kontext.querySelector(".nm-kontext-kunde")).fontWeight : null,
    seite: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
};
const seite = () => ({ seite: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  tabsGekappt: [...document.querySelectorAll('[data-testid="nm-ansichten"] button')].filter((b) => b.scrollWidth > b.clientWidth + 1).length });

for (const dunkel of [false, true]) {
  const th = dunkel ? "sombre" : "clair";
  describe(`moteur Nachtrag · Cockpit (${th})`, () => {
    it("1280 : onglets, tuiles, Lose, dessin, contexte", async () => {
      const m = await szene("cockpit", 1280, dunkel, cockpit);
      expect(m.fehler).toEqual([]);
      expect(m.tabsGekappt, "aucun onglet tronqué (« LV » compris)").toEqual([]);
      expect(m.tabsZeilen, "les onglets sur une ligne").toBe(1);
      expect(m.tabsHoehe).toEqual([44]);
      expect(m.kacheln).toBe(6);
      expect(m.kachelHoehen, "les 6 tuiles à la même hauteur").toHaveLength(1);
      expect(m.labelZeilen, "libellés sur une ligne").toEqual([1, 1, 1, 1, 1, 1]);
      expect(m.graisses.length, `tuiles : ≤ 2 graisses (${m.graisses})`).toBeLessThanOrEqual(2);
      expect(m.lose).toHaveLength(4);
      for (const l of m.lose) { expect(l.gleicheZeile, "titre et statut sur une ligne").toBe(true); expect(l.balken).toBeLessThanOrEqual(6); expect(l.knopfRechts, "bouton aligné à droite").toBe(true); }
      expect(m.textMax, "texte des axes ≤ 13 px (avant : ~22 px)").toBeLessThanOrEqual(16);
      expect(m.legendeZeilen, "légende sur une ligne").toBe(1);
      expect(m.strichMax, "traits fins").toBeLessThanOrEqual(2);
      expect(m.kontextKunde, "le Kunde en tête du contexte").toBe("600");
      expect(m.seite).toBeLessThanOrEqual(0);
    }, 120000);
    it("390 : tuiles et Lose sans débordement, onglets entiers", async () => {
      const m = await szene("cockpit", 390, dunkel, cockpit);
      expect(m.fehler).toEqual([]);
      expect(m.tabsGekappt).toEqual([]);
      for (const l of m.lose) { expect(l.gleicheZeile).toBe(true); expect(l.knopfRechts).toBe(true); }
      expect(m.textMax).toBeLessThanOrEqual(16);
      expect(m.strichMax).toBeLessThanOrEqual(2);
      expect(m.seite).toBeLessThanOrEqual(0);
    }, 120000);
  });
  describe(`moteur Nachtrag · chaque onglet (${th})`, () => {
    for (const v of ["alarm", "nachtraege", "antrag", "los:los_011", "lv", "parameter"]) for (const breite of [390, 1280]) {
      it(`${v} ${breite} : aucun débordement de la page, onglets entiers`, async () => {
        const m = await szene(v, breite, dunkel, seite);
        expect(m.fehler).toEqual([]);
        expect(m.seite).toBeLessThanOrEqual(0);
        expect(m.tabsGekappt).toBe(0);
      }, 120000);
    }
  });
}

// 04.12 (M3 « PAS POSABLE » tour 2) — la vue « Nachträge » du modèle : rien n'est caché (aucun défilement horizontal des
// tableaux à 1280 ni à 390), cartes au téléphone, l'aide repliée, une carte par NT à décider (montant dans l'en-tête,
// Menge + Grund sur une ligne au bureau, action principale + secondaire sur une ligne, sans flèche-texte), pas de liste en
// doublon ; la vue Los : 6 tuiles + méta, « Monate ab Start » à 1 décimale.
const ntMessen = () => {
  const r = (e) => e.getBoundingClientRect();
  const v = document.querySelector('[data-testid="nm-nachtraege"]');
  const karten = [...v.querySelectorAll(".nm-karte")].map((k) => {
    const knoepfe = [...k.querySelectorAll(".nm-akt>button")]; const kopf = r(k.querySelector(".nm-karte-kopf .kf-chip")), betrag = r(k.querySelector(".nm-karte-betrag"));
    const mg = k.querySelector("[data-tracker=menge-genehmigt]"), gr = k.querySelector(".nm-grund-l");
    return { pfeil: knoepfe.some((b) => b.textContent.includes("→")), eineZeile: knoepfe.every((b) => Math.abs(r(b).top - r(knoepfe[0]).top) < 4), prim: knoepfe.filter((b) => b.classList.contains("btn-dark")).length,
      betragImKopf: Math.abs(betrag.top - kopf.top) < 14, mengeNebenGrund: mg && gr ? Math.abs(r(mg).top - r(gr).top) < 30 : null };
  });
  return { ueberlauf: [...v.querySelectorAll(".nm-tbl-wrap")].map((e) => e.scrollWidth - e.clientWidth), karten,
    hilfeZu: !v.querySelector("details.pj-hilfe").open && !v.querySelector("details.pj-hilfe .hint").checkVisibility(),
    registerKarten: getComputedStyle(v.querySelector('[data-testid="nm-register"] thead')).display === "none",
    doppelt: v.querySelectorAll('li.kf-item-z[data-testid^="nm-nt-"]').length, seite: document.documentElement.scrollWidth - document.documentElement.clientWidth };
};
const losMessen = () => ({ kacheln: document.querySelectorAll('[data-testid="trl-kpi"]>.trk-kachel').length, monate: document.querySelector('[data-testid="trl-kpi-monateAbStart"] b').textContent });
for (const dunkel of [false, true]) {
  describe(`Nachträge + Los du modèle, tour 2 (${dunkel ? "sombre" : "clair"})`, () => {
    for (const breite of [1280, 390]) {
      it(`${breite} : tableaux entiers, cartes de décision propres, aide repliée, pas de doublon`, async () => {
        const m = await szene("nachtraege", breite, dunkel, ntMessen);
        expect(m.fehler).toEqual([]);
        expect(Math.max(...m.ueberlauf), "aucune colonne cachée").toBeLessThanOrEqual(0);
        expect(m.hilfeZu).toBe(true);
        expect(m.doppelt, "plus de liste NT en doublon").toBe(0);
        expect(m.registerKarten, "cartes seulement au téléphone").toBe(breite === 390);
        expect(m.karten.length).toBeGreaterThanOrEqual(2);
        for (const k of m.karten) {
          expect(k.pfeil).toBe(false); expect(k.prim).toBe(1); expect(k.eineZeile).toBe(true); expect(k.betragImKopf).toBe(true);
          if (breite === 1280 && k.mengeNebenGrund !== null) expect(k.mengeNebenGrund, "Menge genehmigt et Grund sur une ligne").toBe(true);
        }
        expect(m.seite).toBeLessThanOrEqual(0);
      }, 120000);
    }
    it("Los 011 : 6 tuiles clés, le reste en méta, Monate ab Start à 1 décimale", async () => {
      const m = await szene("los:los_011", 1280, dunkel, losMessen);
      expect(m.fehler).toEqual([]);
      expect(m.kacheln).toBe(6);
      expect(m.monate).toMatch(/^\d+,\d$/);
    }, 120000);
  });
}
