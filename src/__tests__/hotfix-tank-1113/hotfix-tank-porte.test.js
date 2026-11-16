// ============================================================
//  HOTFIX TANK (13.11.2026, M4.hotfix-tank) — LA PORTE DE L'APP (kraftstoffRepository) et la logique pure.
//  Ordre du propriétaire : (A) après un REFUS, une nouvelle demande pour la même Schicht ; (B) une nouvelle demande
//  pour une Schicht qui en a déjà une passe SEULEMENT si l'ancienne est refusée ; (C) corriger sa demande tant qu'elle
//  est offen. Interrupteur read_from["kraftstoff:anfrage_korrektur"] = "ein", AUS par défaut.
//  AUJOURD'HUI (1e9ec7af02) : (B) n'existe pas (la 2e demande passe), (C) n'existe pas (pas de anfrageKorrigieren).
//  Le serveur : hotfix-tank-server-pglite.test.js. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { kraftstoffRepository, kraftstoffKorrektur, FUELREQ_KEY } = await import("../../modules/kraftstoff/repository.js");
const K = await import("../../modules/kraftstoff/anfrageKorrektur.js");

const SCHALTER = "kraftstoff:anfrage_korrektur";
const demande = (o = {}) => ({ maId: "m-1", name: "Anna Muster", maName: "Anna Muster",
  besonderheit: false, schichtId: "w46-mo-1", schichtInfo: { baustelle: "Hildesheim" },
  startAdresse: "Hauptstraße 1, 30159 Hannover", zielAdresse: "Baustelle 2, 31134 Hildesheim", betragVorschlag: 20, ...o });
const motif = async (a) => {
  try { await kraftstoffRepository.einreichen(a); return null; }
  catch (e) { return e.message; }
};
const lesen = async () => (await S.sGet(FUELREQ_KEY, {})) || {};
const anfragen = async () => (await lesen()).anfragen || [];
const schreiben = async (f) => { const v = await lesen(); await S.sSet(FUELREQ_KEY, { ...v, anfragen: (v.anfragen || []).map(f) }); };
const schalter = (w) => _readFromFuerBank(w == null ? {} : { [SCHALTER]: w });

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Anna Muster", drole: "mitarbeiter" });
});
afterAll(() => _readFromFuerBank(null));

describe("HOTFIX TANK · (A)(B) une nouvelle demande pour la même Schicht", () => {
  it("AUS (absent, « an », « aus ») : la 2e demande passe comme aujourd'hui", async () => {
    for (const w of [null, "an", "aus"]) {
      for (const k of Object.keys(S.MEM)) delete S.MEM[k];
      schalter(w);
      expect(await motif(demande())).toBeNull();
      expect(await motif(demande())).toBeNull();
      expect((await anfragen()).length, String(w)).toBe(2);
    }
  });

  it("EIN : offen → refus en allemand, rien n'entre ; genehmigt → refus ; refusée → la nouvelle passe (A)", async () => {
    schalter("ein");
    expect(await motif(demande())).toBeNull();
    expect(await motif(demande())).toBe(K.SCHICHT_BELEGT_TEXT);
    expect((await anfragen()).length).toBe(1);
    await schreiben((a) => ({ ...a, status: "angenommen", bearbeiter: "Kraftstoff-Manager", betragFreigegeben: 20 }));
    expect(await motif(demande())).toBe(K.SCHICHT_BELEGT_TEXT);
    await schreiben((a) => ({ ...a, status: "abgelehnt", ablehnungsgrund: "km zu hoch" }));
    expect(await motif(demande())).toBeNull();
    expect((await anfragen()).map((a) => a.status)).toEqual(["abgelehnt", "eingereicht"]);
    // et une 3e, tant que la 2e vit : refusée
    expect(await motif(demande())).toBe(K.SCHICHT_BELEGT_TEXT);
  });

  it("EIN : autre Mitarbeiter, Besonderheit, Baustelle servie ou jour d'une période", async () => {
    schalter("ein");
    expect(await motif(demande())).toBeNull();
    expect(await motif(demande({ maId: "m-2", name: "Bert", maName: "Bert" }))).toBeNull();
    expect(await motif(demande({ besonderheit: true, schichtId: null, besonderheitGrund: "Werkstatt", motiv: "werkstatt" }))).toBeNull();
    expect(await motif(demande({ schichtId: "w46-di-1", baustellen: [{ schichtId: "w46-di-1", primaer: true }, { schichtId: "w46-mo-1" }] }))).toBe(K.SCHICHT_BELEGT_TEXT);
    expect(await motif(demande({ schichtId: "w46-mi-1", fahrten: [{ schichtId: "w46-mi-1", wege: 1 }] }))).toBeNull();
    expect(await motif(demande({ schichtId: "w46-mi-1" }))).toBe(K.SCHICHT_BELEGT_TEXT);
  });

  it("EIN : un REJEU (même clientRequestId) rend l'existant, il n'est pas jugé", async () => {
    schalter("ein");
    expect(await motif(demande({ clientRequestId: "ruf-1" }))).toBeNull();
    expect(await motif(demande({ clientRequestId: "ruf-1" }))).toBeNull();
    expect((await anfragen()).length).toBe(1);
  });
});

describe("HOTFIX TANK · (C) corriger sa demande offen", () => {
  const korr = (args) => kraftstoffKorrektur.anfrageKorrigieren(args).then(() => null, (e) => e.message);

  it("AUS : refus avant toute écriture", async () => {
    schalter(null);
    await motif(demande());
    const [a] = await anfragen();
    expect(await korr({ anfrageId: a.id, maId: "m-1", eingabe: { startAdresse: "Neu 1, 30159 Hannover" } })).toBe(K.KORREKTUR_AUS_TEXT);
    expect((await anfragen())[0]).toEqual(a);
  });

  it("EIN : les champs de saisie changent, la Schicht et l'identité non ; trace au Verlauf", async () => {
    schalter("ein");
    await motif(demande());
    const [a] = await anfragen();
    expect(await korr({ anfrageId: a.id, maId: "m-1", akteur: "Anna Muster",
      eingabe: { startAdresse: "Neu 1, 30159 Hannover", betragVorschlag: 14.444, schichtId: "w47-mo-1", status: "angenommen", maId: "m-9" } })).toBeNull();
    const [b] = await anfragen();
    expect(b).toMatchObject({ id: a.id, maId: "m-1", schichtId: "w46-mo-1", status: "eingereicht", startAdresse: "Neu 1, 30159 Hannover", betragVorschlag: 14.44 });
    expect(b.korrektur).toMatchObject({ anzahl: 1, felder: ["startAdresse", "betragVorschlag"] });
    const verlauf = await verlaufListe("kraftstoff");
    expect(verlauf.some((e) => e.aktion === "anfrage_ma_korrigiert" && e.ref === a.id), JSON.stringify(verlauf.map((e) => e.aktion))).toBe(true);
    // rien changé → rien écrit
    expect(await korr({ anfrageId: a.id, maId: "m-1", eingabe: { startAdresse: "Neu 1, 30159 Hannover" } })).toBeNull();
    expect((await anfragen())[0].korrektur.anzahl).toBe(1);
  });

  it("EIN : une période ramenée à un seul jour efface ses Fahrten", async () => {
    schalter("ein");
    await motif(demande({ fahrten: [{ schichtId: "w46-mo-1", wege: 2 }], betragJeFahrt: 10, kmJeFahrt: 40 }));
    const [a] = await anfragen();
    expect(await korr({ anfrageId: a.id, maId: "m-1", eingabe: { fahrten: null, kmJeFahrt: null, betragJeFahrt: null } })).toBeNull();
    const [b] = await anfragen();
    expect([b.fahrten, b.kmJeFahrt, b.betragJeFahrt]).toEqual([null, null, null]);
    expect(b.korrektur.felder).toEqual(["fahrten", "kmJeFahrt", "betragJeFahrt"]);
  });

  it("EIN : acceptée, refusée, retirée, rouverte (bearbeiter) ou d'un autre → refus", async () => {
    schalter("ein");
    await motif(demande());
    const [a] = await anfragen();
    expect(await korr({ anfrageId: a.id, maId: "m-2", eingabe: { startAdresse: "X" } })).toBe("Anfrage nicht gefunden");
    for (const x of [{ status: "angenommen", bearbeiter: "KM" }, { status: "abgelehnt", ablehnungsgrund: "nein" },
      { status: "abgelehnt", zurueckgezogen: { am: "x" } }, { bearbeiter: "KM" }]) {
      await schreiben((y) => ({ ...a, ...x, id: y.id }));
      expect(await korr({ anfrageId: a.id, maId: "m-1", eingabe: { startAdresse: "X" } }), JSON.stringify(x)).toBe(K.KORREKTUR_ZU_SPAET_TEXT);
    }
  });
});

describe("HOTFIX TANK · logique pure", () => {
  it("schichtIdsDer, schichtBelegtDurch, entwurfAusAnfrage", () => {
    expect(K.schichtIdsDer({ schichtId: "a", baustellen: [{ schichtId: "b" }], fahrten: [{ schichtId: "a" }, { schichtId: "c" }] })).toEqual(["a", "b", "c"]);
    expect(K.schichtIdsDer({ besonderheit: true, schichtId: null })).toEqual([]);
    const alt = [{ id: "1", maId: "m", schichtId: "a", status: "abgelehnt" }, { id: "2", maId: "m", schichtId: "a", status: "eingereicht" }];
    expect(K.schichtBelegtDurch(alt, { maId: "m", schichtId: "a" }).id).toBe("2");
    expect(K.schichtBelegtDurch(alt, { id: "2", maId: "m", schichtId: "a" })).toBeNull();
    expect(K.schichtBelegtDurch(alt, { maId: "x", schichtId: "a" })).toBeNull();
    const e = K.entwurfAusAnfrage({ schichtId: "a", startAdresse: "S", zielAdresse: "Z", hinRueck: false, fahrten: [{ schichtId: "a", wege: 1 }, { schichtId: "b", wege: 2 }],
      baustellen: [{ schichtId: "a", primaer: true }, { schichtId: "c", baustelle: "C" }] });
    expect(e).toMatchObject({ schichtId: "a", startAdresse: "S", zielAdresse: "Z", hinRueck: false, bisSchichtId: "b", wegeJe: { a: 1, b: 2 }, baustellen: [{ schichtId: "c", baustelle: "C" }] });
  });
});
