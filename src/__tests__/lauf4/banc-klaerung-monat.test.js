// ============================================================
//  LAUF 4 · banc · le cas de clarification garde le MOIS que le geste nomme
//  (15.11.2026, gel 41, remède 1 de DIAG, OUI M4 qowz : au 42).
//  La cellule « 2026-12-03|lohn|monat-zu|lohnKlaerungRepository.anlegen »
//  écrit `monat: "2026-11"` (novembre clos) ; l'adaptateur jetait ce champ et
//  posait le mois du JOUR JOUÉ (2026-12, ouvert) : la garde du mois clos
//  (lohn/klaerung.js:481) n'était jamais interrogée et le banc rendait « ok »
//  là où l'essai attend le refus. Défaut d'instrument, pas d'app.
// ============================================================
import { describe, it, expect } from "vitest";
import { AUFRUFER } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";

const ctx = { tag: "2026-12-03", akteur: { name: "Lohnbuchhaltung", drole: "lohn", maId: "m05" }, geste: { id: "essai", uhr: "2026-12-03T20:24" } };
const anlegen = AUFRUFER["lohnKlaerungRepository.anlegen"];

describe("banc · lohnKlaerungRepository.anlegen · le mois du geste", () => {
  it("① un mois nommé par le geste passe tel quel à la porte", async () => {
    const r = await anlegen({ maId: "m05", monat: "2026-11", grund: "essai M" }, ctx);
    expect(r.args[0].monat).toBe("2026-11");
  });
  it("② sans mois nommé, le mois vient du jour de la Schicht ou du jour joué (inchangé)", async () => {
    expect((await anlegen({ maId: "m05", grund: "x" }, ctx)).args[0].monat).toBe("2026-12");
    expect((await anlegen({ maId: "m05", grund: "x", schichtDatum: "2026-11-26" }, ctx)).args[0].monat).toBe("2026-11");
  });
});
