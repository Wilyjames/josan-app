// AUDIT 1111 · aup-pj-03 — Le PDF client du projet (export.js projektDokument) :
// les lignes viennent de `ist.perioden` (le plan), la « Summe » de `ist`
// corrigé à la main (mitIstKorrektur). Le tableau ne s'additionne pas, et le
// PDF ne le dit pas (l'écran, lui, avertit).
import { describe, it, expect } from "vitest";
import { projektDokument } from "../../modules/projekte/export.js";

describe("aup-pj-03 · la Summe du PDF est la somme de ses lignes (ou le PDF le dit)", () => {
  it("plan 40 h en KW45, Ist corrigé à 60 h", () => {
    const ist = { schichten: 5, gesamtStunden: 60, verbraucht: 3000, korrigiert: true,
      perioden: { kw: [{ label: "KW 45/2026", schichten: 5, stunden: 40, verbraucht: 2000 }] } };
    const dok = projektDokument({ projekt: { titel: "Projekt Test", pnr: "P-1" }, ist,
      budget: { gesamt: 10000, verbraucht: 3000, rest: 7000 } });
    const json = JSON.stringify(dok);
    const t = dok.bloecke.find((b) => b.typ === "tabelle");
    const summeStunden = t.summe[2];
    const zeilenStunden = t.zeilen.map((z) => z[2]);
    const stimmt = zeilenStunden.length === 1 && zeilenStunden[0] === summeStunden;
    const sagtEs = /korrig|zeigen den Plan|laut Plan/i.test(json);
    expect(stimmt || sagtEs, `lignes ${zeilenStunden} ≠ Summe ${summeStunden}, sans un mot`).toBe(true);
  });
});
