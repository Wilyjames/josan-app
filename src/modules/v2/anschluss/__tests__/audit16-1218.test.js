// ============================================================
//  V2 · AUDIT PROFOND §16 (docs/plan-1217/audit/AUDIT-16.md) — banc des écarts simples B1 et B2,
//  clé concept:v2_audit16_1218 (AUS). À jouer en UTC ET en Europe/Berlin. Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { vertragPruefen, slotBelegung, FELDER_16_3, V2_AUDIT16, audit16An } from "../audit16.js";
import * as Z from "../../zeit/vertraege.js";
import { segment } from "../../kern/zeit.js";

const AN = () => true, AUS = () => false;
const W = segment(0, 60);

/** Un objet complet au sens d'origine (vertraege.js), par ensemble. */
const VOLL_ALT = {
  fakt: { id: "f", quelle: "plan", objekt: "s1", zustand: "ok", version: "1", gelesenAm: 1, wirkung: W },
  relation: { von: "a", nach: "b", art: "pflicht", quelle: "plan", version: "1", beginn: 0, ende: 60 },
  engagement: { id: "e", nachfrage: "n", baustelle: "B1", einheit: "Std.", prioritaet: 1, kommerziell: "fest", segment: W, volumenFest: 8 },
  slot: { id: "s", kapazitaet: 2, ort: "B1", reservierung: "frei", segment: segment(0, 600) },
  szenario: { id: "z", autor: "p1", basis: { plan: "v1" }, ablauf: 900, aenderungen: [] },
  resultat: { id: "r", rechenzeitMs: 4, zuteilungen: [{ segment: W }], summeMinuten: 60 },
  operation: { id: "o", entscheidungId: "d", verantwortlich: "p1", freigabe: "ja", version: "1", anfrageSchluessel: "k", status: "offen" },
  messung: { population: "Woche 3", referenzzeit: 0, ergebnis: 2 },
};
/** Les champs du concept 16.3 en plus. */
const PLUS = {
  fakt: { qualitaet: "gelesen", sichtbarkeit: "buero" },
  relation: { multiplizitaet: "1:n", beleg: "Plan v1" },
  engagement: { projekt: "P1", posten: "Bauleitung", frist: 600 },
  slot: { nachlauf: 30 },
  szenario: { annahmen: [], eltern: null },
  resultat: { bedingungen: [], kostenJePosten: { Bauleitung: "nicht gemessen" }, reserven: [], unsicherheiten: [] },
  operation: { antwort: null, wiederaufnahme: null },
  messung: { fehlend: ["Woche 2"], konkurrierend: [], wirtschaftReferenz: "nicht gemessen" },
};

describe("AUDIT-16 · clé", () => {
  it("la clé est concept:v2_audit16_1218, AUS par défaut (carte vide)", () => {
    expect(V2_AUDIT16).toBe("concept:v2_audit16_1218");
    expect(audit16An()).toBe(false);
    expect(fs.existsSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-audit16-1218.md"))).toBe(true);
  });
});

describe("AUDIT-16 · B1 contrats 16.3", () => {
  it("les champs ajoutés sont ceux du concept 16.3 (l. 1231-1238), écrits ici à la main, pas relus du module", () => {
    expect(FELDER_16_3).toEqual({
      fakt: ["qualitaet", "sichtbarkeit"], relation: ["multiplizitaet", "beleg"], engagement: ["projekt", "posten", "frist"],
      slot: ["nachlauf"], szenario: ["annahmen", "eltern"], resultat: ["bedingungen", "kostenJePosten", "reserven", "unsicherheiten"],
      operation: ["antwort", "wiederaufnahme"], messung: ["fehlend", "konkurrierend", "wirtschaftReferenz"],
    });
  });
  it("AUS : exactement le résultat de la fonction d'origine, pour chaque ensemble, complet ou vide", () => {
    for (const art of Object.keys(FELDER_16_3)) {
      const orig = { fakt: Z.pruefeFakt, relation: Z.pruefeRelation, engagement: Z.pruefeEngagement, slot: Z.pruefeSlot,
        szenario: Z.pruefeSzenario, resultat: Z.pruefeResultat, operation: Z.pruefeOperation, messung: Z.pruefeMessung }[art];
      for (const o of [VOLL_ALT[art], {}, { ...VOLL_ALT[art], ...PLUS[art] }]) expect(vertragPruefen(art, o, { an: AUS }), art).toEqual(orig(o));
    }
  });
  it("AN : un objet complet au sens d'origine mais sans les champs du concept est refusé, champ par champ", () => {
    for (const art of Object.keys(FELDER_16_3)) {
      const r = vertragPruefen(art, VOLL_ALT[art], { an: AN });
      expect(Z[`pruefe${art[0].toUpperCase()}${art.slice(1)}`](VOLL_ALT[art]).ok, art).toBe(true);   // l'ancien contrat l'acceptait
      expect(r.ok, art).toBe(false);
      for (const k of FELDER_16_3[art]) expect(r.fehler.some((t) => t.includes(`${k} fehlt (16.3)`)), `${art}.${k}`).toBe(true);
    }
  });
  it("AN : avec les champs du concept, l'objet passe ; « nicht gemessen », liste vide et null permis disent une absence", () => {
    for (const art of Object.keys(FELDER_16_3)) expect(vertragPruefen(art, { ...VOLL_ALT[art], ...PLUS[art] }, { an: AN }), art).toEqual({ ok: true, fehler: [] });
  });
  it("AN : null n'est pas une réponse là où le concept attend une valeur ; une liste doit être une liste", () => {
    expect(vertragPruefen("fakt", { ...VOLL_ALT.fakt, ...PLUS.fakt, qualitaet: null }, { an: AN }).fehler).toContain("Fakt: qualitaet fehlt (16.3)");
    expect(vertragPruefen("szenario", { ...VOLL_ALT.szenario, ...PLUS.szenario, annahmen: "keine" }, { an: AN }).fehler).toContain("Szenario: annahmen fehlt (16.3)");
    expect(vertragPruefen("slot", { ...VOLL_ALT.slot, nachlauf: -5 }, { an: AN }).fehler).toContain("Slot: nachlauf ≥ 0 nötig (16.3)");
  });
  it("un ensemble inconnu est refusé", () => {
    expect(() => vertragPruefen("lohn", {}, { an: AN })).toThrow(/unbekannt/);
  });
});

describe("AUDIT-16 · B2 créneau et remise en service", () => {
  const slot = { ...VOLL_ALT.slot, kapazitaet: 1 };
  const R = [{ menge: 1, segment: segment(0, 100) }, { menge: 1, segment: segment(110, 200) }];   // l'un après l'autre, 10 min d'écart
  it("AUS : exactement slotUeberbucht", () => {
    expect(slotBelegung(slot, R, { an: AUS })).toEqual(Z.slotUeberbucht(slot, R));
    expect(slotBelegung(slot, R, { an: AUS })).toEqual({ spitze: 1, ueber: 0 });
  });
  it("AN : 30 min de remise en service → la deuxième réservation chevauche, le créneau est surréservé", () => {
    expect(slotBelegung({ ...slot, nachlauf: 30 }, R, { an: AN })).toEqual({ spitze: 2, ueber: 1, nachlaufUnbekannt: 0 });
    expect(slotBelegung(slot, R.map((r, i) => (i === 0 ? { ...r, nachlauf: 5 } : r)), { an: AN })).toEqual({ spitze: 1, ueber: 0, nachlaufUnbekannt: 1 });
  });
  it("AN : remise en service inconnue → la fin d'origine est gardée et le résultat le dit", () => {
    expect(slotBelegung(slot, R, { an: AN })).toEqual({ spitze: 1, ueber: 0, nachlaufUnbekannt: 2 });
  });
  it("les réservations d'entrée ne sont pas modifiées", () => {
    const kopie = JSON.stringify(R);
    slotBelegung({ ...slot, nachlauf: 30 }, R, { an: AN });
    expect(JSON.stringify(R)).toBe(kopie);
  });
});
