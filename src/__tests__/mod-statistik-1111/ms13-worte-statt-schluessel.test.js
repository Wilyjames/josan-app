// mod-statistik 13 (11.11.2026) — L'ÉCRAN PARLE ALLEMAND, PAS LES CLÉS DU MAGASIN.
// « IN_ARBEIT », « lnb », « hotel_statt_fahrten », « erloes », « kostenposition » se lisaient tels quels à l'écran
// Wirtschaft et au Cockpit. Chaque clé que le moteur SAIT produire a désormais son mot ; une clé inconnue reste
// lisible (jamais vide). Les listes viennent des constantes réelles du module.
import { describe, it, expect } from "vitest";
import { BEFUND_STATUS_WORT, SZENARIO_WORT, BEREICH_WORT, BELEG_ART_WORT, wortAus } from "../../modules/statistik/kostenKategorien.js";
import { SZENARIO_ARTEN, szenarioRechnen } from "../../modules/statistik/wirtschaft.js";
import { BEFUND_STATUS } from "../../modules/statistik/befunde.js";
import { DROLE_LABEL } from "../../lib/roles.js";

const keinSchluessel = (wort) => expect(wort).toMatch(/^[A-ZÄÖÜ]/) || expect(wort).not.toMatch(/_/);

describe("mod-statistik 13 · un mot pour chaque clé", () => {
  it("les statuts d'un Befund", () => {
    for (const s of BEFUND_STATUS) { const w = wortAus(BEFUND_STATUS_WORT, s); expect(w, s).not.toBe(s); expect(w).not.toMatch(/_/); keinSchluessel(w); }
    expect(wortAus(BEFUND_STATUS_WORT, "in_arbeit")).toBe("In Arbeit");
  });
  it("les scénarios — y compris celui qu'un refus nomme", () => {
    for (const a of SZENARIO_ARTEN) expect(wortAus(SZENARIO_WORT, a), a).not.toMatch(/_/);
    const r = szenarioRechnen({ erloes: 100, kosten: 50, szenarien: [{ art: "hotel_statt_fahrten", naechte: "" }] });
    expect(r.abgelehnt[0].art).toBe("hotel_statt_fahrten");
    expect(wortAus(SZENARIO_WORT, r.abgelehnt[0].art)).toBe("Hotel statt Fahrten");
  });
  it("les Bereiche du Cockpit et les porteurs d'un Befund", () => {
    for (const b of ["lohn", "kraftstoff", "fuhrpark", "unterkunft", "material", "erloes", "sonstiges"]) keinSchluessel(wortAus(BEREICH_WORT, b));
    expect(wortAus(BEREICH_WORT, "erloes")).toBe("Erlös");
    for (const r of ["verwaltung", "lohn", "kraftstoff", "material", "fuhrpark", "einsatzleiter", "teamleiter", "lnb", "statistiker"]) keinSchluessel(wortAus(DROLE_LABEL, r));
    expect(wortAus(DROLE_LABEL, "lnb")).toBe("LN-Management");
  });
  it("les natures de Beleg ; une clé inconnue reste lisible, une absente rend vide", () => {
    expect(wortAus(BELEG_ART_WORT, "kostenposition")).toBe("Kostenposition");
    expect(wortAus(BELEG_ART_WORT, "rentabilitaet")).toBe("Rentabilität");
    expect(wortAus(BELEG_ART_WORT, "neue_art")).toBe("neue_art");
    expect(wortAus(BELEG_ART_WORT, "constructor")).toBe("constructor");
    expect(wortAus(BELEG_ART_WORT, null)).toBe("");
  });
});
