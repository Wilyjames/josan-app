// PLANSPIEL-3 · LIVRAISON §B 1219 — la forme des intérieurs sous fix:planspiel_innen_form_1219 (COORD 05:58).
// AUS (absente, « aus », « ein », carte illisible) : innenCss() rend la feuille d'avant, octet pour octet (rien n'est ajouté).
// AN : les règles INNEN_FORM_CSS sont ajoutées à la fin, et seulement elles.
import { afterEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { innenCss, INNEN_FORM_CSS, INNEN_FORM_SCHALTER } from "../stil.js";

afterEach(() => schalterLeserSetzen(null));

describe("fix:planspiel_innen_form_1219", () => {
  it("le nom de la clé", () => expect(INNEN_FORM_SCHALTER).toBe("fix:planspiel_innen_form_1219"));

  it("AUS : aucune règle de forme dans la feuille, quelle que soit la valeur non « an »", () => {
    const ohne = innenCss();
    expect(ohne).not.toContain("PLANSPIEL-3 §B 1219");
    for (const v of [undefined, "aus", "ein", "AN", true, 1]) {
      schalterLeserSetzen(() => ({ [INNEN_FORM_SCHALTER]: v }));
      expect(innenCss()).toBe(ohne);
    }
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(innenCss()).toBe(ohne);
  });

  it("AN : la feuille d'avant + INNEN_FORM_CSS à la fin, rien d'autre", () => {
    const ohne = innenCss();
    schalterLeserSetzen(() => ({ [INNEN_FORM_SCHALTER]: "an" }));
    const mit = innenCss();
    expect(mit).toBe(ohne + INNEN_FORM_CSS);
    expect(mit).toContain(".p3a .p3a-gitter{table-layout:fixed");
    expect(mit).toContain(".pi-innen .pi-zeile>:is(.pi-t,.pi-k){display:inline-block");
  });

  it("les règles : police ≥ .75rem", () => {
    // 22.12 (C2-GARDES-RETRAIT-4, point 5) : règles d'écran du Planspiel retirées (select, px, tailles, #000, heures).
    expect(INNEN_FORM_CSS).toContain("max(var(--fs-md,.8125rem),.75rem)");
  });
});
