// ============================================================
//  403 tactile · famille 2 — M2.reste-non-fait, 12.11.2026. Mesure : rnf-403-tactile.json @ae9bd587f0
//  (pointer:coarse vrai, 375/1024). Les gestes de module stylés HORS des peaux refonte (styles.js,
//  wochenplan.js… : button.wm-luecken-zahl 32, pa2-chip 28, Früh/Spät/Nacht 32, datencenter.blick 38,
//  assistent.beispiel 34, ef-btn 36, btn-mini 31, ‹ › 32×32, ↑ ↓ 28×32, « Tag » 26×44, « Excel » 38×44…)
//  restent sous 44 px : la cure par règle (tabletZiel) ne les voit pas (leur classe ne dit pas « bouton »).
//  La maison a déjà la cure GÉNÉRIQUE pour le téléphone couché (TELEFON_QUER_CSS : gestes de .main,
//  poids d'un identifiant, sans !important) ; TABLET_GESTE_CSS la pose sur TOUT écran tactile
//  (pointer:coarse), hauteur ET largeur à var(--tap). Souris : rien. Mêmes exclusions (messagerie,
//  Dispo-Team, case/radio, lien dans une phrase). Coque (.side) hors de ce lot. CSS pur, déclaré.
// ============================================================
import { describe, it, expect } from "vitest";
import { transform } from "lightningcss";
import { Buffer } from "node:buffer";
import * as Z from "../telefonZiel.js";
import { REFONTE_CSS } from "../index.js";

const G = () => Z.TABLET_GESTE_CSS || "";

describe("403 tactile · famille 2 : tout geste de .main tient 44 × 44 sur écran tactile", () => {
  it("① le bloc existe, sous (pointer:coarse) seul, et il est dans la feuille refonte (posée en dernier)", () => {
    expect(G().startsWith("@media (pointer:coarse){")).toBe(true);
    expect(REFONTE_CSS).toContain(G());
  });
  it("② il vise les gestes de .main avec le poids d'un identifiant, hauteur et largeur au jeton", () => {
    expect(G()).toMatch(/\.shell:not\(#tel-tablet\) \.main :is\(a\[class\*=btn\],button,\[role=button\]/);
    expect(G()).toContain("{min-height:var(--tap);min-width:var(--tap)}");
    expect(G()).toMatch(/a\[class\*=btn\]/);
  });
  it("③ exclusions : case/radio, lien dans une phrase, messagerie et Dispo-Team, coque", () => {
    expect(G()).toContain("input:not([type=checkbox],[type=radio],[type=range],[type=hidden],[type=color])");
    expect(G()).toContain(".linkbtn:not(.warn-gross>.linkbtn)");
    expect(G()).toContain(":not(:where([class*=rf-komm],[class*=dt-tab],.dispoteam) *)");
    expect(G()).not.toContain(".side");
  });
  it("④ sans !important, sans px, lu sans avertissement", () => {
    expect(G()).not.toMatch(/!important/);
    expect(G().replace(/@media[^{]*\{/g, "")).not.toMatch(/\d+px/);
    const r = transform({ filename: "g.css", code: Buffer.from(G()), minify: true, errorRecovery: true });
    expect(r.warnings.map((w) => w.message)).toEqual([]);
  });
  it("⑤ le téléphone couché d'avant est inchangé", () => {
    expect((Z.TELEFON_QUER_CSS.match(/\.shell:not\(#tel-quer\)/g) || []).length).toBe(4);
  });
});
