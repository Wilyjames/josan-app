// ============================================================
//  Z1 · REVUE D'INTÉGRATION AVANT LA POSE (13.12.2026) — DÉFAUT N° 7 (clé zwilling:regler_premium_1213).
//   Regler › Fristen, 1440 px : le Held de la colonne de droite (380–400 px) suivait la largeur de TOUTE la page
//   (@container zpl ≥ 760 px) — titre et chiffre côte à côte, le chiffre à 12rem, le titre à ~90 px : un mot par ligne,
//   « Standa-rd. » coupé. Vrai navigateur, vrai CSS (PremiumStil + REGLER_CSS via ReglerHuelle), vrai Held.
//   ① corrigé : à 1100 et 1600 px de contenu, le titre a toute la largeur de la carte, aucun mot n'est coupé ;
//   ② témoin : sans la règle ajoutée, le titre retombe sous 150 px (le défaut de la capture).
//   N2 13.12 : Q10 (3832c5981c) pose dans stil.js une seconde règle qui fait le même travail (REGEL_Q10) ; le témoin
//   ne retirait que REGEL et mesurait 334 px (défaut corrigé deux fois, pas un écran faux : captures 390/1440 relues,
//   titre 286/314 px). Le témoin retire maintenant les deux règles : le défaut doit revenir.
//   Lancer : TZ=UTC npx vitest run <ce fichier>  (exclu des passes ordinaires par « *-browser.test.* »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import { ReglerHuelle } from "../reglerPremium/ZielePremium.jsx";
import { Held } from "../premium/leitstandBausteine.jsx";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";

const REGEL = "@container zpl (min-width:1000px){.zrv-fristen-raster>.zpl-held{grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3)}.zrv-fristen-raster>.zpl-held>.zpl-held-zahl{align-items:flex-start;text-align:left;min-width:0}}";
const REGEL_Q10 = "@container zpl (min-width:1000px){.zrv-fristen-raster>.zpl-held{grid-template-columns:minmax(0,1fr);align-items:start;gap:var(--tbd-s4)}.zrv-fristen-raster>.zpl-held .zpl-held-zahl{align-items:flex-start;text-align:left;min-width:0}}";
// Fusion 13.12 : la PROD (8935d1fc92, z1/regler-layout-1213) empile aussi le Held hors container, sur la ligne de base de
// .zrv-fristen-raster — troisième correctif du même défaut ; le témoin le retire avec les deux autres.
const REGEL_PROD = " .zrv-fristen-raster>.zpl-held{grid-template-columns:minmax(0,1fr)}.zrv-fristen-raster>.zpl-held .zpl-held-zahl{align-items:flex-start;text-align:left;min-width:0}";
const seite = () => renderToStaticMarkup(h(ReglerHuelle, { anker: "zwilling.regler.premium.fristen" },
  h("div", { className: "zrv-fristen-raster" },
    h(Held, { auge: "Fristen", satz: "Alle Fristen folgen dem Standard.", text: "Fünf Sorten, drei Reichweiten. Die genaueste gewinnt: Profil vor Projekt vor Firma.", zahl: "0", zahlText: "eigene Fristen" }),
    h("section", { className: "zpl-karte", "data-anker": "zwilling.regler.fristen" }, h("p", null, "Bekannte Fristen")),
    h("div", { className: "zrv-form" }, h("p", null, "Frist einstellen")))));

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function messen(html, breite) {
  const p = await browser.newPage({ viewport: { width: breite + 40, height: 900 } });
  // comme dans l'app : la page du Regler vit dans .tb-modul[data-design] (les jetons --tbd-*), feuille du module comprise
  await p.setContent(`<!doctype html><html><head><style>${TAGESBERICHT_CSS}</style></head><body style="margin:20px;font-family:sans-serif"><div class="tb-modul" data-design="ja" style="width:${breite}px;max-width:none;padding:0">${html}</div></body></html>`);
  const r = await p.evaluate(() => {
    const h2 = document.querySelector(".zpl-held h2"), karte = document.querySelector(".zpl-held");
    const rg = document.createRange(); rg.selectNodeContents(h2);
    const zeilen = [...rg.getClientRects()].map((q) => Math.round(q.top)).filter((t, i, a) => a.indexOf(t) === i).length;
    return { titel: h2.getBoundingClientRect().width, karte: karte.getBoundingClientRect().width, zeilen, gebrochen: h2.scrollWidth > h2.clientWidth + 1 };
  });
  await p.close();
  return r;
}

describe("⑦ Regler › Fristen : le Held de la colonne de droite", () => {
  it("la règle est dans le CSS du Regler premium", () => { expect(seite()).toContain(REGEL); });
  it("le correctif parallèle de Q10 est lui aussi dans le CSS (le témoin le retire avec la règle)", () => { expect(seite()).toContain(REGEL_Q10); });
  for (const breite of [1100, 1600]) {
    it(`${breite} px : le titre prend la largeur de la carte, deux lignes au plus`, async () => {
      const r = await messen(seite(), breite);
      expect(r.titel).toBeGreaterThan(250);
      expect(r.titel).toBeGreaterThan(r.karte * 0.6);
      expect(r.zeilen).toBeLessThanOrEqual(2);
      expect(r.gebrochen).toBe(false);
    });
  }
  it("témoin : sans la règle (ni sa jumelle Q10, ni celle de la prod), le titre retombe sous 150 px (un mot par ligne)", async () => {
    expect(seite()).toContain(REGEL_Q10);
    expect(seite()).toContain(REGEL_PROD);
    const r = await messen(seite().replaceAll(REGEL, "").replaceAll(REGEL_Q10, "").replaceAll(REGEL_PROD, ""), 1100);
    expect(r.titel).toBeLessThan(150);
    expect(r.zeilen).toBeGreaterThan(3);
  });
});
