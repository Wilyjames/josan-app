// ============================================================
//  Z1 · REVUE D'INTÉGRATION AVANT LA POSE (13.12.2026) — DÉFAUT N° 6 (clé zwilling:premium_ueberall_1213).
//   Mein digitaler Zwilling, rendu dans le kit .zp : la carte « Regler & Simulation » (kit zrg-, jetons --tbd-*) n'avait
//   plus de fond, de bord, de marge intérieure ; « Regler öffnen » n'était plus un bouton. Les jetons --tbd-* ne sont posés
//   que par .tb-modul[data-design] (src/styles/tagesbericht.js), absent du kit .zp.
//   Vrai navigateur, vraie feuille du module (TAGESBERICHT_CSS) :
//   ① la carte a un fond, un bord, une marge intérieure ; le bouton a un bord arrondi ; les deux états (vide et rempli) ;
//   ② pas de cadre vide quand rien n'est ajouté ;
//   ③ témoin : sans le cadre, la carte perd fond et marge (le défaut de la capture).
//   Lancer : TZ=UTC npx vitest run <ce fichier>  (exclu des passes ordinaires par « *-browser.test.* »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import MeinZwillingD1 from "../premium/MeinZwillingD1.jsx";
import { ReglerKarte } from "../etape7/ReglerSeite.jsx";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";

const LEER = { funktionen: [], schritte: [], auftraege: [], signale: [], vertretung: {} };
const VOLL = { ...LEER, funktionen: [{ funktion: "Disposition", rolle: "titular" }] };
const render = (daten, zusatz) => renderToStaticMarkup(h(MeinZwillingD1, { daten, heute: "2026-12-13", titel: "Mein digitaler Zwilling", satz: "", leerText: "Heute nichts.",
  melden: () => {}, quittieren: () => {}, zusatz }));

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function karte(html) {
  const p = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  await p.setContent(`<!doctype html><html><head><style>:root{--grund:#f7f4ee;--flaeche:#fff;--linie:#ddd;--linie-weich:#eee;--tinte:#111;--tx-body:#333;--tx-muted:#666;--st-info:#2b5fb3;--st-info-fl:#e6eefb;--akzent:#b8912f}</style><style>${TAGESBERICHT_CSS}</style></head><body>${html}</body></html>`);
  const r = await p.evaluate(() => {
    const k = document.querySelector(".zrg-karte"), b = document.querySelector(".zrg-knopf");
    if (!k) return null;
    const ks = getComputedStyle(k), bs = getComputedStyle(b);
    return { bild: ks.backgroundImage, rand: ks.borderTopWidth, innen: ks.paddingLeft, knopfRadius: bs.borderTopLeftRadius, knopfRand: bs.borderTopWidth };
  });
  await p.close();
  return r;
}

describe("⑥ Mein Zwilling (kit .zp) : les cartes ajoutées gardent leur dessin", () => {
  for (const [titel, daten] of [["état vide", LEER], ["état rempli", VOLL]]) {
    it(`${titel} : fond, bord, marge, bouton`, async () => {
      const html = render(daten, h(ReglerKarte, {}));
      expect(html).toMatch(/class="tb-modul" data-design="ja" data-anker="mein-zwilling.zusatz"/);
      const r = await karte(html);
      expect(r.bild).not.toBe("none");
      expect(r.rand).toBe("1px");
      expect(parseFloat(r.innen)).toBeGreaterThanOrEqual(16);
      expect(parseFloat(r.knopfRadius)).toBeGreaterThan(10);
      expect(r.knopfRand).toBe("1px");
    });
  }
  it("rien d'ajouté : aucun cadre vide", () => {
    expect(render(LEER, null)).not.toContain("mein-zwilling.zusatz");
    expect(render(VOLL, null)).not.toContain("mein-zwilling.zusatz");
  });
  it("témoin : sans le cadre, le défaut de la capture (ni fond, ni marge intérieure)", async () => {
    const ohne = render(LEER, h(ReglerKarte, {})).replace(/<div class="tb-modul" data-design="ja" data-anker="mein-zwilling.zusatz"[^>]*>/, "<div>");
    const r = await karte(ohne);
    expect(r.bild === "none" || parseFloat(r.innen) === 0).toBe(true);
  });
});
