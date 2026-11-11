// ============================================================
//  REVUE einsatzsteuerung 11.11 · R7 — LES CHAMPS DE LA CORRECTION DE KM
//  ONT UN NOM. La recherche et le champ km n'avaient qu'un placeholder :
//  il disparaît à la frappe et le lecteur d'écran ne dit rien.
//  Crochets remplacés, arbre rendu. Monde inventé.
// ============================================================
import { describe, it, expect, vi } from "vitest";

let init = [];
vi.mock("react", async (orig) => {
  const vrai = await orig();
  let i = 0;
  return { ...vrai, useState: (a) => { const v = init.length ? init[i++ % init.length] : (typeof a === "function" ? a() : a); return [v, () => {}]; } };
});
const { default: DistanzKorrektur } = await import("../../modules/einsatzsteuerung/components/DistanzKorrektur.jsx");
const { distanzSchluessel } = await import("../../modules/einsatzsteuerung/logic.js");

function finden(el, pred) {
  if (Array.isArray(el)) { for (const k of el) { const r = finden(k, pred); if (r) return r; } return null; }
  if (!el || typeof el !== "object" || !el.props) return null;
  if (pred(el)) return el;
  return finden(el.props.children, pred);
}

describe("R7 · chaque champ de saisie porte un aria-label", () => {
  it("recherche, km et Grund", () => {
    const kr = { art: "ma", von: "Teststraße 1, Berlin", nach: "Baustelle 2, Potsdam" };
    const k = distanzSchluessel(kr);
    init = [true, "", { schluessel: k, km: "30", grund: "" }, false];
    const tree = DistanzKorrektur({ matrix: { [k]: { km: 30, lage: "geschaetzt", quelle: "luftlinie", ...kr } }, darfKorrigieren: true });
    for (const a of ["distanz.suche", "distanz.km", "distanz.grund"]) {
      const f = finden(tree, (e) => e.type === "input" && e.props["data-anker"] === a);
      expect(f, a).toBeTruthy();
      expect(String(f.props["aria-label"] || "").trim(), a).not.toBe("");
    }
  });
});
