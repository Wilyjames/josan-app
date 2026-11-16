// ============================================================
//  08.11.2026 · MA-DESIGN — P1 (C coque 8728, A 16:12Z) : la bannière « Neue Benachrichtigung » dans l'en-tête de la
//  palette avait son texte à 3 px du bord : la remise à zéro « .maapp :where([class*="mx-"] button,…) » pèse (0,1,0),
//  autant que .nbell-ruf-b (styles.js), et vient plus tard → padding 0.
//  Mesure train-ecrans-1 (sonde css1 ruf3) : avant « nbell-ruf-k x3 » ; après « nbell-ruf-b pad 8px 12px, nbell-ruf-k
//  x15 » à 390 et à 1440.
//  ① la palette rend la marge intérieure en jetons, plus forte que la remise à zéro ; ② la remise à zéro est toujours là
//  (le correctif ne la retire pas pour les autres boutons).
//  Mutant tué : la règle `.maapp .mx-top .nbell-ruf-b{padding:…}` retirée (①).
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

describe("bannière de la cloche · marge intérieure dans l'en-tête", () => {
  it("① .nbell-ruf-b reçoit sa marge en jetons, après la remise à zéro", () => {
    const i = MA_APP_CSS.indexOf(".maapp .mx-top .nbell-ruf-b{padding:var(--sp-2) var(--sp-3)}");
    expect(i).toBeGreaterThan(-1);
    expect(i).toBeGreaterThan(MA_APP_CSS.indexOf('.maapp :where([class*="mx-"] button,button[class*="mx-"])'));
  });
  it("② la remise à zéro reste (0,1,0)", () => {
    expect(MA_APP_CSS).toContain('.maapp :where([class*="mx-"] button,button[class*="mx-"]){cursor:pointer;background:none;border:0;padding:0;text-align:inherit}');
  });
});
