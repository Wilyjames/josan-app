// ============================================================
//  P3 P103 (train 42) — LE PANNEAU « AUSWIRKUNGEN », AUSSI SUR UN CONGÉ.
//
//  Depuis AUD-D06-G2-009 (04.11), confirmer une Krankmeldung ouvre une boîte
//  qui NOMME ce que la décision touche : les Schichten, le covoiturage, le
//  véhicule, le matériel, le logement (`krankIstDetails`, nourri par
//  `abwesenheitsImpakt`). Accorder un CONGÉ déplace exactement les mêmes
//  choses, et sa boîte ne disait que le compte de congés : qui accordait ne
//  voyait pas qu'il vidait un chantier.
//
//  Même source, même mot, même ordre : les conséquences d'abord, le compte
//  ensuite. Sans conséquence, le texte reste mot pour mot celui d'avant.
// ============================================================
import { afterEach, beforeEach, describe, it, expect } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { readFileSync } from "node:fs";
import { genehmigungDetails, genehmigungDetailsMitImpakt } from "../urlaubGenehmigung.js";
import { abwesenheitsImpakt } from "../../../lib/impakt.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const a = { typ: "urlaub", art: "urlaub", name: "Anna Arndt", von: "2026-12-01", bis: "2026-12-02" };
const v = { tage: 2, vorher: 10, nachher: 8, jahr: 2026 };

//  T44 (reprise, ordre M3 jfoh du 16.11) — LE PANNEAU EST DERRIÈRE UNE CLÉ,
//  LIVRÉE ÉTEINTE : `abwesenheit:auswirkungen_urlaub`. Les essais ci-dessous
//  décrivent la position ALLUMÉE ; aucune assertion n'a été retirée. Le dernier
//  describe tient l'autre moitié : ÉTEINT, le texte est celui d'avant.
beforeEach(() => schalterLeserSetzen(() => ({ "abwesenheit:auswirkungen_urlaub": "an" })));
afterEach(() => schalterLeserSetzen(null));

describe("P103 · la boîte du congé nomme ses conséquences", () => {
  it("sans conséquence : le texte d'avant, mot pour mot", () => {
    expect(genehmigungDetailsMitImpakt(a, v)).toBe(genehmigungDetails(a, v));
    expect(genehmigungDetailsMitImpakt(a, v, { auswirkungen: [] })).toBe(genehmigungDetails(a, v));
    expect(genehmigungDetailsMitImpakt(a, v, { auswirkungen: ["", "  "] })).toBe(genehmigungDetails(a, v));
  });
  it("avec conséquences : elles passent EN TÊTE, le compte reste dessous", () => {
    const t = genehmigungDetailsMitImpakt(a, v, { auswirkungen: ["2 Schicht(en)", "1 Fahrgemeinschaft"] });
    expect(t.startsWith("⚠ Auswirkungen: 2 Schicht(en) · 1 Fahrgemeinschaft")).toBe(true);
    expect(t.endsWith(genehmigungDetails(a, v))).toBe(true);
  });
  it("le même mot que la maladie : « ⚠ Auswirkungen: » et le même séparateur", () => {
    const t = genehmigungDetailsMitImpakt(a, v, { auswirkungen: ["x", "y"] });
    expect(t).toContain("⚠ Auswirkungen: x · y");
  });
  it("la source est celle de la maladie : abwesenheitsImpakt nomme les Schichten", () => {
    const imp = abwesenheitsImpakt({ abwesenheit: { name: "Anna Arndt", von: "2026-12-01", bis: "2026-12-02" },
      einsaetze: [{ name: "Anna Arndt", baustelle: "Baustelle Nord", datum: "2026-12-01", status: "geplant" }] });
    expect((imp.betroffen || []).some((b) => b.bereich === "einsatzplanung")).toBe(true);
    expect(genehmigungDetailsMitImpakt(a, v, { auswirkungen: imp.betroffen.map((b) => b.text) }))
      .toContain("1 Schicht(en)");
  });
  it("l'écran du bureau passe par la nouvelle porte, avec l'impact du congé", () => {
    expect(APP).toMatch(/genehmigungDetailsMitImpakt\(a,v,\{auswirkungen:/);
    expect(APP).not.toMatch(/details:tt\(genehmigungDetails\(a,v\)\)/);
  });
});

describe("P103 · T44 — ÉTEINT (défaut) : la boîte dit exactement ce qu'elle disait", () => {
  const aus = () => schalterLeserSetzen(() => ({}));

  it("clé absente : avec des conséquences, le texte reste celui d'avant, mot pour mot", () => {
    aus();
    expect(genehmigungDetailsMitImpakt(a, v, { auswirkungen: ["2 Schicht(en)", "1 Fahrgemeinschaft"] }))
      .toBe(genehmigungDetails(a, v));
    expect(genehmigungDetailsMitImpakt(a, v, { auswirkungen: ["x"] })).not.toContain("Auswirkungen");
  });

  it("clé à une autre valeur que « an » : toujours ÉTEINT", () => {
    schalterLeserSetzen(() => ({ "abwesenheit:auswirkungen_urlaub": "aus" }));
    expect(genehmigungDetailsMitImpakt(a, v, { auswirkungen: ["x"] })).toBe(genehmigungDetails(a, v));
    schalterLeserSetzen(() => ({ "abwesenheit:auswirkungen_urlaub": true }));
    expect(genehmigungDetailsMitImpakt(a, v, { auswirkungen: ["x"] })).toBe(genehmigungDetails(a, v));
  });

  it("le lecteur de la carte jette : on reste ÉTEINT, la boîte ne tombe pas", () => {
    schalterLeserSetzen(() => { throw new Error("carte injoignable"); });
    expect(() => genehmigungDetailsMitImpakt(a, v, { auswirkungen: ["x"] })).not.toThrow();
    expect(genehmigungDetailsMitImpakt(a, v, { auswirkungen: ["x"] })).toBe(genehmigungDetails(a, v));
  });

  it("l'écran appelle la porte dans les deux positions : le tri se fait DANS la fonction", () => {
    //  App.jsx passe toujours les conséquences ; c'est genehmigungDetailsMitImpakt
    //  qui décide d'en faire quelque chose. Un seul endroit à allumer.
    expect(APP).toMatch(/genehmigungDetailsMitImpakt\(a,v,\{auswirkungen:/);
  });
});
