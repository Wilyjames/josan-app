// ============================================================
//  C3 K-R3-C (20.12.2026) · fix:v2_daumen_ziel_1219 DANS CHROMIUM, SANS PAIE. Les écrans que la fiche nomme (Wochenplan,
//  Dossier, Vergleich, Strategie GF, Krise, Krise 16:40, Stadt), vrais composants, données de copie, 390 au doigt
//  (isMobile + hasTouch : pointer:coarse) et 1440 à la souris.
//   ① clé AN, 390 : chaque button / summary / [role=button] visible de la zone ≥ 2.75rem (44 CSS-px) en hauteur ET en largeur ;
//   ② clé AUS (absente, « aus », « AN ») : DAUMEN_CSS absent de la page, et la contre-épreuve mesure : des cibles < 2.75rem
//      existent à 390 (le banc voit ce que la clé corrige) ;
//   ③ 1440 à la souris : la règle ne s'applique pas — la taille de chaque cible est la même clé AN et AUS (rien au bureau) ;
//   ④ aucune requête réseau, aucune erreur de page ; la garde A61 du harnais reste active (aucune lecture vide de la porte) ;
//   ⑤ le paquet ne contient aucun module de paie (régions du bundler lues sur le texte assemblé).
//  Pourquoi ce banc : le voisin c2-zugang-1219-chromium remplit la porte A61 avec les vraies fonctions de l'app
//  (FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js, data/backendFlag.js) qui tirent des modules de paie : depuis la
//  garde native (dd1995abb4f) son assemblage est refusé. Ici aucun de ces modules n'est importé ; la carte passe par
//  schalterLeserSetzen seul. Ni src/styles.js (sa feuille refonte importe une feuille de paie) : V2Stil, posé par les écrans.
//  Selbst N'EST PAS monté ici (NON PROUVÉ dans Chromium, déclaré) : V2Selbst → zwillingRegler/selbst/selbst.js → lesbarZahlen1215.js
//  → conceptReste/ampel.js → stundenKette.js → data/backendFlag.js → modules de paie ; la règle est la même pour tous (:root .v2e).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";
import { DAUMEN_CSS } from "../../modules/v2/ansicht/daumen/stil.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2StadtSchicht } from "src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx";
const ALLE = ["chiffres_1219", "ecran_dossier_1217", "ecran_krise_1217", "ecran_stadt_1217", "ecran_vergleich_1217",
  "ecran_wochenplan_1217", "inverse_1219", "krise_voll_1218", "libellen_1218", "warum_1218"];
const BASIS = Object.fromEntries(ALLE.map((k) => ["concept:v2_" + k, "an"]));
const SZENEN = {
  wochenplan: () => h(V2WochenplanBand),
  dossier: () => h(V2Dossier, null),
  vergleich: () => h(V2Vergleich, null),
  krise: () => h(V2Krise, null),
  stadt: () => h(V2StadtSchicht, null),
};
window.__zeigen = (szene, wert) => {
  const karte = { ...BASIS, ...(wert === undefined ? {} : { "fix:v2_daumen_ziel_1219": wert }) };
  schalterLeserSetzen(() => karte); akteurLeserSetzen(() => ({ drole: "chefin" }));
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(SZENEN[szene]());
};
`;

// écran de la fiche → [scène, zone (data-anker)]
const ECRANE = [
  ["Wochenplan", "wochenplan", '[data-anker="v2.wochenplan.band"]'],
  ["Dossier", "dossier", '[data-anker="v2.dossier.172"]'],
  ["Vergleich", "vergleich", '[data-anker="v2.vergleich"]'],
  ["Strategie GF", "vergleich", '[data-anker="v2.strategie"]'],
  ["Krise", "krise", '[data-anker="v2.krise"]'],
  ["Krise 16 h 40", "krise", '[data-anker="v2.krise.1640"]'],
  ["Stadt", "stadt", '[data-anker="v2.stadt"]'],
];
const SCHRIFT = "html,body{margin:0;font-family:system-ui,sans-serif;background:#fff}#wurzel{padding:1rem;max-width:90rem;margin:0 auto}";

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE, { horsScene: ["src/modules/planspiel1215/host/plan1222/ville-uploads/lesen.js", "src/modules/zielPlan1224/ZielPlanHost.jsx#ZielPlanHost"] });   // K4 22.12 : chargé par belegQuelle1222.js sous planspiel:ville_uploads_1222 seulement, clé absente ici
  }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

/** Monte un écran ; rend les cibles visibles de la zone (taille), le texte des <style>, le réseau et les erreurs. */
async function messen(szene, zone, wert, breite) {
  const telefon = breite < 600;
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, isMobile: telefon, hasTouch: telefon });
  await ctx.clock.setFixedTime(new Date("2026-12-16T09:00:00Z"));
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate(([s, w]) => window.__zeigen(s, w), [szene, wert]);
  await page.locator(zone).first().waitFor({ state: "attached", timeout: 15000 });
  await page.waitForTimeout(200);
  const r = await page.evaluate((zz) => {
    const z = document.querySelector(zz);
    for (const d of z.querySelectorAll("details")) d.open = true;
    const sichtbar = (el) => { const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    const ziele = [...z.querySelectorAll("button,summary,[role=button]")].filter((b) => sichtbar(b) && !b.closest("[aria-hidden=true]"));
    return {
      laenge: z.innerHTML.length,
      ziele: ziele.map((b, i) => { const q = b.getBoundingClientRect(); return { i, w: Math.round(q.width * 10) / 10, h: Math.round(q.height * 10) / 10, name: `${b.tagName.toLowerCase()} « ${(b.innerText || b.getAttribute("aria-label") || "").trim().slice(0, 30)} »` }; }),
      stile: [...document.querySelectorAll("style")].map((s) => s.textContent).join("\n"),
    };
  }, zone);
  await ctx.close();   // a61Bewachen : une lecture vide de la porte par l'écran ferait échouer ici
  return { ...r, anfragen, fehler };
}
const klein = (ziele) => ziele.filter((z) => z.h < 44 - 0.5 || z.w < 44 - 0.5).map((z) => `${z.name} ${z.w}×${z.h}`);

describe("fix:v2_daumen_ziel_1219 · cibles au doigt dans Chromium, sans paie", () => {
  it("⑤ le paquet de la scène ne contient aucun module de paie (régions du bundler)", () => {
    expect(c.browser, c.grund).toBeTruthy();
    const regionen = (skript.match(/\/\/#region [^\n]+/g) || []).map((x) => x.slice(10));
    expect(regionen.length).toBeGreaterThan(50);
    expect(regionen.filter((x) => /lohn|lib\/woche\.js|vertretungQuelle|Abwesenheiten|roles\.js|backendFlag|styles\.js|FaulerBildschirm|lib\/rechte\.js|fixProfileSicht/i.test(x))).toEqual([]);
  });
  let kleinAus = 0;
  for (const [titel, szene, zone] of ECRANE) {
    it(`${titel} · ① AN 390 : toutes les cibles ≥ 2.75rem ; ② AUS : feuille absente ; ③ 1440 : AN = AUS ; ④ réseau et erreurs`, async () => {
      expect(c.browser, c.grund).toBeTruthy();
      const an = await messen(szene, zone, "an", 390);
      expect(an.laenge, `${titel} : écran monté, non vide`).toBeGreaterThan(0);
      expect(an.ziele.length, `${titel} : au moins une cible`).toBeGreaterThan(0);
      expect(an.stile).toContain(DAUMEN_CSS);
      expect(klein(an.ziele), titel).toEqual([]);
      for (const wert of [undefined, "aus", "AN"]) {
        const aus = await messen(szene, zone, wert, 390);
        expect(aus.stile.includes(DAUMEN_CSS), `${titel} · clé ${String(wert)}`).toBe(false);
        expect(aus.ziele.length).toBe(an.ziele.length);
        kleinAus += klein(aus.ziele).length;
        expect(aus.anfragen).toEqual([]); expect(aus.fehler).toEqual([]);
      }
      const anB = await messen(szene, zone, "an", 1440);
      const ausB = await messen(szene, zone, undefined, 1440);
      expect(anB.ziele, `${titel} : au bureau, la clé ne change aucune cible`).toEqual(ausB.ziele);
      for (const x of [an, anB, ausB]) { expect(x.anfragen).toEqual([]); expect(x.fehler).toEqual([]); }
    }, 180000);
  }
  it("② contre-épreuve : clé AUS, des cibles < 2.75rem existent à 390 (la mesure voit ce que la clé corrige)", () => {
    expect(kleinAus).toBeGreaterThan(0);
  });
});
