// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : Kraftstoff › recherche du Leitstand (« Mannheim ») — la ligne d'une Anfrage AVEC Schicht
// porte le jour du DÉPÔT (« Sverre Morgental · Mannheim Rbf · 09.11.2026 ») alors que sa carte, la Navigation
// et la Zuordnung disent la Schicht du mardi 10.11 — à verdir par la correction dans
// src/modules/kraftstoff/sucheQuellen.js:30 (`tagDe(anfrageZeitpunkt(a))`, import l.11).
// Règle de la maison : R3.4 · K2, logic.js:1254 « le jour d'une demande est celui de sa Schicht ».
// PARCOURS 033 (Disposition · Kraftstoff). Distinct de la faute F4 du parcours 013 (jour UTC d'une
// Besonderheit) : ici la date est d'un autre JOUR quel que soit le fuseau. Monde INVENTÉ.
import { describe, it, expect } from "vitest";
import { kraftstoffSuchQuellen } from "../../modules/kraftstoff/sucheQuellen.js";

const mitSchicht = { id: "p033-s1", name: "P033 Fahrer", status: "abgeschlossen", schichtId: "09.11-15.11.26_1_1_0",
  schichtInfo: { baustelle: "P033 Rbf", tagLabel: "Dienstag" }, createdAt: "2026-11-09T14:38:00.000Z", betragFreigegeben: 20 };
const besonders = { id: "p033-s2", name: "P033 Fahrer", status: "eingereicht", besonderheit: true, besonderheitGrund: "Werkstatt",
  createdAt: "2026-11-09T10:00:00.000Z", betragVorschlag: 9.5 };
const zeile = (a) => { const q = kraftstoffSuchQuellen({ anfragen: [a], fahrzeuge: [] })[0]; return q.zeile(q.lesen()[0]).bezug; };

describe("PARCOURS 033 · Suche — le jour d'une Anfrage est celui de sa Schicht", () => {
  it("ROUGE : Anfrage pour la Schicht du mardi 10.11, déposée lundi → « 10.11.2026 »", () => {
    expect(zeile(mitSchicht)).toContain("10.11.2026");
    expect(zeile(mitSchicht)).not.toContain("09.11.2026");
  });
  it("témoin : une Besonderheit (sans Schicht) garde le jour du dépôt", () => {
    expect(zeile(besonders)).toContain("09.11.2026");
  });
});
