// ============================================================
//  MOD-NAVIGATION 11.11.2026 · N3 — LE FIL NOMME LA ZENTRALE QUE CE PROFIL
//  VOIT, PAS CELLE D'UN AUTRE.
//
//  LE CAS. « Berichte » et « Aufgaben » vivent dans DEUX Zentralen
//  (décision du 03.11 : Koordination pour les Leitungen, Protokoll & Archiv
//  en remplacement). `zentraleVon(view, nav)` tranche avec le menu filtré du
//  profil. Le fil l'appelait SANS menu : il rendait toujours la Zentrale
//  principale. Un profil qui ne voit de Koordination que « Berichte » lisait
//  donc « Koordination › Berichte » au-dessus d'un écran que son menu range
//  sous « Protokoll & Archiv ».
//
//  La pièce reçoit maintenant `nav` (le menu DÉJÀ filtré). Sans lui, elle
//  rend ce qu'elle rendait : `App.jsx` (hors périmètre) n'a qu'un attribut
//  à ajouter à la ligne qui la monte.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NavFaden from "../NavFaden.jsx";
import { fadenBauen } from "../../../lib/navigation/faden.js";
import { zentraleVon } from "../../gemeinsam/zentralen.js";

// Un menu filtré où le profil ne voit, de Koordination, QUE « Berichte » —
// mais trois écrans de Protokoll & Archiv.
const NAV_ARCHIV = [["BÜRO", [["berichte", "Berichte", null], ["verlauf", "Verlauf", null], ["dokumentation", "Dokumentation", null]]]];
// Un menu de Leitung : Koordination y a plusieurs écrans visibles.
const koordination = zentraleVon("berichte");
const NAV_LEITUNG = [["BÜRO", koordination.glieder.slice(0, 4).map((g) => [g.view, g.view, null]).concat([["berichte", "Berichte", null]])]];

const rendu = (nav, navProp) => renderToStaticMarkup(h(NavFaden, {
  teile: fadenBauen({ navg: nav, view: "berichte" }), nav: navProp,
}));

describe("N3 — le mot du groupe dans le fil suit le menu du profil", () => {
  it("le monde est bien celui du cas : sans menu, « Berichte » est rangé sous la Zentrale principale", () => {
    expect(koordination.id).toBe("koordination");
    expect(zentraleVon("berichte", NAV_ARCHIV).id).toBe("protokoll");
    expect(zentraleVon("berichte", NAV_LEITUNG).id).toBe("koordination");
  });
  it("profil qui ne voit que « Berichte » de Koordination : le fil dit « Protokoll & Archiv »", () => {
    const html = rendu(NAV_ARCHIV, NAV_ARCHIV);
    expect(html).toContain("Protokoll &amp; Archiv");
    expect(html).not.toContain("Koordination");
  });
  it("Leitung : le fil dit toujours « Koordination »", () => {
    const html = rendu(NAV_LEITUNG, NAV_LEITUNG);
    expect(html).toContain("Koordination");
    expect(html).not.toContain("Protokoll");
  });
  it("sans `nav` (ou avec un `nav` illisible), rien ne change : la Zentrale principale, aucune exception", () => {
    for (const n of [undefined, null, "x", 7]) expect(rendu(NAV_ARCHIV, n), String(n)).toContain("Koordination");
  });
  it("un écran d'une seule Zentrale ne dépend pas de `nav`", () => {
    const nav = [["PLANUNG", [["plan", "Wochenplan", null]]]];
    const teile = fadenBauen({ navg: nav, view: "plan" });
    const avec = renderToStaticMarkup(h(NavFaden, { teile, nav }));
    expect(avec).toBe(renderToStaticMarkup(h(NavFaden, { teile })));
    expect(avec).toContain("Disposition");
  });
});
