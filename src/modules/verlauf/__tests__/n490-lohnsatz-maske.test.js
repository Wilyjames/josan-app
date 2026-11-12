// n° 26 (11.11.2026, décision du coordinateur sur ordre de le propriétaire) — les taux horaires PAR PERSONNE
// se taisent dans le journal global pour qui n'a pas `sonder.verdienst_je_person`, DERRIÈRE
// l'interrupteur `read_from["verlauf:lohnsatz_maske"] = "an"` (absent = AUS = comme aujourd'hui).
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { gehaltMaskieren, lohnsatzMaskeAn, STUNDENSATZ_AKTIONEN, LOHNSATZ_SCHALTER } from "../lohnMaske.js";
import { heikleZeile } from "../repository.js";
import { mitKorrekturen } from "../../../lib/konsequenzen.js";
import { verlaufSuchen } from "../../../lib/konsequenzen.js";

afterEach(() => { _readFromFuerBank(null); });
const an = () => _readFromFuerBank({ [LOHNSATZ_SCHALTER]: "an" });

const grund = { id: "g1", ts: "2026-11-02T08:00:00.000Z", domaene: "lohn", aktion: "grundlohn_geaendert",
  ref: { mitarbeiter: "Kevin Braun", einheit: "EUR/h" }, vorher: "16,50", nachher: "18,25" };
const kond = { id: "k1", ts: "2026-11-02T09:00:00.000Z", domaene: "lohn", aktion: "lohn_kondition_gesetzt",
  vorher: null, nachher: "Fix SIPO: 19,00 € — gültig ab 01.11.2026",
  details: { mitarbeiterId: "ma-7", art: "fix", funktion: "SIPO", wert: 19, gueltigAb: "2026-11-01" } };
const waise = { id: "w1", ts: "2026-11-02T10:00:00.000Z", domaene: "lohn", aktion: "verwaister_stundenlohn_entfernt",
  vorher: "17", nachher: null, details: { id: "ma-x", std: 17, feste: { SIPO: 18 }, zusaetze: { Z1: 1.5 } } };
const korr = { id: "c1", ts: "2026-11-03T08:00:00.000Z", domaene: "lohn", aktion: "eintrag_richtiggestellt",
  grund: "Tippfehler", vorher: "18,25", nachher: "18,52",
  details: { art: "korrektur", korrigiert: "g1", vorher: { aktion: "grundlohn_geaendert" }, richtig: "18,52" } };
const regel = { id: "r1", ts: "2026-11-02T11:00:00.000Z", domaene: "lohn", aktion: "zuschlag_regel_geaendert",
  ref: { regel: "Nacht", feld: "€ pro Stunde" }, vorher: "2", nachher: "3" };

describe("n° 26 · interrupteur AUS (par défaut) : rien ne change", () => {
  it("absent → éteint, et le Teamleiter lit comme aujourd'hui", () => {
    expect(lohnsatzMaskeAn()).toBe(false);
    for (const e of [grund, kond, waise, korr]) expect(gehaltMaskieren(e, "teamleiter")).toEqual(e);
  });
  it("toute autre valeur que « an » reste éteinte", () => {
    _readFromFuerBank({ [LOHNSATZ_SCHALTER]: "ein" });
    expect(lohnsatzMaskeAn()).toBe(false);
  });
});

describe("n° 26 · interrupteur AN", () => {
  it("Teamleiter : l'acte reste, le taux se tait (vorher, nachher, details)", () => {
    an();
    const g = gehaltMaskieren(grund, "teamleiter");
    expect([g.vorher, g.nachher]).toEqual(["—", "—"]);
    expect(g.ref).toEqual(grund.ref);
    const k = gehaltMaskieren(kond, "teamleiter");
    expect(k.vorher).toBe(null);
    expect(k.nachher).toBe("—");
    expect(k.details).toMatchObject({ mitarbeiterId: "ma-7", art: "fix", funktion: "SIPO", wert: "—", gueltigAb: "2026-11-01" });
    const w = gehaltMaskieren(waise, "teamleiter");
    expect(w.details).toEqual({ id: "ma-x", std: "—", feste: "—", zusaetze: "—" });
  });
  it("la Richtigstellung d'une ligne de taux se tait avec elle, et le renvoi « später korrigiert » aussi", () => {
    an();
    const c = gehaltMaskieren(korr, "teamleiter");
    expect([c.vorher, c.nachher, c.details.richtig, c.grund]).toEqual(["—", "—", "—", "Tippfehler"]);
    const liste = mitKorrekturen([korr, grund]).map((e) => gehaltMaskieren(e, "teamleiter", true));
    const orig = liste.find((e) => e.id === "g1");
    expect(orig.korrigiertDurch[0].nachher).toBe("—");
  });
  it("la recherche du Verlauf ne retrouve plus le montant", () => {
    an();
    const quelle = [grund, kond].map((e) => gehaltMaskieren(e, "teamleiter"));
    expect(verlaufSuchen(quelle, { text: "18,25" })).toHaveLength(0);
    expect(verlaufSuchen([grund, kond], { text: "18,25" })).toHaveLength(1);
  });
  it("Master, Geschäftsführung et Lohn lisent tout ; une règle sans personne reste lisible", () => {
    an();
    for (const d of ["master", "chefin", "lohn"]) expect(gehaltMaskieren(grund, d)).toEqual(grund);
    expect(gehaltMaskieren(regel, "teamleiter")).toEqual(regel);
  });
  it("profil inconnu (hors session) : masqué — liste blanche", () => {
    an();
    expect(gehaltMaskieren(grund, "").nachher).toBe("—");
  });
  it("la porte de correction ne recopie pas le taux et la cloche se tait (seulement sous AN)", () => {
    expect(heikleZeile(grund)).toMatchObject({ satz: false, still: false });
    an();
    expect(heikleZeile(grund)).toMatchObject({ satz: true, still: true });
    expect(heikleZeile(regel)).toMatchObject({ satz: false, still: false });
  });
  it("la liste tient chaque code émis aujourd'hui (formes à souligné et à espace)", () => {
    for (const a of ["grundlohn_geaendert", "fester_stundensatz_geaendert", "funktions_zusatz_geaendert",
      "verwaister_stundenlohn_entfernt", "lohn_kondition_gesetzt", "lohn_kondition_zurueckgenommen"]) {
      expect(STUNDENSATZ_AKTIONEN).toContain(a);
    }
    expect(STUNDENSATZ_AKTIONEN).not.toContain("funktions_zusatz_ausgangswert_geaendert");
  });
});
