// ============================================================
//  V9b (17.12.2026) — le brouillon structuré (objet JSON en texte, relu par l'exécuteur, validé par la porte) · res.
//   ① objektEntwurf / objektAus : un objet ordinaire seulement, ≤ 64 KiB ; le texte survit à l'aplatissement (flach)
//   ② clé AUS : les gestes de V6.reprise (2, OBJEKT) ; clé AN : 3 pas à 4, 16 à 3, 4 restent à 2 (ZUSTAND)
//   ③ paires : Fahrt anlegen ↔ löschen ; Miete neu ↔ archivieren (modification : 3) ; Verbrauch ↔ valeurs d'avant
//   ④ `rolle` de la session n'entre que dans les portes qui le lisent ; le refus de la porte remonte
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
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { wirkungKarteSetzen, _bancLaufLeeren } from "../lauf.js";
import { akteurLeserSetzen } from "../../akteurKarte.js";
import { registrieren, RES_GESTEN } from "../wirkung/res.js";
import { RES_GRUENDE } from "../wirkung/resReprise.js";
import { OBJEKT_SCHALTER, OBJEKT_TUER as ALLE, OBJEKT_GRUENDE, OBJEKT_MAX, objektEntwurf, objektAus } from "../wirkung/objektTuer.js";
import * as komm from "../wirkung/komm.js";
import { KOMM_GRUENDE } from "../wirkung/kommReprise.js";
const OBJEKT_TUER = Object.fromEntries(Object.entries(ALLE).filter(([id]) => id.startsWith("rs.")));
const KOMM_TUER = Object.fromEntries(Object.entries(ALLE).filter(([id]) => id.startsWith("km.")));

const flach = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v === null || ["number", "string", "boolean"].includes(typeof v)));   // = ausfuehren.js
function laden(an) { const keys = an ? [OBJEKT_SCHALTER] : []; wirkungKarteSetzen((k) => keys.includes(k)); _bancGestenLeeren(); registrieren(); komm.registrieren(); }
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
