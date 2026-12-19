// C2-RELECTURE-POSE-M-FINAL (F51, 19.12.2026) — commit 76a0f941e5 (P audit-gesten, fusion d8af6a4cf4).
// La règle `,.v2e-knopf[aria-disabled="true"]` (33 caractères) avait été ajoutée à V2E_CSS (src/modules/v2/ansicht/stil.js:34)
// SANS clé : toute page V2 changeait à l'octet (warum-dossier-aus-1218 rouge, 15915 → 15948).
// C2-PATCH-BLOQUANT-M (I43) : V2E_CSS revient à l'octet de cea0b203ea ; la règle vit dans V2Z_CSS (zwilling/stil.js),
// rendue seulement par les écrans Zwilling (clés D-2, AUS → rien), là où le <span aria-disabled> est rendu. Même apparence.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { V2E_CSS } from "../../modules/v2/ansicht/stil.js";
import { V2Z_CSS } from "../../modules/v2/ansicht/zwilling/stil.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { V2_ECRAN_STEUERUNG, V2_ZWILLING_SUITE } from "../../modules/v2/ansicht/zwilling/schalter.js";
import { V2Steuerung } from "../../modules/v2/ansicht/zwilling/V2Zwilling.jsx";

const REGEL = '.v2e-knopf[aria-disabled="true"]{opacity:.55;cursor:not-allowed}';
afterEach(() => schalterLeserSetzen(null));

describe("F51 · V2E_CSS ne change pas sans clé (clé AUS = octet)", () => {
  it("aucune règle aria-disabled ajoutée hors clé dans V2E_CSS", () => {
    expect(V2E_CSS).not.toContain('.v2e-knopf[aria-disabled="true"]');
    expect(V2E_CSS).toContain(".v2e-knopf:disabled{opacity:.55;cursor:not-allowed}");
  });
  it("la règle vit dans V2Z_CSS, une seule fois, avec la même déclaration qu'avant", () => {
    expect(V2Z_CSS.split(REGEL).length - 1).toBe(1);
  });
  it.each([["suite AUS", {}], ["suite AN", { [V2_ZWILLING_SUITE]: "an" }]])("Steuerung AN, %s : le <span aria-disabled> et sa règle sont rendus ensemble", (_n, k) => {
    schalterLeserSetzen(() => ({ [V2_ECRAN_STEUERUNG]: "an", ...k }));
    const html = r(h(V2Steuerung, { tabs: [["ziele", "Ziele"]], zuTab: () => {} }));
    expect(html).toMatch(/<span class="v2e-knopf" data-klein="" data-ziel-anker="v2.ergebnis" aria-disabled="true">/);
    expect(html).toContain(REGEL);
  });
  it("Steuerung AUS : rien rendu", () => {
    schalterLeserSetzen(() => ({}));
    expect(r(h(V2Steuerung, { tabs: [["ziele", "Ziele"]], zuTab: () => {} }))).toBe("");
  });
});
