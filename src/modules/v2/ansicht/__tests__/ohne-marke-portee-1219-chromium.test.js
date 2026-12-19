// ============================================================
//  css:v2_ohne_marke_1219 · dans Chromium (réel) — la marque et le cadre pointillé ont disparu en AN, l'ESPACEMENT est identique :
//  mesure calculée (getBoundingClientRect, styles calculés), jamais un nombre écrit. Même HTML avec / sans la clé (même feuille V2Stil,
//  feinschliff AUS puis AN), à 390 et 1280. « Avant » = la feuille sans OHNE_CSS ET la marque rendue (le HTML d'avant).
//  PORTÉE : la règle ne touche que `.v2e…` ; hors d'une carte V2 (une carte « v2e-karte » sans « v2e-neu », un hôte qui n'est pas .v2e),
//  aucun style ne change. Contre-épreuve : un cadre qui décale d'une unité est vu ; la règle sans `.v2e` serait vue.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { V2E_CSS } from "../stil.js";
import fs from "node:fs";
import path from "node:path";
import { OHNE_CSS, OHNE_REGELN } from "../ohneMarke1219.js";

// css:v2_feinschliff_1219 est présent dans la prod et dans le train, absent de l'essai de base : lu seulement s'il existe (même banc partout).
const FEIN_DATEI = path.resolve(__dirname, "../feinschliff1219.js");
const FEIN_DA = fs.existsSync(FEIN_DATEI);
const FEIN_CSS = FEIN_DA ? (await import(/* @vite-ignore */ FEIN_DATEI)).FEIN_CSS : "";

const MARKE = '<span class="v2e-marke" data-v2-neu="">neu · V2</span>';
const KARTE = (mit, extra = "") => `<div class="v2e-karte v2e-neu" id="k" data-held="">${mit ? MARKE : ""}<p class="v2e-ueber">Titel</p><h2>Wochenplan</h2><p>Text eins</p>${extra}</div>`;
const SEITE = (mit, extra = "") => `<div class="v2e" style="container-type:inline-size;container-name:v2e;width:100%;max-width:60rem">${KARTE(mit, extra)}<div class="v2e-karte v2e-neu" id="n">${mit ? MARKE : ""}<h3>Zweite Karte</h3></div></div><div class="v2e-karte" id="normal"><h3>Normale Karte</h3></div>`;
const VARS = ":root{--linie-weich:#d9d6cf;--tinte:#1a1a1a;--flaeche:#fff;--akzent:#c9a227;--akzent-tinte:#221A08;--fs-xs:.75rem;--fs-sm:.8125rem}body{margin:0;font:1rem/1.4 sans-serif}";

let browser = null; let page = null;
beforeAll(async () => {
  const { chromium } = await import("playwright");
  browser = await chromium.launch({ args: ["--headless", "--no-sandbox"] });
  const ctx = await browser.newContext(); await ctx.route(/^https?:\/\//, (r) => r.abort());
  page = await ctx.newPage(); await page.setContent("<!doctype html><html><body></body></html>");
}, 120000);
afterAll(async () => { if (browser) await browser.close(); });

/** Mise en page + styles d'une carte : rects (carte, 2e carte, chaque enfant hors marque), styles de cadre. */
async function messen({ breite, mit, css, extra }) {
  await page.setViewportSize({ width: breite, height: 900 });
  return page.evaluate(([html, css]) => {
    document.head.innerHTML = `<style>${css}</style>`; document.body.innerHTML = html;
    const rect = (e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 1000) / 1000); };
    const stil = (e, k) => getComputedStyle(e)[k];
    const k = document.getElementById("k"), n = document.getElementById("n"), nor = document.getElementById("normal");
    const kinder = [...k.children].filter((c) => !c.classList.contains("v2e-marke")).map(rect);
    const rahmen = (e) => ["outlineStyle", "outlineWidth", "borderTopStyle", "borderTopWidth", "borderLeftWidth", "borderTopColor", "boxShadow", "marginTop", "marginBottom", "paddingTop", "paddingLeft"].map((p) => stil(e, p));
    return {
      karte: rect(k), zweite: rect(n), normal: rect(nor), kinder, markeKnoten: document.querySelectorAll("[data-v2-neu]").length,
      rahmenK: rahmen(k), rahmenN: rahmen(nor), docH: document.documentElement.scrollHeight, docB: document.documentElement.scrollWidth,
    };
  }, [html(mit, extra), css]);
}
const html = (mit, extra) => SEITE(mit, extra);
const FEINMODI = [["feinschliff AUS", ""], ...(FEIN_DA ? [["feinschliff AN", FEIN_CSS]] : [])];
const BREITEN = [390, 1280];

describe("AN : la marque et le cadre pointillé ont disparu ; l'espacement est celui d'avant (mesuré)", () => {
  for (const breite of BREITEN) for (const [fname, fein] of FEINMODI) {
    it(`${breite} · ${fname}`, async () => {
      const vorher = await messen({ breite, mit: true, css: VARS + V2E_CSS + fein });                   // avant : marque présente, pas de OHNE_CSS
      const nachher = await messen({ breite, mit: false, css: VARS + V2E_CSS + fein + OHNE_CSS });      // AN : pas de marque, OHNE_CSS à la fin
      expect(vorher.markeKnoten).toBe(2); expect(nachher.markeKnoten).toBe(0);
      // mise en page identique : carte, 2e carte, carte normale, chaque enfant, hauteur et largeur du document
      expect(nachher.karte).toEqual(vorher.karte); expect(nachher.zweite).toEqual(vorher.zweite); expect(nachher.normal).toEqual(vorher.normal);
      expect(nachher.kinder).toEqual(vorher.kinder); expect(nachher.docH).toBe(vorher.docH); expect(nachher.docB).toBe(vorher.docB);
      // plus de pointillé, plus de contour : bord plein de 1px, comme une carte normale (la 3e carte, non « neu », est le témoin)
      const [oStil, , bStil, bBreit, lBreit, , schatten, mt, mb, pt, pl] = nachher.rahmenK;
      expect(oStil).toBe("none");
      expect(bStil).toBe("solid"); expect(bBreit).toBe("1px"); expect(lBreit).toBe("1px");
      expect(nachher.rahmenK[5]).toBe(nachher.rahmenN[5]);        // même couleur de bord que la carte normale
      expect(schatten).toBe(nachher.rahmenN[6]);                   // même ombre que la carte normale
      // espacement intérieur / extérieur calculé = avant
      expect([mt, mb, pt, pl]).toEqual([vorher.rahmenK[7], vorher.rahmenK[8], vorher.rahmenK[9], vorher.rahmenK[10]]);
      // avant : le pointillé existait bien (sinon la preuve ne prouve rien)
      expect(vorher.rahmenK[2] === "dashed" || vorher.rahmenK[0] === "dashed").toBe(true);
    });
  }
  it("portée : une carte SANS « v2e-neu » et un hôte hors .v2e ne changent pas", async () => {
    for (const breite of BREITEN) {
      const a = await messen({ breite, mit: false, css: VARS + V2E_CSS });
      const b = await messen({ breite, mit: false, css: VARS + V2E_CSS + OHNE_CSS });
      expect(b.normal).toEqual(a.normal); expect(b.rahmenN).toEqual(a.rahmenN);
    }
    for (const regel of OHNE_REGELN) for (const sel of regel.slice(0, regel.indexOf("{")).split(",")) expect(sel.trim().startsWith(".v2e")).toBe(true);
    const aussen = await page.evaluate(([css]) => {
      document.head.innerHTML = `<style>${css}</style>`; document.body.innerHTML = '<div class="v2e-neu" id="x" style="border:1px dashed red;outline:1px dashed red">hôte V1</div>';
      const s = getComputedStyle(document.getElementById("x")); return [s.outlineStyle, s.borderTopStyle];
    }, [VARS + V2E_CSS + OHNE_CSS]);
    expect(aussen[1]).toBe("dashed");   // le style en ligne d'un hôte hors carte reste
  });
});

describe("contre-épreuves", () => {
  it("feinschliff : modes mesurés (déclaré : AUS seul si le fichier est absent de la base)", () => { expect(FEINMODI.length).toBe(FEIN_DA ? 2 : 1); });
  it("un cadre qui décale d'une unité est vu (border .125rem) ; un OHNE_CSS sans clé n'existe pas : sans la règle, le pointillé reste", async () => {
    const vorher = await messen({ breite: 390, mit: false, css: VARS + V2E_CSS + FEIN_CSS + OHNE_CSS });
    const schief = await messen({ breite: 390, mit: false, css: VARS + V2E_CSS + FEIN_CSS + OHNE_CSS.replace("border:1px solid", "border:.125rem solid") });
    expect(schief.kinder).not.toEqual(vorher.kinder);
    const ohneRegel = await messen({ breite: 390, mit: false, css: VARS + V2E_CSS + FEIN_CSS });
    if (FEIN_DA) expect(ohneRegel.rahmenK[2]).toBe("dashed");   // sans la règle, le pointillé du feinschliff reste : la règle est nécessaire
    const ohneFein = await messen({ breite: 390, mit: false, css: VARS + V2E_CSS });
    expect(ohneFein.rahmenK[0]).toBe("dashed");      // sans la règle (feinschliff AUS), le contour pointillé reste
  });
  it("la marque en AN (nœud laissé) est vue", async () => {
    const m = await messen({ breite: 390, mit: true, css: VARS + V2E_CSS + OHNE_CSS });
    expect(m.markeKnoten).toBe(2);
  });
});
