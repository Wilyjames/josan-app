// ============================================================
//  08.11.2026 · MA-DESIGN (A 12:28Z, css 9nzm) — la coque de 320 à 600 px.
//  ① T1 : les pilules de Team (.seg2.wide) passent à la ligne (grille auto-fit) au lieu de rétrécir sous leur mot —
//     mesuré au navigateur : à 320, « Für dich » et « Gesendet » avaient 22 px chacun ; après, 2 × 2 de 141 px, aucun
//     débordement à 320 / 375 / 430 / 600 ;
//  ② aucune coupe nette : toute ligne tronquée de la coque finit par « … » (12 règles text-overflow:clip de la palette).
//  Mutants tués : la règle T1 retirée du générateur (①) ; la conversion clip → ellipsis retirée (②).
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

describe("coque · étroit (320–600)", () => {
  it("① les pilules de Team passent à la ligne, un mot trop long finit par « … »", () => {
    expect(MA_APP_CSS).toContain(".maapp .macontent.macontent .seg2.wide{grid-auto-flow:row;grid-template-columns:repeat(auto-fit,minmax(min(100%,7.5em),1fr))");
    expect(MA_APP_CSS).toContain(".maapp .macontent.macontent .seg2.wide>button{min-width:0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}");
  });
  it("② aucune coupe nette dans la coque", () => {
    expect(MA_APP_CSS).not.toMatch(/text-overflow:\s*clip/);
    expect(MA_APP_CSS).toMatch(/\.maapp \.mx-task \.mx-tx small\{[^}]*text-overflow:ellipsis/);
    expect(MA_APP_CSS).toMatch(/\.maapp \.mx-sc-tp\{[^}]*text-overflow:ellipsis/);
  });
});
