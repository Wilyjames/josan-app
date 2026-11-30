// ============================================================
//  L1 · 30.11.2026 (C25-VERF) — « {name} fragen » ne demande au Mitarbeiter qu'une réponse qu'il peut donner.
//  Il répond dans Profil → « MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN » (App.jsx, 21 jours à partir d'aujourd'hui).
//  Sous read_from["assistent:verfuegbarkeit_fenster_1130"] = "an" : un jour hors de ces 21 jours → refus nommé,
//  aucune cloche. Rouge sur eab71a3d38 (la cloche part pour un jour qu'il ne peut pas saisir). AUS : comme hier.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { frageStellen, VERFUEGBARKEIT_FENSTER_SCHALTER } from "../../lib/assistent/faktenraum.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { welt, EINSATZLEITUNG, FRAGE_1 } from "../../lib/assistent/__tests__/s8-welt.js";

const SCHALTER = "assistent:verfuegbarkeit_fenster_1130";
const fragen = (w) => frageStellen(FRAGE_1.de, EINSATZLEITUNG, w).antwort.gesten.find((g) => g.id === "fragen");
afterEach(() => _readFromFuerBank(null));

describe("C25 · la question de disponibilité reste dans la fenêtre que l'écran du Mitarbeiter offre", () => {
  it("AN, jour à 9 semaines (au-delà de 21 jours) → refus « ausserhalb_fenster », aucune cloche", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const g = fragen({ ...welt(), jetzt: new Date("2026-08-01T10:00:00Z") });   // la question vise le 02.10.2026
    expect(VERFUEGBARKEIT_FENSTER_SCHALTER).toBe(SCHALTER);
    expect(g.meldung).toBeNull();
    expect(g.refus).toMatchObject({ code: "ausserhalb_fenster" });
  });
  it("AN, jour passé → refus", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const g = fragen({ ...welt(), jetzt: new Date("2026-10-05T10:00:00Z") });
    expect(g.meldung).toBeNull();
    expect(g.refus).toMatchObject({ code: "ausserhalb_fenster" });
  });
  it("AN, jour dans les 21 jours → la cloche part comme hier", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const g = fragen({ ...welt(), jetzt: new Date("2026-09-25T10:00:00Z") });
    expect(g.refus).toBeNull();
    expect(g.meldung).toMatchObject({ typ: "verfuegbarkeit_anfrage", an: "ma:ma-malik" });
  });
  it("AUS : la cloche part comme hier, même hors fenêtre", () => {
    _readFromFuerBank({});
    const g = fragen({ ...welt(), jetzt: new Date("2026-08-01T10:00:00Z") });
    expect(g.meldung).toMatchObject({ typ: "verfuegbarkeit_anfrage" });
  });
});
