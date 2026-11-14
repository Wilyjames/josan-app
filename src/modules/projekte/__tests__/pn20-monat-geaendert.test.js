// ============================================================
//  PN-20 (train 42, couloir C3b, 14.11.2026) — « le mois a changé depuis la clôture » : un Nachtrag
//  décidé après la clôture de son mois est nommé sur l'onglet Projekte ; rien ne se rouvre.
//  Derrière read_from["projekte:monat_geaendert_hinweis"] = "an".
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { monatGeaendertSeitAbschluss, monatDe, MONAT_GEAENDERT_SCHALTER } from "../monatGeaendert.js";
import { ABSCHLUSS_LESEN_QK } from "../components/MonatGeaendertHinweis.jsx";
import { PROJEKTE_QK } from "../repository.js";

const zu = (am) => ({ status: "geschlossen", geschlossenAm: am });
const nt = (id, ts, schritte) => ({ id, nr: id, projektId: "P1", ts, verlauf: schritte.map(([von, nach, t]) => ({ von, nach, ts: t })) });

describe("PN-20 · der Monat hat sich seit dem Abschluss geändert", () => {
  it("l'interrupteur porte son nom", () => {
    expect(MONAT_GEAENDERT_SCHALTER).toBe("projekte:monat_geaendert_hinweis");
  });
  it("un Nachtrag d'octobre genehmigt après la clôture d'octobre → octobre nommé", () => {
    const r = monatGeaendertSeitAbschluss({
      abschluesse: { "2026-10": zu("2026-11-03T09:00:00.000Z") },
      nachtraege: [nt("N1", "2026-10-20T08:00:00.000Z", [["erfasst", "pruefung", "2026-10-21T08:00:00Z"], ["eingereicht", "genehmigt", "2026-11-05T10:00:00Z"]])],
    });
    expect(r).toEqual([{ monat: "2026-10", geschlossenAm: "2026-11-03T09:00:00.000Z", nachtraege: [{ id: "N1", nr: "N1", projektId: "P1", schritt: "genehmigt", ts: "2026-11-05T10:00:00Z" }] }]);
    expect(monatDe(r[0].monat)).toBe("10.2026");
  });
  it("décidé AVANT la clôture, mois ouvert, ou pas qui ne compte pas → rien", () => {
    const nachtraege = [nt("N1", "2026-10-20T08:00:00Z", [["eingereicht", "genehmigt", "2026-10-30T10:00:00Z"], ["erfasst", "pruefung", "2026-11-10T10:00:00Z"]])];
    expect(monatGeaendertSeitAbschluss({ abschluesse: { "2026-10": zu("2026-11-03T09:00:00Z") }, nachtraege })).toEqual([]);
    expect(monatGeaendertSeitAbschluss({ abschluesse: { "2026-10": { status: "geprueft", geschlossenAm: "2026-11-03T09:00:00Z" } },
      nachtraege: [nt("N2", "2026-10-20T08:00:00Z", [["eingereicht", "genehmigt", "2026-11-05T10:00:00Z"]])] })).toEqual([]);
  });
  it("le pas lui-même tombe dans un mois clos (clôture en avance) → ce mois aussi", () => {
    const r = monatGeaendertSeitAbschluss({
      abschluesse: { "2026-09": zu("2026-10-01T06:00:00Z"), "2026-10": zu("2026-10-31T12:00:00Z") },
      nachtraege: [nt("N3", "2026-09-15T08:00:00Z", [["genehmigt", "abgerechnet", "2026-10-31T15:00:00Z"]])],
    });
    expect(r.map((e) => e.monat)).toEqual(["2026-09", "2026-10"]);
  });
  it("le doute ne fabrique rien : données abîmées → liste vide, jamais d'exception", () => {
    expect(monatGeaendertSeitAbschluss()).toEqual([]);
    expect(monatGeaendertSeitAbschluss({ abschluesse: null, nachtraege: null })).toEqual([]);
    expect(monatGeaendertSeitAbschluss({ abschluesse: { "2026-10": zu("kaputt"), x: zu("2026-11-01T00:00:00Z") },
      nachtraege: [null, { id: "N" }, nt("N4", "2026-10-02T08:00:00Z", [["eingereicht", "genehmigt", "kaputt"]])] })).toEqual([]);
  });
  it("le bandeau se relit avec la liste (clé sous « projekte ») et n'est monté que sous l'interrupteur", () => {
    expect(ABSCHLUSS_LESEN_QK[0]).toBe(PROJEKTE_QK[0]);
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/schalterAn\(MONAT_GEAENDERT_SCHALTER\) && <MonatGeaendertHinweis nachtraege=\{nachtraege\} \/>/);
    const h = readFileSync(new URL("../components/MonatGeaendertHinweis.jsx", import.meta.url), "utf8");
    expect(h, "lecture seule de la clôture").not.toMatch(/abschlussRepository\.(set|schliessen|oeffnen|wiederOeffnen|speichern)/);
  });
});
