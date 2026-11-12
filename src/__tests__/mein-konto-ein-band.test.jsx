// ============================================================
//  08.11.2026 · MEIN KONTO — UN SEUL BANDEAU NAVY, ET AUCUNE FONCTION MANQUANTE
//  (B, DÉCIDÉ ; règle de le propriétaire ; RENDU C.rel-css).
//  Deux bandeaux navy s'empilaient : l'onglet « Mein Konto » de la Kopfleiste (la
//  bande de la Ressort TEAM, en-tête gelé : il reste) puis la bande .zentrale de
//  l'écran. La bande de l'écran perd son fond navy et son titre en double ; ses
//  sauts vers les sections (Zugang, Benachrichtigungen, Anzeige, Team & Rollen)
//  RESTENT, en rangée compacte de liens clairs. Par la feuille seulement (App.jsx
//  intact), et seulement sous .konto-schirm.
//  Contre-preuve : ① rouge sur la prod 9d16524786 (la bande y est navy, titre compris).
//  Mesure navigateur 390/768/1024/1440, clair et sombre (1 bandeau navy, sauts
//  visibles ≥ 4,5:1, Tab + Entrée) : scripts/css-mobil/mein-konto-ein-band.mjs.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BREITE_FEIN_CSS } from "../styles/breiteFein.js";
import { css } from "../styles.js";
import ZentraleBand from "../modules/gemeinsam/ZentraleBand.jsx";

const ohne = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const regeln = (s) => [...ohne(s).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), decl: m[2] }));
const K = ".shell .content .konto-schirm>.zentrale";
const regel = (sel) => regeln(BREITE_FEIN_CSS).find((r) => r.sel === sel);

describe("Mein Konto · un seul bandeau navy, les sauts restent", () => {
  it("① la bande de l'écran ne se peint plus en navy et ne répète plus le titre (0,4,0 bat « .shell .content .zentrale »)", () => {
    expect(regel(K) && regel(K).decl).toMatch(/background:none/);
    expect(regel(`${K}>.zentrale-kopf`) && regel(`${K}>.zentrale-kopf`).decl).toMatch(/display:none/);
    expect(ohne(css)).toContain(".shell .content .zentrale{display:flex");
  });
  it("② aucune fonction manquante : la bande, ses sauts et leurs boutons restent affichés", () => {
    for (const r of regeln(css)) {
      const touche = r.sel.split(",").some((s) => /konto-schirm/.test(s) && /\.zentrale(-glieder|-glied)?(?![-\w])/.test(s) && !/zentrale-kopf|::?(before|after)|zentrale-glied-(u|ic)/.test(s));
      if (touche) expect(r.decl, r.sel).not.toMatch(/display:\s*none|visibility:\s*hidden/);
    }
    const html = renderToStaticMarkup(<ZentraleBand konto={{ benachrichtigungen: true, anzeige: true, team: true }} />);
    expect((html.match(/class="zentrale-glied"/g) || []).length).toBe(4);
  });
  it("③ les liens se lisent sur fond clair, dans les deux thèmes : encre et surface du thème, aucune couleur en dur", () => {
    const g = regel(`${K} .zentrale-glied`).decl;
    expect(g).toMatch(/color:var\(--tinte\)/);
    expect(g).toMatch(/background:var\(--flaeche\)/);
    expect(g).toMatch(/min-height:var\(--tap/);
    expect(ohne(BREITE_FEIN_CSS.slice(BREITE_FEIN_CSS.indexOf(K)))).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });
  it("④ et rien d'autre : aucune règle ne cache la bande .zentrale elle-même", () => {
    const laBande = (s) => /\.zentrale(\[[^\]]*\]|:not\([^)]*\))*\s*$/.test(s.trim());
    const fautives = regeln(css).filter((r) => /display:\s*none/.test(r.decl) && r.sel.split(",").some(laBande));
    expect(fautives.map((r) => r.sel)).toEqual([]);
  });
});
