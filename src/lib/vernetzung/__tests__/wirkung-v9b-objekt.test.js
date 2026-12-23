// ============================================================
//  V9b (17.12.2026) — le brouillon structuré (objet JSON en texte, relu par l'exécuteur, validé par la porte) · res.
//   ① objektEntwurf / objektAus : un objet ordinaire seulement, ≤ 64 KiB ; le texte survit à l'aplatissement (flach)
//   ② clé AUS : les gestes de V6.reprise (2, OBJEKT) ; clé AN : 3 pas à 4, 16 à 3, 4 restent à 2 (ZUSTAND)
//   ③ paires : Fahrt anlegen ↔ löschen ; Miete neu ↔ archivieren (modification : 3) ; Verbrauch ↔ valeurs d'avant
//   ④ `rolle` de la session n'entre que dans les portes qui le lisent ; le refus de la porte remonte
//  ⑥ ln et projekte (LOT 52) : le `rec` rendu par la porte sert au Rückgängig ; le Dossier au nom de la session
//  Portes mockées, données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const { R } = vi.hoisted(() => ({ R: { rufe: [], einst: { verbrauchAuto: 7, verbrauchBus: 11 } } }));
vi.mock("../../../modules/fahrgemeinschaft/repository.js", async (orig) => ({ ...(await orig()),
  fahrgemeinschaftRepository: { anlegen: async (o, a) => { R.rufe.push(["fg.anlegen", o, a]); if (!o.datum) throw new Error("Datum ist Pflicht"); return { id: "f1" }; },
    loeschen: async (...a) => { R.rufe.push(["fg.loeschen", ...a]); } },
  fgVorschlagRepository: { speichern: async (o, a) => { R.rufe.push(["fgv.speichern", o, a]); return []; } },
  fahrgemeinschaftenRepository: { bestaetigen: async (o, a) => { R.rufe.push(["fgs.bestaetigen", o, a]); return { id: "fg9" }; }, stornoKaskade: async (o, a) => { R.rufe.push(["fgs.storno", o, a]); return []; } } }));
vi.mock("../../../modules/fuhrpark/repository.js", async (orig) => ({ ...(await orig()), fuhrparkRepository: {
  einstellungen: async () => ({ ...R.einst }), einstellungenSpeichern: async (a) => { R.rufe.push(["fp.einst", a]); },
  speichern: async (o) => { R.rufe.push(["fp.speichern", o]); return { id: "v1" }; },
  versicherungSpeichern: async (o) => { R.rufe.push(["fp.vers", o]); return { id: "p1" }; }, kfzKostenSpeichern: async (o) => { R.rufe.push(["fp.kfz", o]); return { id: "k1" }; } } }));
vi.mock("../../../modules/material/repository.js", async (orig) => ({ ...(await orig()), materialRepository: {
  mieteSpeichern: async (a) => { R.rufe.push(["mt.miete", a]); return { id: a.daten.id || "mi1" }; },
  mieteArchivieren: async (a) => { R.rufe.push(["mt.archiv", a]); },
  vorschlagEntscheiden: async (a) => { R.rufe.push(["mt.vorschlag", a]); return {}; }, inventarSpeichern: async (a) => { R.rufe.push(["mt.inventar", a]); return { id: "i1" }; } } }));
vi.mock("../../../modules/dispoteam/komm/markiert.js", async (orig) => ({ ...(await orig()), markiertUmschalten: async (roh, an) => { R.rufe.push(["markiert", roh, an]); return roh.id === "nein" ? null : {}; } }));
vi.mock("../../../modules/chat/alleProfil.js", async (orig) => ({ ...(await orig()), alleProfilRepository: {
  lesen: async () => ({ name: "Alle", beschreibung: "alt" }), setzen: async (a) => { R.rufe.push(["alle.setzen", a]); return {}; } } }));
vi.mock("../../../modules/dispoteam/gruppe.js", async (orig) => ({ ...(await orig()), dispoGruppeRepository: { profilSetzen: async (i, a) => { R.rufe.push(["gruppe", i, a]); return {}; } } }));
vi.mock("../../../modules/dispoteam/komm/postfachAktionen.js", async (orig) => ({ ...(await orig()), postfachAktionen: { ...(await orig()).postfachAktionen,
  schulungZuweisen: async (maId, a) => { R.rufe.push(["schulung", maId, a]); return maId ? { id: "s1", neu: true } : null; },
  schulungArchivieren: async (id) => { R.rufe.push(["schulung.archiv", id]); return {}; } } }));
vi.mock("../../../modules/notifications/aufraeumen.js", async (orig) => ({ ...(await orig()), aufraeumenAusfuehren: async (l) => { R.rufe.push(["aufraeumen", l]); return {}; } }));
vi.mock("../../../modules/todo/repository.js", async (orig) => ({ ...(await orig()), todoRepository: {
  vorschlagUebernehmen: async (d) => { R.rufe.push(["todo.uebernehmen", d]); return d.schon ? null : { id: "t1" }; }, todoLoeschen: async (...a) => { R.rufe.push(["todo.loeschen", ...a]); } } }));
vi.mock("../../../modules/unterkunft/repository.js", async (orig) => ({ ...(await orig()),
  unterkunftZuordnungRepository: { anlegen: async (o, a) => { R.rufe.push(["uk.zuordnung", o, a]); return { id: "z1" }; } },
  unterkunftVertragRepository: { anlegen: async (o, a) => { R.rufe.push(["uk.vertrag", o, a]); return { id: "v1" }; } },
  unterkunftEntscheidungRepository: { kandidatHinzufuegen: async (o) => { R.rufe.push(["uk.kandidat", o]); return {}; }, entscheidungFesthalten: async (o) => { R.rufe.push(["uk.entscheidung", o]); return {}; } } }));
vi.mock("../../../modules/ln/managementRepository.js", async (orig) => ({ ...(await orig()), lnManagementRepository: {
  akzeptieren: async (a) => { R.rufe.push(["ln.akz", a]); return a.key === "schon" ? { ln: {}, rec: { st: "geprueft" } } : { ln: {}, rec: { st: "geprueft", pruefTs: "T1" }, lohnMonatZu: null }; },
  akzeptanzZuruecknehmen: async (a) => { R.rufe.push(["ln.zurueck", a]); return { ln: {}, rec: { st: "hochgeladen", fileId: "d1" } }; },
  dateiLoeschen: async (a) => { R.rufe.push(["ln.dloesch", a]); return { ln: {}, rec: { fileId: null, dateiPapierkorb: true } }; },
  dateiWiederherstellen: async (a) => { R.rufe.push(["ln.dwieder", a]); return { ln: {}, rec: { fileId: "d1" } }; },
  entkoppeln: async (a) => { R.rufe.push(["ln.entkoppeln", a]); return {}; }, boxNeuZuordnen: async (a) => { R.rufe.push(["ln.box", a]); return {}; } } }));
vi.mock("../../../modules/ln/erloesSchichtRepository.js", async (orig) => ({ ...(await orig()), erloesSchichtRepository: {
  zuordnen: async (a) => { R.rufe.push(["erloes.zu", a]); return {}; }, entfernen: async (a) => { R.rufe.push(["erloes.weg", a]); return {}; } } }));
vi.mock("../../../modules/projektierung/repository.js", async (orig) => ({ ...(await orig()), projektierungRepository: {
  speichern: async (a) => { R.rufe.push(["pj.speichern", a]); return a.dossier.id === "kaputt" ? { fehler: "nicht_frisch" } : { stand: 1 }; },
  loeschen: async (a) => { R.rufe.push(["pj.loeschen", a]); return {}; } } }));
vi.mock("../../../modules/projekte/repository.js", async (orig) => ({ ...(await orig()), projekteRepository: { nachtragNachweisSetzen: async (o, w) => { R.rufe.push(["nachweis", o, w]); return {}; } } }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { wirkungKarteSetzen, _bancLaufLeeren } from "../lauf.js";
import { akteurLeserSetzen } from "../../akteurKarte.js";
import { registrieren, RES_GESTEN } from "../wirkung/res.js";
import { RES_GRUENDE } from "../wirkung/resReprise.js";
import { OBJEKT_SCHALTER, OBJEKT_TUER as ALLE, OBJEKT_GRUENDE, OBJEKT_MAX, objektEntwurf, objektAus } from "../wirkung/objektTuer.js";
import * as komm from "../wirkung/komm.js";
import { KOMM_GRUENDE } from "../wirkung/kommReprise.js";
import * as ln from "../wirkung/ln.js";
import * as projekte from "../wirkung/projekte.js";
const OBJEKT_TUER = Object.fromEntries(Object.entries(ALLE).filter(([id]) => id.startsWith("rs.")));
const KOMM_TUER = Object.fromEntries(Object.entries(ALLE).filter(([id]) => id.startsWith("km.")));
const LNPJ_TUER = Object.fromEntries(Object.entries(ALLE).filter(([id]) => /^(ln|pj)\./.test(id)));

const flach = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v === null || ["number", "string", "boolean"].includes(typeof v)));   // = ausfuehren.js
function laden(an) { const keys = an ? [OBJEKT_SCHALTER] : []; wirkungKarteSetzen((k) => keys.includes(k)); _bancGestenLeeren(); registrieren(); komm.registrieren(); ln.registrieren(); projekte.registrieren(); }
async function lauf(id, ctx) { const x = gesteVon(id); const e = flach(x.entwurf(ctx)); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
const letzter = () => R.rufe.at(-1);
const FG = "rs.fahrgemeinschaft.ablauf.";
beforeEach(() => { R.rufe = []; akteurLeserSetzen(() => ({ name: "Erika Beispiel", drole: "chefin" })); });
afterEach(() => { akteurLeserSetzen(null); wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("V9b · ① le brouillon", () => {
  it("objet ordinaire seulement ; ≤ 64 KiB ; survit à flach", () => {
    const e = flach(objektEntwurf({ objekt: { datum: "2026-12-18", plaetze: [1, 2], fahrer: { name: "A" } } }));
    expect(objektAus(e)).toEqual({ datum: "2026-12-18", plaetze: [1, 2], fahrer: { name: "A" } });
    expect(objektEntwurf({ objekt: [1] })).toEqual({}); expect(objektEntwurf({})).toEqual({});
    expect(() => objektEntwurf({ objekt: { t: "x".repeat(OBJEKT_MAX) } })).toThrow(/zu groß/);
    expect(() => objektAus({})).toThrow(/Kein Objekt/); expect(() => objektAus({ json: "[1]" })).toThrow(/unlesbar/); expect(() => objektAus({ json: "{" })).toThrow(/unlesbar/);
  });
});

describe("V9b · ② plafonds", () => {
  it("clé AUS : V6.reprise ; clé AN : 3 à 4, 16 à 3, 4 à 2", () => {
    laden(false);
    for (const id of Object.keys(OBJEKT_TUER)) { const g = gesteVon(id); expect(g.ausfuehren, id).toBeFalsy(); expect(g.deckelGrund).toBe(RES_GRUENDE.OBJEKT); }
    laden(true);
    const st = {}; for (const id of Object.keys(OBJEKT_TUER)) { const d = gesteDeckel(gesteVon(id), {}); st[d] = (st[d] || 0) + 1; }
    expect(st).toEqual({ 2: 4, 3: 16, 4: 3 });
    expect(Object.keys(OBJEKT_TUER).every((id) => RES_GESTEN.some((g) => g.id === id))).toBe(true);
    expect(Object.keys(OBJEKT_TUER).filter((id) => gesteDeckel(gesteVon(id), {}) === 2).every((id) => gesteVon(id).deckelGrund === OBJEKT_GRUENDE.ZUSTAND)).toBe(true);
    expect(gesteDeckel(gesteVon("rs.material.ablauf.miete.mieteSpeichern"), { objekt: { id: "mi7" } })).toBe(3);
  });
});

describe("V9b · ③ paires", () => {
  beforeEach(() => laden(true));
  it("Fahrt anlegen ↔ löschen ; rolle de la session ; refus de la porte", async () => {
    const r = await lauf(FG + "fahrten.anlegen", { objekt: { datum: "2026-12-18", baustelle: "B-7" } });
    expect(letzter()).toEqual(["fg.anlegen", { datum: "2026-12-18", baustelle: "B-7", rolle: "chefin" }, "Zwilling"]);
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()).toEqual(["fg.loeschen", "f1", "Zwilling", "Rückgängig (Zwilling)", { rolle: "chefin" }]);
    await expect(lauf(FG + "fahrten.anlegen", { objekt: { baustelle: "B-7" } })).rejects.toThrow(/Pflicht/);
  });
  it("Miete neu ↔ archivieren ; une modification n'est pas archivée", async () => {
    const r = await lauf("rs.material.ablauf.miete.mieteSpeichern", { objekt: { artikel: "Bauzaun", tage: 5 } });
    expect(letzter()[1]).toMatchObject({ daten: { artikel: "Bauzaun", tage: 5 }, wer: "Zwilling", rolle: "chefin" });
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()).toEqual(["mt.archiv", { id: "mi1", art: "archiviert", grund: "Rückgängig (Zwilling)", wer: "Zwilling", rolle: "chefin" }]);
    const m = await lauf("rs.material.ablauf.miete.mieteSpeichern", { objekt: { id: "mi7", tage: 6 } }); const n = R.rufe.length;
    await m.x.rueckgaengig(m.e, {}, m.erg); expect(R.rufe.length).toBe(n);
  });
  it("Verbrauch : seul le champ donné change ; le Rückgängig rend les valeurs d'avant", async () => {
    const r = await lauf("rs.fuhrpark.ablauf.einstellungen.einstellungenSpeichern", { verbrauchAuto: "6,5" });
    expect(letzter()[1]).toEqual({ verbrauchAuto: 6.5, verbrauchBus: 11, rolle: "chefin" });
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()[1]).toEqual({ verbrauchAuto: 7, verbrauchBus: 11, rolle: "chefin" });
  });
});

describe("V9b · ④ les 3 et `rolle`", () => {
  beforeEach(() => laden(true));
  it("rolle seulement là où la porte le lit ; jamais dans un Vertrag ou une Zuordnung", async () => {
    await lauf("rs.fuhrpark.ablauf.flotte.speichern", { objekt: { kennzeichen: "B-XY 1" } }); expect(letzter()[1]).toEqual({ kennzeichen: "B-XY 1", rolle: "chefin" });
    await lauf("rs.unterkunft.ablauf.vertragZahlung.unterkunftVertrag.anlegen", { objekt: { unterkunftId: "u1", miete: 900 } });
    expect(letzter()).toEqual(["uk.vertrag", { unterkunftId: "u1", miete: 900 }, "Zwilling"]);
    await lauf("rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.anlegen", { objekt: { unterkunftId: "u1", maId: "m1" } }); expect(letzter()[1]).not.toHaveProperty("rolle");
    await lauf("rs.material.ablauf.ausgabe.vorschlagEntscheiden", { objekt: { vorschlag: { key: "k" }, status: "akzeptiert" } }); expect(letzter()[1]).toMatchObject({ status: "akzeptiert", wer: "Zwilling" });
    await expect(lauf(FG + "vorschlag.bestaetigen", {})).rejects.toThrow(/Kein Objekt/);
    expect(Object.keys(OBJEKT_TUER).filter((id) => gesteDeckel(gesteVon(id), {}) === 3).every((id) => !gesteVon(id).rueckgaengig || id.endsWith("mieteSpeichern"))).toBe(true);
  });
});

describe("V9b · ⑤ komm (LOT 50)", () => {
  it("clé AUS : OBJEKT à 2 ; clé AN : 5 à 4, 2 à 3", () => {
    laden(false); for (const id of Object.keys(KOMM_TUER)) { const g = gesteVon(id); expect(g.ausfuehren, id).toBeFalsy(); expect(g.deckelGrund).toBe(KOMM_GRUENDE.OBJEKT); }
    laden(true); const st = {}; for (const id of Object.keys(KOMM_TUER)) { const d = gesteDeckel(gesteVon(id), {}); st[d] = (st[d] || 0) + 1; }
    expect(st).toEqual({ 3: 2, 4: 5 }); expect(Object.keys(KOMM_TUER)).toHaveLength(7);
  });
  it("markieren ↔ entmarkieren (la ligne en objet) ; Alle-Profil ↔ valeurs d'avant", async () => {
    laden(true);
    const m = await lauf("km.dispoteam.chatOrdnen.nachrichtMarkieren", { objekt: { id: "n1", quelle: "team" } }); expect(letzter()).toEqual(["markiert", { id: "n1", quelle: "team" }, true]);
    await m.x.rueckgaengig(m.e, {}, m.erg); expect(letzter()[2]).toBe(false);
    await expect(lauf("km.dispoteam.chatOrdnen.nachrichtMarkieren", { objekt: { id: "nein" } })).rejects.toThrow(/nicht markierbar/);
    const a = await lauf("km.chat.alleProfil.alleProfilSetzen", { beschreibung: "Neu" }); expect(letzter()[1]).toEqual({ name: null, beschreibung: "Neu" });
    await a.x.rueckgaengig(a.e, {}, a.erg); expect(letzter()[1]).toEqual({ name: "Alle", beschreibung: "alt" });
  });
  it("Schulung ↔ archiviert ; Vorschlag ↔ Aufgabe gelöscht (déjà repris : rien) ; Gruppe au nom de la session ; Aufräumen", async () => {
    laden(true);
    const s = await lauf("km.dispoteam.schulung.schulungZuweisen", { maId: "m1", thema: "Erste Hilfe" }); expect(letzter()).toEqual(["schulung", "m1", { thema: "Erste Hilfe", datum: null, notiz: null }]);
    await s.x.rueckgaengig(s.e, {}, s.erg); expect(letzter()).toEqual(["schulung.archiv", "s1"]);
    const t = await lauf("km.todo.vorschlagUebernehmen.vorschlagUebernehmen", { objekt: { vorschlagKey: "v1", titel: "Prüfen" } });
    await t.x.rueckgaengig(t.e, {}, t.erg); expect(letzter()).toEqual(["todo.loeschen", "t1", "Rückgängig (Zwilling)", { rolle: "chefin" }]);
    const u = await lauf("km.todo.vorschlagUebernehmen.vorschlagUebernehmen", { objekt: { schon: true } }); const n = R.rufe.length; await u.x.rueckgaengig(u.e, {}, u.erg); expect(R.rufe.length).toBe(n);
    await expect(lauf("km.chat.alleProfil.gruppeProfilSetzen", { name: "Dispo" })).rejects.toThrow(/E-Mail/);
    akteurLeserSetzen(() => ({ name: "Erika Beispiel", drole: "chefin", email: "erika@beispiel.test" }));
    await lauf("km.chat.alleProfil.gruppeProfilSetzen", { name: "Dispo" }); expect(letzter()).toEqual(["gruppe", { email: "erika@beispiel.test", name: "Erika Beispiel", drole: "chefin" }, { name: "Dispo", beschreibung: null }]);
    await lauf("km.notifications.glockeDispoBearbeiten.erledigteAufraeumen", { objekt: { meldungen: [{ id: "g1" }] } }); expect(letzter()).toEqual(["aufraeumen", [{ id: "g1" }]]);
  });
});

describe("V9b · ⑥ ln et projekte (LOT 52)", () => {
  const PZ = "ln.ln.pruefung.";
  it("clé AUS : rien de neuf ; clé AN : ln 5 à 4, 2 à 3 ; pj tout à 2 (LOT projekte-deckel) ; un Dossier existant : 2", () => {
    laden(false); for (const id of Object.keys(LNPJ_TUER)) expect(gesteVon(id).ausfuehren, id).toBeFalsy();
    laden(true); const st = {}; for (const id of Object.keys(LNPJ_TUER)) { const d = gesteDeckel(gesteVon(id), id.startsWith("pj.") ? undefined : {}); st[d] = (st[d] || 0) + 1; }
    expect(st).toEqual({ 2: 10, 3: 2, 4: 5 });
    expect(Object.keys(LNPJ_TUER).filter((id) => id.startsWith("pj.") && gesteDeckel(gesteVon(id), {}) !== 1)).toEqual([]);   // P3 (23.12) : un brouillon vide → 1 (aucun ordre)
    expect(Object.keys(LNPJ_TUER).filter((id) => gesteDeckel(gesteVon(id), id.startsWith("pj.") ? undefined : {}) === 2).every((id) => gesteVon(id).deckelGrund === (id.startsWith("pj.") && gesteVon(id).ausfuehren ? projekte.PROJEKTE_DECKEL_GRUND : OBJEKT_GRUENDE.ZUSTAND))).toBe(true);   // LOT projekte-deckel
    expect(gesteDeckel(gesteVon("pj.projektierung.pruefung.dossierSpeichern"), { objekt: { dossier: { id: "d" }, stand: 3 } })).toBe(2);
    expect(Object.keys(LNPJ_TUER).some((id) => /lohn|abzug|vorschuss|tankbeleg/i.test(id))).toBe(false);   // la paie n'entre pas
  });
  it("akzeptieren ↔ zurücknehmen avec le rec RENDU ; déjà accepté : rien à défaire", async () => {
    laden(true);
    const a = await lauf(PZ + "lnAkzeptieren", { objekt: { key: "k1", rec: { st: "hochgeladen" }, baustelle: "B-7", wer: "M. Muster" } });
    expect(letzter()[1]).toMatchObject({ key: "k1", akteur: "Zwilling" });
    await a.x.rueckgaengig(a.e, {}, a.erg);
    expect(letzter()).toEqual(["ln.zurueck", { key: "k1", rec: { st: "geprueft", pruefTs: "T1" }, grund: "Rückgängig (Zwilling)", akteur: "Zwilling", rolle: "chefin", baustelle: "B-7", wer: "M. Muster", monat: null }]);
    const s = await lauf(PZ + "lnAkzeptieren", { objekt: { key: "schon" } }); const n = R.rufe.length; await s.x.rueckgaengig(s.e, {}, s.erg); expect(R.rufe.length).toBe(n);
    const z = await lauf(PZ + "lnAkzeptanzZuruecknehmen", { objekt: { key: "k1", grund: "falsche Woche" } }); expect(letzter()[1]).toMatchObject({ rolle: "chefin", grund: "falsche Woche" });
    await z.x.rueckgaengig(z.e, {}, z.erg); expect(letzter()[1]).toMatchObject({ key: "k1", rec: { st: "hochgeladen", fileId: "d1" }, akteur: "Zwilling" });
    await expect(lauf(PZ + "lnAkzeptanzZuruecknehmen", { objekt: { key: "k1" } })).rejects.toThrow(/Grund/);
  });
  it("Datei löschen ↔ wiederherstellen ; Erlös zuordnen ↔ entfernen ; entkoppeln (3)", async () => {
    laden(true);
    const d = await lauf(PZ + "dateiLoeschen", { objekt: { key: "k2", grund: "doppelt", baustelle: "B-7" } });
    await d.x.rueckgaengig(d.e, {}, d.erg); expect(letzter()).toEqual(["ln.dwieder", { key: "k2", rec: { fileId: null, dateiPapierkorb: true }, akteur: "Zwilling", baustelle: "B-7", art: "ln" }]);
    const w = await lauf(PZ + "dateiWiederherstellen", { objekt: { key: "k2" } }); await w.x.rueckgaengig(w.e, {}, w.erg); expect(letzter()[1]).toMatchObject({ rec: { fileId: "d1" }, grund: "Rückgängig (Zwilling)" });
    const r = await lauf("ln.ln.erloes.erloesZuordnen", { objekt: { keys: ["s1", " s2 "], nr: "RE-1", baustelle: "B-7" } }); expect(letzter()[1]).toMatchObject({ keys: ["s1", "s2"], nr: "RE-1" });
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()).toEqual(["erloes.weg", { keys: ["s1", " s2 "], akteur: "Zwilling", baustelle: "B-7", grund: "Rückgängig (Zwilling)", nr: "RE-1" }]);
    await expect(lauf("ln.ln.erloes.erloesZuordnen", { objekt: { keys: [] } })).rejects.toThrow(/Keine Schichten/);
    const k = await lauf(PZ + "lnEntkoppeln", { objekt: { key: "k3", grund: "falsche Box" } }); expect(k.x.rueckgaengig).toBeFalsy(); expect(letzter()[1]).toMatchObject({ rolle: "chefin" });
  });
  it("Dossier neu ↔ löschen au nom de la session ; existant : pas de retour ; refus de la porte ; Nachweis (3)", async () => {
    laden(true); const P = "pj.projektierung.planLesen.dossierSpeichern";
    const n = await lauf(P, { objekt: { dossier: { id: "dz1", titel: "Halle" } } });
    expect(letzter()[1]).toEqual({ dossier: { id: "dz1", titel: "Halle" }, stand: null, akteur: { id: "Erika Beispiel", name: "Erika Beispiel" }, rolle: "chefin" });
    await n.x.rueckgaengig(n.e, {}, n.erg); expect(letzter()).toEqual(["pj.loeschen", { id: "dz1", stand: 1, grund: "Rückgängig (Zwilling)", akteur: { id: "Erika Beispiel", name: "Erika Beispiel" }, rolle: "chefin" }]);
    const x = await lauf(P, { objekt: { dossier: { id: "dz1" }, stand: 1 } }); const m = R.rufe.length; await x.x.rueckgaengig(x.e, {}, x.erg); expect(R.rufe.length).toBe(m);
    await expect(lauf(P, { objekt: { dossier: { id: "kaputt" } } })).rejects.toThrow(/nicht_frisch/);
    await expect(lauf(P, { objekt: {} })).rejects.toThrow(/Dossier fehlt/);
    await lauf("pj.projekte.ablauf.nachtragKreislauf.nachtragNachweisSetzen", { objekt: { id: "n1", dateien: ["a.pdf"] } }); expect(letzter()).toEqual(["nachweis", { id: "n1", dateien: ["a.pdf"] }, "Zwilling"]);
    akteurLeserSetzen(() => null); await expect(lauf(P, { objekt: { dossier: { id: "dz2" } } })).rejects.toThrow();
  });
});
