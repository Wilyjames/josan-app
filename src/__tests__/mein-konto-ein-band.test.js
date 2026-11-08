// ============================================================
//  08.11.2026 · MEIN KONTO — UN SEUL BANDEAU NAVY (B, DÉCIDÉ ; RENDU C.rel-css).
//  Deux bandeaux s'empilaient : l'onglet « Mein Konto » de la Kopfleiste (en-tête
//  gelé, il reste) puis la bande .zentrale de l'écran. La bande de l'écran ne se
//  peint plus, par la feuille seulement (App.jsx intact), et SEULEMENT sous
//  .konto-schirm : les autres Zentralen gardent leur bande.
//  Contre-preuve : rouge sur la prod 1e070f0f67 (la règle n'existait pas).
//  Mesure navigateur 390/768/1024/1440 : scripts/css-mobil/mein-konto-ein-band.mjs.
// ============================================================
import { describe, it, expect } from "vitest";
import { BREITE_FEIN_CSS } from "../styles/breiteFein.js";
import { css } from "../styles.js";

const ohne = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const regeln = (s) => [...ohne(s).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), decl: m[2] }));

describe("Mein Konto · un seul bandeau navy", () => {
  it("① la bande de la Zentrale de Mein Konto ne se peint plus", () => {
    expect(ohne(BREITE_FEIN_CSS)).toContain(".shell .content .konto-schirm>.zentrale{display:none}");
    // et elle bat la règle d'affichage la plus forte de la bande (refonte/szene.js, 0,3,0, posée après)
    expect(ohne(css)).toContain(".shell .content .zentrale{display:flex");
  });
  it("② et rien d'autre : aucune règle ne cache .zentrale hors de .konto-schirm", () => {
    // la bande ELLE-MÊME (dernier sélecteur = .zentrale, sans pseudo-élément ni descendant) — pas ses parties
    const laBande = (s) => /\.zentrale(\[[^\]]*\]|:not\([^)]*\))*\s*$/.test(s.trim());
    const fautives = regeln(css).filter((r) => /display:\s*none/.test(r.decl) && r.sel.split(",").some((s) => laBande(s) && !/^\.shell \.content \.konto-schirm\s*>\s*\.zentrale$/.test(s.trim())));
    expect(fautives.map((r) => r.sel)).toEqual([]);
  });
});
