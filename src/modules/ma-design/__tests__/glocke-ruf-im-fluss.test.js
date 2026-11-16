// ============================================================
//  08.11.2026 · MA-DESIGN (C ebhm via A 13:30Z) — « Neue Benachrichtigung » ne recouvre plus le héros.
//  La carte d'arrivée de la cloche (.nbell-ruf, NotificationBell) est en position fixed au téléphone : à 10:00 elle
//  couvrait le héros. Dans l'en-tête de la palette elle entre dans le flux, sur sa propre ligne, et pousse le contenu.
//  Sonde au navigateur (Playwright, Mo. 09.11 10:00, monde palette) — chevauchement bannière ∩ héros en px² :
//    avant (essai 4 sans la règle) 320 : 9869, 390 : 12267, 1440 : 0 ; après 320 / 390 / 1440 : 0, 0, 0
//    (la bannière finit à 133 px, le héros commence à 149 px ; au bureau 139 / 163).
//  Mutant tué : une des trois règles retirée (① rougit).
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

describe("cloche · la bannière d'arrivée dans le flux de l'en-tête", () => {
  it("① en-tête qui s'enroule, enveloppe effacée le temps de la bannière, bannière statique pleine largeur", () => {
    expect(MA_APP_CSS).toContain(".maapp .mx-top:has(.nbell-ruf){flex-wrap:wrap}");
    expect(MA_APP_CSS).toContain(".maapp .mx-top .nbell-wrap:has(> .nbell-ruf){display:contents}");
    expect(MA_APP_CSS).toMatch(/\.maapp \.mx-top \.nbell-ruf\{position:static;order:99;flex:1 0 100%;width:auto;max-width:none;/);
  });
  it("② aucune autre règle de la coque ne la remet en position fixed / absolute", () => {
    const regeln = MA_APP_CSS.match(/[^}]*\.nbell-ruf(?![-\w])[^{]*\{[^}]*\}/g) || [];
    for (const r of regeln) expect(r, r).not.toMatch(/position:\s*(fixed|absolute)/);
  });
});
