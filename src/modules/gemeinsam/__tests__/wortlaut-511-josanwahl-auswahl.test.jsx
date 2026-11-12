// ============================================================
//  WORTLAUT 511 (08.10.2026, 15 h 12) : « ici beuague je ne peux pas
//  selectionner le chantier pour le LN-vorbereitung » (le propriétaire, CEO).
//
//  CE QUE LA MESURE A DIT (docs/AUTOPILOT/LN-511/avant-prod-mesure.json,
//  bureau 1280 x 900, souris, semaines de production de la clause 377) :
//  le cablage de l ecran etait juste, la valeur posee etait juste, le
//  clavier choisissait. Ce qui manquait etait la place : la section .sec
//  porte overflow:hidden et coupait la feuille a son bord bas (section
//  jusqu a y = 804, feuille de 620 a 1040). Quatre lignes visibles, sept
//  dessinees nulle part, et un clic a leur place tombait sur .content, que
//  l ecouteur « clic a cote » lisait comme une fermeture.
//
//  CE QUE CE BANC TIENT. La maison n a pas de DOM vivant dans ses bancs
//  (pas de jsdom ; le banc 459 le dit deja) : le clic et le portail se
//  mesurent au navigateur, et la mesure est rangee dans
//  docs/AUTOPILOT/LN-511/apres-prod-mesure.json. Ici : la LOI de la
//  position (blattLage), qui decide ou la feuille se pose et combien elle
//  mesure ; la forme fermee rendue (le bouton ne nomme pas une feuille
//  absente) ; et les deux regles qui font exister le remede (le portail
//  dans le composant, le plan et la position fixe dans la feuille).
// ============================================================
import { describe, expect, it } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import JosanWahl from "../JosanWahl.jsx";
import { blattLage } from "../josanWahlOptionen.js";

const knopf = (top, hoehe = 44, left = 399, width = 719) => ({ top, bottom: top + hoehe, left, width });

describe("UNIT · blattLage, la loi de la position (511)", () => {
  it("temoin positif : de la place en bas, la feuille se pose sous le bouton, a sa largeur, et ne depasse pas la fenetre", () => {
    // Le cas de le propriétaire : bouton a y = 572 dans 900 px. Avant, la feuille
    // allait jusqu a 1040 ; elle s arrete desormais 8 px avant le bas.
    const l = blattLage(knopf(572), 900, false);
    expect(l).toEqual({ left: 399, width: 719, maxHeight: 900 - (572 + 44) - 8, top: 572 + 44 + 4 });
    expect(l.bottom).toBeUndefined();
  });
  it("le bouton pres du bas de la fenetre : la feuille passe AU-DESSUS, et dit sa distance au bas", () => {
    // 1280 x 900, bouton a y = 820 : il reste 36 px en bas, 812 en haut.
    const l = blattLage(knopf(820), 900, false);
    expect(l.top).toBeUndefined();
    expect(l.bottom).toBe(900 - 820 + 4);
    expect(l.maxHeight).toBe(420);
  });
  it("la feuille ne demande jamais plus que la regle CSS : min(52vh, 420px), et jamais moins de 120", () => {
    expect(blattLage(knopf(10), 2000, false).maxHeight).toBe(420);
    expect(blattLage(knopf(10), 500, false).maxHeight).toBe(Math.round(500 * 0.52));
    // Peu de place des deux cotes : le plancher tient.
    expect(blattLage(knopf(100), 240, false).maxHeight).toBe(120);
  });
  it("temoin negatif : au telephone (560 px et moins), rien a poser, le tiroir du bas de la regle CSS fait foi", () => {
    expect(blattLage(knopf(572), 844, true)).toBeNull();
  });
  it("temoin negatif : sans bouton mesure, rien a poser", () => {
    expect(blattLage(null, 900, false)).toBeNull();
  });
});

describe("RENDU · la forme fermee, et le lien du bouton a sa feuille", () => {
  const html = renderToStaticMarkup(h(JosanWahl, { value: "a", onChange: () => {}, "data-anker": "lnw.baustelle-waehlen" },
    h("option", { value: "", key: "v" }, "— Baustelle wählen —"),
    h("option", { value: "a", key: "a" }, "Bf Bad Friedrichshall · Infrago · 12.10.26")));
  it("fermee : pas de feuille, et le bouton ne nomme aucune feuille (aria-controls absent)", () => {
    expect(html).not.toContain("jw-blatt");
    expect(html).not.toContain("aria-controls");
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("Bf Bad Friedrichshall");
  });
});

describe("SOURCE · le remede existe la ou le defaut vivait", () => {
  const comp = fs.readFileSync(new URL("../JosanWahl.jsx", import.meta.url), "utf8");
  const css = fs.readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");
  it("la feuille part dans le corps du document par un portail, et le bouton la nomme quand elle est ouverte", () => {
    expect(comp).toMatch(/import \{ createPortal \} from "react-dom"/);
    expect(comp).toMatch(/createPortal\(feuille, document\.body\)/);
    expect(comp).toMatch(/\{feuilleGesetzt\}/);
    expect(comp).toMatch(/aria-controls=\{offen \? blattId : undefined\}/);
  });
  it("la feuille suit son bouton : mesure a l ouverture, remesure au defilement et au redimensionnement", () => {
    expect(comp).toMatch(/setLage\(messen\(\)\);\s*setOffen\(true\)/);
    expect(comp).toMatch(/addEventListener\("scroll", folgen, true\)/);
    expect(comp).toMatch(/addEventListener\("resize", folgen\)/);
  });
  it("la cause est toujours la (la section coupe), et la feuille passe desormais devant elle et devant les voiles", () => {
    expect(css).toMatch(/\.sec\{[^}]*overflow:hidden/);
    expect(css).toMatch(/\.jw-blatt\{z-index:10100\}/);
    expect(css).toMatch(/\.jw-blatt\.jw-schwebt\{position:fixed;top:auto;bottom:auto;right:auto\}/);
    // Le plan passe devant le plus haut voile de la maison.
    const voiles = [...css.matchAll(/\.(kmo|dle)-voile\{[^}]*z-index:(\d+)/g)].map((m) => +m[2]);
    expect(voiles.length).toBeGreaterThan(0);
    for (const z of voiles) expect(z).toBeLessThan(10100);
  });
  it("le bloc 511 est le dernier de styles.js, apres 507", () => {
    expect(css.lastIndexOf("fin WORTLAUT 511")).toBeGreaterThan(css.lastIndexOf("fin WORTLAUT 507"));
  });
});
