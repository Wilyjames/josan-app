// ============================================================
//  08.11.2026 · MA-DESIGN (A, inventaire MA M20, verdict 6s0s) — CIBLE 44 PX PARTOUT, à la souris comme au doigt.
//  ① le jeton --mx-ziel (44 px) ; ② chaque geste trop bas reçoit une zone de clic invisible centrée, au moins --mx-ziel,
//     sans toucher au dessin : Senden (.mx-mini / .mc-mini), « Verlauf ansehen » (.mx-tkv), boutons de Material (.mx-btn,
//     .mx-mtu-f), barre latérale, pilules Team, « Anträge & Belege », « Zum Plan » / « Team öffnen » (.mx-r), semaine (.mx-ib), avatar du bouton Menü (.mx-avb, C 11:06Z) ;
//  ③ là où la zone ne suffit pas, la cible devient vraie (barre latérale, avis de notification) ou la rangée qui rogne
//     garde sa place (pilules : 2 px de marge intérieure repris par la marge).
//  Sonde (elementFromPoint à ±21,5 px du centre, 1374 px) : Team, Tank, Material sans cible trop petite chez la coque.
//  Mutants tués : un geste retiré de la liste (.mx-tkv) ; la zone ramenée à 100 % ; la barre latérale sans min-height.
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";

const LISTE = /\.maapp :is\(([^)]*)\)::after\{content:"";position:absolute;left:50%;top:50%;width:max\(100%,var\(--mx-ziel\)\);height:max\(100%,var\(--mx-ziel\)\);transform:translate\(-50%,-50%\)\}/;

describe("Cible 44 px partout (M20)", () => {
  it("① le jeton --mx-ziel vaut 44 px", () => {
    expect(MA_APP_TOKENS_CSS).toMatch(/--mx-ziel:44px;/);
  });
  it("② la zone invisible couvre les gestes relevés", () => {
    const m = LISTE.exec(MA_APP_CSS);
    expect(m, "règle ::after de la cible").toBeTruthy();
    for (const k of [".mx-mini", ".mc-mini", ".mx-tkv", ".mx-btn", ".mx-mtu-f", ".mx-side nav button", ".mx-tseg button", ".mx-einr", ".mx-r", ".mx-ib", ".mx-avb", ".nbell-ruf-b", ".nbell-ruf-x"])
      expect(m[1].split(","), k).toContain(k);
    expect(MA_APP_CSS).toContain(`.maapp :is(${m[1]}){position:relative}`);
  });
  it("③ cibles vraies là où la zone ne suffit pas ; la rangée de pilules ne bouge pas", () => {
    expect(MA_APP_CSS).toContain(".maapp .mx-side nav button{min-height:var(--mx-ziel)}");
    expect(MA_APP_CSS).toContain(".maapp .nbell-ruf-b,.maapp .nbell-ruf-x{min-height:var(--mx-ziel)}");
    // FIX-TEAM (accord de A 16:42Z, option (b)) : cible EXACTE déplacée — la rangée ne passe plus 2 px sous l'en-tête collant
    // (margin-top -2px → 0) ; margin-bottom 8 → 6 garde la suite en place. Mutant « -2px remis » : ROUGE.
    expect(MA_APP_CSS).toContain(".maapp .mx-tseg{padding-block:2px;margin-top:0;margin-bottom:6px}");
    expect(MA_APP_CSS).not.toContain("margin-top:-2px;margin-bottom:8px}");
  });
});
