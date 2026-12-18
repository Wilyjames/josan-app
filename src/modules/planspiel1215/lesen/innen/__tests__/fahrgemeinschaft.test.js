// PLANSPIEL-3 · 18.12.2026 — banc de l'intérieur Fahrgemeinschaft (lesen/innen/fahrgemeinschaft.js).
import { describe, it, expect } from "vitest";
import { lesenInnenFahrgemeinschaft, INNEN_SCHLUESSEL, INNEN_FAHRGEMEINSCHAFT_SCHALTER } from "../fahrgemeinschaft.js";
import { NICHT_GELESEN } from "../_innen.js";
import { VERTRAG, quellePur, daten } from "./_domaenen-hilfe.js";

const Q = {
  fahrgemeinschaften: [
    { id: "f1", datum: "2026-12-15", baustelle: "BS Nord", fahrer: { maId: "m1", name: "Anna Muster" }, mitfahrer: [{ maId: "m2", name: "Bert Beispiel" }],
      plaetze: 4, fahrzeugId: "fz1", status: "Bestätigt", treffpunkt: "Marktplatz Kassel", ablehnGrund: "geheim" },
    { id: "f2", datum: "2026-12-22", baustelle: "BS Nord", fahrer: { maId: "m2", name: "Bert Beispiel" }, mitfahrer: [{ maId: "m1" }], status: "Bestätigt" },
  ],
  vorschlaege: [{ id: "v1", datum: "2026-12-17", baustelle: "BS Nord", fahrer: { maId: "m2" }, mitfahrer: [{ maId: "m1" }] }],
  probleme: [{ id: "p1", fgId: "f1", typ: "fahrer_ausgefallen", status: "offen", text: "ist krank" }],
  baustellen: [{ id: "bs1", name: "BS Nord" }],
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }],
  signale: [{ code: "fahrt_nach_planaenderung", objektId: "fahrgemeinschaft:f1" }],
};
const O = { heute: "2026-12-18", rechte: ["fahrgemeinschaft"] };

describe("Fahrgemeinschaft", () => {
  it("contrat, clé, KW 51 : f1 + Vorschlag v1 + Problem, liens", () => {
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_fahrgemeinschaft_1218");
    expect(INNEN_FAHRGEMEINSCHAFT_SCHALTER).toBe(INNEN_SCHLUESSEL);
    const r = lesenInnenFahrgemeinschaft(Q, { ...O, profil: "fahrgemeinschaft" });
    for (const k of VERTRAG) expect(r).toHaveProperty(k);
    expect(r.objekte.map((o) => o.id)).toEqual(["fahrgemeinschaft:f1", "problem:p1", "vorschlag:v1"]);
    expect(r.objekte[0].werte).toEqual({ tag: "2026-12-15", mitfahrer: 1, plaetze: 4 });
    expect(r.objekte[1]).toMatchObject({ titel: "Fahrer fällt aus", zustand: "offen" });
    expect(r.links).toEqual(expect.arrayContaining([
      { von: "fahrgemeinschaft:f1", nach: "baustelle:bs1", art: "fahrt_zu" }, { von: "fahrgemeinschaft:f1", nach: "mitarbeiter:m1", art: "fahrer" },
      { von: "fahrgemeinschaft:f1", nach: "mitarbeiter:m2", art: "mitfahrer" }, { von: "fahrgemeinschaft:f1", nach: "fahrzeug:fz1", art: "mit_fahrzeug" },
      { von: "problem:p1", nach: "fahrgemeinschaft:f1", art: "problem_zu" }]));
    const ab = Object.fromEntries(r.ablaeufe.map((a) => [a.ablaufId, a.laufend]));
    expect(ab).toMatchObject({ fahrgemeinschaft_ablauf_pflege: 1, fahrgemeinschaft_ablauf_vorschlag: 1, fahrgemeinschaft_ablauf_probleme: 1, fahrgemeinschaft_ablauf_fahrten: NICHT_GELESEN });
    expect(r.signale[0].anzahl).toBe(1);
  });
  it("KW 52 : f2 seulement (+ problème encore ouvert)", () => {
    const r = lesenInnenFahrgemeinschaft(Q, { ...O, heute: "2026-12-23", profil: "fahrgemeinschaft" });
    expect(r.objekte.map((o) => o.id)).toEqual(["fahrgemeinschaft:f2", "problem:p1"]);
  });
  it("noms : bureau oui ; MA « Du » seulement ; sans écran : verweigert", () => {
    expect(lesenInnenFahrgemeinschaft(Q, { ...O, profil: "einsatzleiter" }).namen).toEqual({ "mitarbeiter:m1": "Anna Muster", "mitarbeiter:m2": "Bert Beispiel" });
    const m = lesenInnenFahrgemeinschaft(Q, { ...O, profil: "mitarbeiter", selbst: "m1" });
    expect(m.namen).toEqual({ "mitarbeiter:m1": "Du" });
    expect(JSON.stringify(m)).not.toMatch(/Bert|Anna/);
    expect(lesenInnenFahrgemeinschaft(Q, { ...O, profil: "qm", rechte: ["lage"] })).toEqual({ domaene: "fahrgemeinschaft", verweigert: true });
  });
  it("aucun Treffpunkt, aucune ville, aucun texte libre ni motif", () => {
    const s = daten(lesenInnenFahrgemeinschaft(Q, { ...O, profil: "chefin" }));
    expect(s).not.toMatch(/Marktplatz|Kassel|geheim|krank|treffpunkt/i);
  });
  it("sources absentes : « nicht gelesen »", () => {
    const r = lesenInnenFahrgemeinschaft({}, { ...O, profil: "fahrgemeinschaft" });
    expect(r.objekte).toEqual([]);
    expect(r.ablaeufe.every((a) => a.laufend === NICHT_GELESEN)).toBe(true);
  });
  it("source pure", () => quellePur("fahrgemeinschaft.js"));
});
