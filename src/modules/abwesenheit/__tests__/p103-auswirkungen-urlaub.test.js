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
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { genehmigungDetails, genehmigungDetailsMitImpakt } from "../urlaubGenehmigung.js";
import { abwesenheitsImpakt } from "../../../lib/impakt.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const a = { typ: "urlaub", art: "urlaub", name: "Anna Arndt", von: "2026-12-01", bis: "2026-12-02" };
const v = { tage: 2, vorher: 10, nachher: 8, jahr: 2026 };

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
  // ASSEMBLAGE (M3.ma-a, 14.11) : la ligne d'App.jsx de P103 est déposée dans
  // travail/M4/lignes/T42/P103.txt et c'est M4 qui la pose. Cette clause s'allume toute seule
  // dès la pose et devient le contrôle d'assemblage de M4 ; la fonction elle-même
  // (genehmigungDetailsMitImpakt) est jugée en entier par les clauses au-dessus, sans App.jsx.
  const POSE_APP = APP.includes("genehmigungDetailsMitImpakt(");
  (POSE_APP ? it : it.skip)("l'écran du bureau passe par la nouvelle porte, avec l'impact du congé (s'allume quand M4 a posé la ligne)", () => {
    expect(APP).toMatch(/genehmigungDetailsMitImpakt\(a,v,\{auswirkungen:/);
    expect(APP).not.toMatch(/details:tt\(genehmigungDetails\(a,v\)\)/);
  });
});
