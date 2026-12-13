// ============================================================
//  Z1-HF4 (13.12.2026) — contre-audit l. 203 (raccordement 6) : le Planungsassistent lit les leçons d'Erfahrung.
//  Clé NEUVE zwilling:planung_lehren_1213 (+ zwilling:raccord_36_1213). Monde INVENTÉ.
//   ① AUS (l'une ou l'autre clé) : rien rendu
//   ② AN : une carte par chantier distinct des propositions (au plus 3), fonctions de la semaine ; la leçon de la fonction
//      s'affiche ; une ligne sans proposition ne compte pas
//   ③ montage : PlanungsPanel.jsx, sur la ligne existante, sous r36W (nombre de lignes inchangé)
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
import { R36_SCHALTER } from "../r36/schalter.js";
import PlanungLehren, { PLANUNG_LEHREN_SCHALTER, planungLehrenAn, planungOrte } from "../r36/PlanungLehren.jsx";

beforeEach(() => KARTE.an.clear());
const LEHREN = [{ id: "l2", bereich: "material", text: "Für 100 SI immer zwei Leuchten mitnehmen.", geltung: { funktion: "100 SI" }, stand: "offen", am: "2026-11-02", quelle: { verlaufIds: ["v2"] } }];
const ZEILEN = [
  { baustelle: "Baustelle Nord", funktion: "100 SI", vorschlag: "X" },
  { baustelle: "Baustelle Nord", funktion: "SAKRA", vorschlag: "Y" },
  { baustelle: "Baustelle Süd", funktion: "SAKRA", vorschlag: null },
  { baustelle: "B3", funktion: "a", vorschlag: "Z" }, { baustelle: "B4", funktion: "a", vorschlag: "Z" }, { baustelle: "B5", funktion: "a", vorschlag: "Z" },
];

describe("l. 203 · Aus der Erfahrung im Planungsassistenten", () => {
  it("① AUS : rien", () => {
    expect(r(h(PlanungLehren, { zeilen: ZEILEN, lehren: LEHREN }))).toBe("");
    KARTE.an.add(PLANUNG_LEHREN_SCHALTER);
    expect(planungLehrenAn()).toBe(false);   // raccord_36 éteinte
    expect(r(h(PlanungLehren, { zeilen: ZEILEN, lehren: LEHREN }))).toBe("");
  });
  it("② AN : une carte par chantier (≤ 3), la leçon de la fonction", () => {
    KARTE.an.add(PLANUNG_LEHREN_SCHALTER); KARTE.an.add(R36_SCHALTER);
    expect(planungOrte(ZEILEN)).toEqual([
      { baustelle: "Baustelle Nord", funktion: ["100 SI", "SAKRA"] }, { baustelle: "B3", funktion: ["a"] }, { baustelle: "B4", funktion: ["a"] }]);
    const html = r(h(PlanungLehren, { zeilen: ZEILEN, lehren: LEHREN }));
    expect((html.match(/data-anker="zwilling.lehren"/g) || []).length).toBe(3);
    expect(html).toContain('data-ort="planung"');
    expect(html).toContain("zwei Leuchten");
    expect(html).not.toContain("Baustelle Süd");
    expect(html).not.toMatch(/<select|type="date"/);
    expect(r(h(PlanungLehren, { zeilen: [], lehren: LEHREN }))).toBe("");
  });
  it("③ montage dans PlanungsPanel, sous r36W", () => {
    const src = fs.readFileSync("src/modules/einsatzsteuerung/components/PlanungsPanel.jsx", "utf8");
    expect(src).toContain("{r36W ? <PlanungLehren zeilen={r.zeilen} week={week} /> : null}");
    expect(src).toMatch(/import PlanungLehren from "\.\.\/\.\.\/zwillingRegler\/r36\/PlanungLehren\.jsx";/);
  });
});
