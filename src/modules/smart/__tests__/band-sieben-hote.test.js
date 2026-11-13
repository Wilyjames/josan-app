// Banc des PATCHS CH1 — à poser en src/modules/smart/__tests__/band-sieben-hote.test.js avec
// docs/smart-ch1/PATCH-CH1-lib-beifahrer.diff (A.chef-lib) et docs/smart-ch1/PATCH-CH1-App.jsx.diff (A.chef-uniques).
// ROUGE avant les patchs, VERT après. Monde inventé, aucun réseau.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beifahrerFuer } from "../../../lib/smart/beifahrer.js";
const app = readFileSync(resolve(__dirname, "../../../legacy/App.jsx"), "utf8");
const W = { problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [], kraftstoffOffen: 0, belegeFehlen: 0,
  maNichtPlanbar: 0, todosUeberfaellig: 0, einweisungFehlt: [], kontrolleOffen: [], abwesenheitOffen: 0, materialNichtBereit: [],
  unterkunftFehlt: [], fahrtNachPlanaenderung: [], lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
  materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [], berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
  jetzt: "2026-11-12T08:00:00.000Z" };
describe("CH1 · lib : beifahrerFuer laisse l'hôte mêler les autres dimensions", () => {
  it("avec « mischen », la bande passe par lui ; sans, la bande d'hier", () => {
    const ohne = beifahrerFuer("master", "cockpit", W, { jetzt: W.jetzt, aufschuebe: [] });
    const mit = beifahrerFuer("master", "cockpit", W, { jetzt: W.jetzt, aufschuebe: [], mischen: (b) => ({ ...b, markiert: true }) });
    expect(ohne.markiert).toBeUndefined();
    expect(mit.markiert).toBe(true);
  });
});
describe("CH1 · coque : l'option « mischen » seulement sous EIN", () => {
  it("la bande reçoit mischen = bandSiebenMischen sous bandSiebenEin", () => {
    expect(app).toMatch(/mischen:bandSiebenEin\?\(b\)=>bandSiebenMischen\(b,bandSiebenSaetze\(drole,view,menueWelt,/);
    expect(app).toMatch(/const bandSiebenEin=bandSiebenAn\(\);/);
  });
  it("les chaînes et les variantes ne se lisent hors Lage que sous EIN", () => {
    expect(app).toMatch(/queryKey:\["ketten","lage"\],enabled:aufLage\|\|bandSiebenEin,/);
    expect(app).toMatch(/queryKey:\["projekte","lage"\],enabled:aufLage\|\|bandSiebenEin,/);
  });
});
