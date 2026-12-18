// PLANSPIEL-3 · 18.12.2026 — banc de l'intérieur Anträge (lesen/innen/antraege.js).
import { describe, it, expect } from "vitest";
import { lesenInnenAntraege, antragArtText, INNEN_SCHLUESSEL, INNEN_ANTRAEGE_SCHALTER, ABLAUF_IDS } from "../antraege.js";
import { NICHT_GELESEN } from "../_innen.js";
import { VERTRAG, quellePur, daten } from "./_domaenen-hilfe.js";

const Q = {
  antraege: [
    { id: "a1", mitarbeiterId: "m1", name: "Anna Muster", typ: "tausch", status: "kollege", zielMitarbeiterId: "m2", createdAt: "2026-12-15T08:00:00Z", grund: "Familienfeier" },
    { id: "a2", mitarbeiterId: "m2", name: "Bert Beispiel", typ: "vorschuss", status: "beantragt", betrag: 250, createdAt: "2026-12-16T08:00:00Z", grund: "Auto kaputt" },
    { id: "a3", mitarbeiterId: "m2", name: "Bert Beispiel", typ: "tausch", status: "genehmigt", createdAt: "2026-12-01T08:00:00Z", updatedAt: "2026-12-14T09:00:00Z" },
    { id: "a4", mitarbeiterId: "m1", typ: "tausch", status: "abgelehnt", createdAt: "2026-11-02T08:00:00Z", updatedAt: "2026-11-03T08:00:00Z" },
    { id: "a5", mitarbeiterId: "m1", typ: "urlaub", status: "beantragt", createdAt: "2026-12-16T08:00:00Z", grund: "Hochzeit" },
  ],
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }],
  signale: [{ code: "tausch_offen", antragId: "a1" }, { code: "tausch_offen", antragId: "a2" }],
};
const O = { heute: "2026-12-18", rechte: ["antr"] };

describe("Anträge", () => {
  it("contrat, clé ; KW 51 : a1, a3, a5 (Abwesenheit) ; jamais a2 (Vorschuss)", () => {
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_antraege_1218");
    expect(INNEN_ANTRAEGE_SCHALTER).toBe(INNEN_SCHLUESSEL);
    const r = lesenInnenAntraege(Q, { ...O, profil: "verwaltung" });
    for (const k of VERTRAG) expect(r).toHaveProperty(k);
    expect(r.objekte.map((o) => [o.id, o.titel, o.zustandText])).toEqual([
      ["antrag:a1", "Schichttausch", "wartet auf den Kollegen"], ["antrag:a3", "Schichttausch", "genehmigt"], ["antrag:a5", "Abwesenheit", "beantragt"]]);
    expect(r.links).toContainEqual({ von: "antrag:a1", nach: "mitarbeiter:m2", art: "tausch_mit" });
    const ab = Object.fromEntries(r.ablaeufe.map((a) => [a.ablaufId, a.laufend]));
    expect(ab).toMatchObject({ d4_antraege_tausch_kollege_zusage: 1, d4_antraege_tausch_entscheiden: 1, d4_antraege_checkin: NICHT_GELESEN });
    expect(r.signale[0].objekte).toEqual(["antrag:a1"]);
  });
  it("paie : jamais (objet, lien, signal, Ablauf, geste) ; absence : jamais le motif", () => {
    for (const p of ["chefin", "verwaltung", "einsatzleiter"]) {
      const r = lesenInnenAntraege(Q, { ...O, profil: p });
      expect(daten(r), p).not.toMatch(/a2|vorschuss|250|betrag|Auto kaputt|Familienfeier|Hochzeit|urlaub|grund|lohn/i);
      const kat = JSON.stringify({ ablaeufe: r.ablaeufe.map((a) => a.schritte), gesten: r.gesten });
      expect(kat, p).not.toMatch(/vorschuss|lohn|abzug/i);
    }
    expect(ABLAUF_IDS.some((id) => /vorschuss|urlaub|abwesenheit/.test(id))).toBe(false);
    expect(antragArtText("vorschuss")).toBeNull();
    expect(antragArtText("Krankmeldung")).toBe("Abwesenheit");
    expect(antragArtText("tausch")).toBe("Schichttausch");
  });
  it("KW 45 : a4 (traité cette semaine-là)", () => {
    const r = lesenInnenAntraege(Q, { ...O, heute: "2026-11-04", profil: "verwaltung" });
    expect(r.objekte.map((o) => o.id)).toEqual(["antrag:a4"]);
  });
  it("noms : bureau oui ; MA « Du » ; sans écran : verweigert", () => {
    expect(lesenInnenAntraege(Q, { ...O, profil: "einsatzleiter" }).namen).toEqual({ "mitarbeiter:m1": "Anna Muster", "mitarbeiter:m2": "Bert Beispiel" });
    const m = lesenInnenAntraege(Q, { ...O, profil: "mitarbeiter", selbst: "m1" });
    expect(m.namen).toEqual({ "mitarbeiter:m1": "Du" });
    expect(JSON.stringify(m)).not.toMatch(/Anna|Bert/);
    expect(lesenInnenAntraege(Q, { ...O, profil: "qm", rechte: ["lage"] })).toEqual({ domaene: "antraege", verweigert: true });
    expect(lesenInnenAntraege(Q, { ...O, profil: "qm", rechte: null })).toEqual({ domaene: "antraege", verweigert: true });
  });
  it("sources absentes : « nicht gelesen »", () => {
    const r = lesenInnenAntraege({}, { ...O, profil: "verwaltung" });
    expect(r.objekte).toEqual([]);
    expect(r.nichtGelesen.map((x) => x.id)).toEqual(["antraege", "mitarbeiter", "signale"]);
  });
  it("source pure", () => quellePur("antraege.js"));
});
