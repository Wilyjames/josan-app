// Wagon u-styles n°5 · PASSE5-ZB-01 (M1.c-zeit → A.hotfix-bureau → A.u-styles, bus …6k2f / …85y2).
// Zeiterfassung (Durchführung › Zeit) : le tableau .ze-tbl-wrap demandait 1233–1252 px de contenu minimal
// (9 colonnes de commandes) dans un cadre de 1074 (1440), 814 (1180), 658 (1024), 758 (820) : Präsenz /
// Durchführung / Mehr hors champ, défilement interne sans indice. Mesuré dans l'app locale (?dev=dispo).
// Tranché : le tableau ne s'affiche que s'il tient EN ENTIER dans son cadre ; sinon fiches en grille
// (requête de conteneur sur le cadre, styles.js:15436-15438). docs/ANFORDERUNGEN-WORTLAUT.md l.7840 (« responsive ») : « tous les
// écrans tiennent à toute largeur … sans texte coupé ni chevauchement ».
// Fixture : la vraie ligne du DOM (monde démo, nom remplacé), fixtures/ze-zeile.html.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { css } from "../../styles.js";

const kopf = [...fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
const zeile = fs.readFileSync(path.join(process.cwd(), "src/__tests__/u-styles-1111/fixtures/ze-zeile.html"), "utf8");
// [viewport, largeur du cadre mesurée dans l'app]
const FAELLE = [[[820, 1180], 758], [[1024, 768], 658], [[1180, 820], 814], [[1440, 900], 1074]];

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function mess([w, h], rahmen) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  try {
    await p.setContent(`<!doctype html><html data-theme="light" data-fs="norm" data-fs-prozent="100" data-schrift="standard"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${kopf}</style><style>${css}</style></head><body><div class="shell"><main class="main"><div style="width:${rahmen}px">${zeile}</div></main></div></body></html>`);
    return await p.evaluate(() => {
      const wr = document.querySelector(".ze-tbl-wrap"); const R = wr.getBoundingClientRect();
      const zellen = [...wr.querySelectorAll("tbody th, tbody td")];
      const aus = zellen.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > R.right + 1 || r.left < R.left - 1); }).map((e) => e.dataset.label);
      return { cw: wr.clientWidth, sw: wr.scrollWidth, aus, anzeige: getComputedStyle(wr.querySelector("table")).display };
    });
  } finally { await p.close(); }
}

describe("PASSE5-ZB-01 · Zeiterfassung : aucune colonne hors du cadre", () => {
  for (const [vp, rahmen] of FAELLE) {
    it(`${vp[0]} (cadre ${rahmen} px) : rien ne dépasse, Präsenz / Durchführung / Mehr visibles`, async () => {
      const m = await mess(vp, rahmen);
      expect(m.aus, `cellules hors cadre : ${m.aus.join(", ")}`).toEqual([]);
      expect(m.sw).toBeLessThanOrEqual(m.cw);
    }, 30000);
  }
  it("1900 (cadre 1514 px) : témoin, le tableau reste un tableau quand il tient", async () => {
    const m = await mess([1900, 1000], 1514);
    expect(m.anzeige).toBe("table");
    expect(m.aus).toEqual([]);
  }, 30000);
});
