// ============================================================
//  04.12.2026 · M10-B3 — LE PDF DU PROJET DISAIT « VERBRAUCHT 0,00 € » LÀ OÙ L'ÉCRAN DIT « NICHT MESSBAR ».
//  export.js (projektDokument) écrivait budget.verbraucht / budget.rest sans regarder budget.ohnePreis : un projet où
//  AUCUNE heure faite n'a de prix sortait « Verbraucht 0,00 € · Rest = tout le budget » dans un document qui part au
//  Kunde ou à la GF. L'écran (AUD-D14-002) dit « Kein Preis hinterlegt — Budgetverbrauch nicht messbar ».
//  ROUGE sur ecb654f141, VERT après. Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { projektDokument } from "../export.js";
import { budgetStand } from "../logic.js";

const projekt = { id: "p-b3", titel: "B3-Erfundenes Projekt", kunde: "B3-Kunde", pnr: "B3-77", anrs: [], budget: { gesamt: 5000 } };
const kpis = (doc) => { const s = JSON.stringify(doc); return s; };
describe("B3 · PDF du projet : sans prix, le verbrauch n'est pas « 0,00 € »", () => {
  it("40 h faites, aucune chiffrée : ni « 0,00 € » consommé ni le budget entier en Rest", () => {
    const ist = { gesamtStunden: 40, ohnePreisStunden: 40, verbraucht: 0, schichten: 5, perioden: { kw: [] } };
    const budget = budgetStand(projekt, ist, []);
    expect(budget.ohnePreis, "témoin : l'état « ohne Preis » est bien celui de l'écran").toBe(true);
    const doc = projektDokument({ projekt, ist, budget });
    const wert = (l) => (doc.bloecke[0].kpis.find((k) => k.label === l) || {}).wert;
    expect([wert("Verbraucht"), wert("Rest")], "avant : « 0,00 € » et « 5.000,00 € »").toEqual(["—", "—"]);
    expect(kpis(doc)).toMatch(/Kein Preis hinterlegt — Budgetverbrauch nicht messbar/);
  });
  it("avec des prix : les KPI d'aujourd'hui, inchangés", () => {
    const ist = { gesamtStunden: 40, ohnePreisStunden: 0, verbraucht: 1200, schichten: 5, perioden: { kw: [] } };
    const kpi = JSON.stringify(projektDokument({ projekt, ist, budget: budgetStand(projekt, ist, []) }).bloecke[0]);
    expect(kpi).toMatch(/1\.200,00/); expect(kpi).toMatch(/3\.800,00/);
  });
});
