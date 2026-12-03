// ============================================================
//  M13 (03.12.2026) · p0.design-premium — DEUX `!important` MORTS QUITTENT LA FEUILLE, LE PLAFOND RESTE À 99.
//  MOBIL-A P2-3 (styles/mobilA.js, 30.11) en a ajouté deux NÉCESSAIRES (un seul défilement au téléphone : ~20 règles
//  62vh de spécificité > (0,4,0) ; retirés, mobil-a/p2-bureau-telefon rougit). La feuille en portait 101. Deux autres
//  ne battaient plus rien et partent, sous @media (max-width:1020px) :
//   · .side-brand{display:flex!important}  — toute déclaration `display` qui vise .side-brand dit `flex`
//     (styles.js `.side-brand`, refonte/side.js `.side .side-brand.side-brand` (0,3,0)) : sans la marque, flex quand même.
//   · .side-close{display:inline-flex!important} — son seul concurrent est `.side-close{display:none}`, même
//     spécificité, PLUS HAUT dans la feuille : sans la marque, la règle du téléphone gagne par l'ordre.
//  À l'impression, .side entière est `display:none!important` : rien de la barre ne s'imprime, avant comme après.
//  Ce banc était VERT avant le retrait (marques présentes) et l'est après : le rendu ne bouge pas.
//  Mesuré dans l'app vraie (démo, Administrator), 390 / 768 / 1280, clair / sombre, menu fermé / ouvert, impression.
//  Sonde de recensement (hors dépôt) : les 101 marques une à une retirées et remises sur tous les écrans du bureau et
//  de l'app MA, 390 et 1280, clair et sombre — ces deux-là n'ont changé le style calculé d'aucun élément.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { starten, seite, rolleOeffnen } from "../mobil-a/_app.js";

let app, p;
beforeAll(async () => {
  app = await starten();
  p = await seite(app, [390, 844]);
  await rolleOeffnen(app, p, "Administrator");
}, 600000);
afterAll(async () => { if (app) await app.zu(); });

const messen = () => p.evaluate(() => {
  const st = (sel) => { const e = document.querySelector(sel); if (!e) return null; const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
    return { display: cs.display, w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top) }; };
  return { brand: st(".side .side-brand"), close: st(".side .side-close"), side: st(".side") };
});

describe("les deux marques retirées ne changeaient rien", () => {
  for (const [w, h] of [[390, 844], [768, 1024], [1280, 900]]) {
    for (const th of ["light", "dark"]) {
      it(`${w} px, ${th} : menu fermé puis ouvert — .side-brand flex, .side-close affiché au téléphone et à la tablette, caché au bureau`, async () => {
        await p.setViewportSize({ width: w, height: h });
        await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, th);
        await p.waitForTimeout(250);
        const zu = await messen();
        expect(zu.brand && zu.brand.display).toBe("flex");
        // .side-close est un enfant de .side-brand (flex) : son `inline-flex` est « blockifié » en `flex` au calcul (CSS Display 3).
        expect(zu.close && zu.close.display).toBe(w <= 1020 ? "flex" : "none");
        if (w <= 1020) {
          await p.evaluate(() => { const b = document.querySelector(".burger"); if (b) b.click(); });
          await p.waitForTimeout(450);
          const auf = await messen();
          expect(auf.brand.display).toBe("flex");
          expect(auf.close.display).toBe("flex");
          expect(auf.close.w, "le bouton « fermer » se voit et se touche").toBeGreaterThanOrEqual(38);
          expect(auf.close.h).toBeGreaterThanOrEqual(38);
          expect(auf.brand.h).toBeGreaterThan(0);
          await p.evaluate(() => { const b = document.querySelector(".side-close"); if (b) b.click(); });
          await p.waitForTimeout(450);
        }
      }, 120000);
    }
  }
  it("impression : la barre latérale entière reste cachée (marque ou pas)", async () => {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.emulateMedia({ media: "print" });
    const m = await messen();
    expect(m.side.display).toBe("none");
    expect(m.close.w + m.close.h + m.brand.w + m.brand.h).toBe(0);
    await p.emulateMedia({ media: "screen" });
  }, 60000);
});

describe("la feuille : les deux règles du téléphone ne portent plus la marque", () => {
  it("styles.js, @media (max-width:1020px) : .side-brand{display:flex; et .side-close{display:inline-flex; sans !important", async () => {
    const { css } = await import("../../styles.js");
    const nu = css.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(nu).not.toMatch(/\.side-brand\{display:flex!important/);
    expect(nu).not.toMatch(/\.side-close\{display:inline-flex!important/);
    expect(nu).toMatch(/\.side-brand\{display:flex;align-items:center;gap:12px;/);
    expect(nu).toMatch(/\.side-close\{display:inline-flex;align-items:center;justify-content:center;margin-left:auto;/);
  });
});
