// C2-PS-INNEN-W2 · 22.12.2026 — banc du modèle « Fuhrpark » (données inventées).
import { describe, it, expect } from "vitest";
import { modell, TUEV_BALD_TAGE } from "../fuhrpark.js";
import { tuevInfo, fuehrerscheinStatus, PANNE_STATUS, FAHRZEUG_STATUS } from "../../../../../../fuhrpark/logic.js";
import { GF11_REPARATUR_FREIGABE_SCHALTER } from "../../../../../../fuhrpark/reparaturFreigabe.js";
import { haeltVertrag, reineQuelle, finde, gesten } from "./_vertragW2.js";

const HEUTE = "2026-12-22", JETZT = new Date("2026-12-22T11:00:00Z");
const O = { heute: HEUTE, rechte: ["fzliste", "fzzuord", "fzprotokoll", "fzereignis", "fzwartung", "fzfuehrerschein", "fzversicherung"], profil: "fuhrpark" };
const f = (id, x = {}) => ({ id, kennzeichen: `KS-XX ${id}`, name: "Transporter", tuevBis: "2027-08-01", status: "verfuegbar", mitarbeiterId: null, ...x });
const Q = (x = {}, q = {}) => ({
  uebersicht: { fahrzeuge: [f("1", { mitarbeiterId: "m1" }), f("2"), f("3", { status: "werkstatt", mitarbeiterId: "m2" }), f("4", { tuevBis: "2026-12-10" }), f("5", { tuevBis: "2027-01-05" }), f("6", { status: "stillgelegt" })],
    zuordnungen: [{ id: "z1", fahrzeugId: "1", mitarbeiterId: "m1", mitarbeiterName: "Anna Muster", von: "2026-11-01T08:00:00Z", bis: null }, { id: "z2", fahrzeugId: "2", mitarbeiterId: "m2", von: "2026-12-24", bis: "2026-12-26" }],
    ereignisse: [], versicherungen: [{ id: "v1", fahrzeugId: "1", von: "2026-01-01", bis: "2026-12-31", beitrag: 987 }], protokolle: [{ id: "p1", art: "uebernahme", fahrzeugId: "1", maId: "m1", ts: "2026-11-01T08:00:00Z" }],
    fuehrerscheine: { m1: { nummer: "GEHEIM1", gueltigBis: "2030-01-01" }, m2: { nummer: "GEHEIM2" } }, fahrzeugAnfragen: [], kfzKosten: [{ id: "k", betrag: 987 }], ...x },
  schichten: [{ ma: "m1", datum: "2026-12-23", baustelle: "bs1", von: "07:00", bis: "15:00" }, { ma: "m1", datum: "2026-12-21", baustelle: "bs1", von: "07:00", bis: "15:00" }],
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }], ...q,
});
const m = (x, q, o) => { const r = modell({ gelesen: Q(x, q), ...O, ...o }); haeltVertrag(r); return r; };

describe("Fuhrpark — l'état réel de chaque véhicule", () => {
  it("chaque véhicule est à sa place, avec sa cause et ses seuls gestes possibles", () => {
    const r = m(); reineQuelle("fuhrpark.js");
    const lage = Object.fromEntries(r.objekte.filter((o) => o.id.startsWith("fahrzeug:")).map((o) => [o.id.slice(9), [o.stufe, o.zustand]]));
    expect(lage).toEqual({ 1: ["vergeben", "ok"], 2: ["frei", "ok"], 3: ["werkstatt", "blockiert"], 4: ["pruefen", "blockiert"], 5: ["pruefen", "offen"], 6: ["stillgelegt", "ohne"] });
    const n = (id) => finde(r, `fahrzeug:${id}`).gesten.map((x) => x.name);
    expect(n(1)).toEqual(["Zeitraum mit Fahrer planen", "Fahrer vom Fahrzeug nehmen"]);
    expect(n(2)).toEqual(["Fahrer zuordnen", "Zeitraum mit Fahrer planen"]);
    expect(n(3)).toEqual(["Fahrzeug und Status ändern", "Fahrer vom Fahrzeug nehmen"]);
    expect(n(4)).toEqual(["Neues TÜV-Datum eintragen"]);
    expect(n(6)).toEqual(["Fahrzeug und Status ändern"]);
    expect(JSON.stringify(r)).not.toMatch(/GEHEIM|987/);
  });
  it("la semaine du véhicule ; les heures : seulement ce qui reste à faire", () => {
    const r = m();
    expect(finde(r, "fahrzeug:2").woche.map((x) => x.zustand)).toEqual(["frei", "frei", "frei", "vergeben", "vergeben", "vergeben", "frei"]);
    expect(finde(r, "fahrzeug:2").fuenf.geplant).toBe("Vergeben an 3 von 7 Tagen: Do, Fr, Sa.");
    expect(finde(r, "fahrzeug:1").stunden).toBe(8);
  });
  it("le TÜV se juge comme dans l'app, au jour près", () => {
    for (const d of ["2026-12-21", "2026-12-22", "2027-01-21", "2027-01-22"]) {
      const app = tuevInfo(d, JETZT), o = finde(m({ fahrzeuge: [f("9", { tuevBis: d })] }), "fahrzeug:9");
      expect(o.stufe, d).toBe(app.stufe === "ok" ? "frei" : "pruefen");
    }
    expect(TUEV_BALD_TAGE).toBe(30); expect(FAHRZEUG_STATUS).toEqual(["verfuegbar", "unterwegs", "werkstatt", "stillgelegt"]);
  });
  it("le permis bloque comme dans l'app", () => {
    for (const [fs, ok] of [[null, false], [{ nummer: "1", gueltigBis: "2026-12-21" }, false], [{ nummer: "1", gueltigBis: "2027-12-22" }, true], [{ nummer: "1" }, true]]) {
      expect(fuehrerscheinStatus(fs, JETZT).fahrbereit).toBe(ok);
      expect(finde(m({ fuehrerscheine: { m1: fs } }), "fahrzeug:1").stufe).toBe(ok ? "vergeben" : "pruefen");
    }
    // Audit 1222 (C7) : valable aujourd'hui, périmé avant la fin de l'attribution = à vérifier tout de suite.
    const heute = { nummer: "1", gueltigBis: "2026-12-22" };
    expect(fuehrerscheinStatus(heute, JETZT).fahrbereit).toBe(true);
    expect(finde(m({ fuehrerscheine: { m1: heute } }), "fahrzeug:1").stufe).toBe("pruefen");
  });
  it("sans Übernahme signée : à faire ; Versicherung finie : arrêté", () => {
    expect(gesten(finde(m({ protokolle: [] }), "fahrzeug:1"))[0]).toBe("fuhrpark.protokollAufnehmen");
    expect(finde(m({ protokolle: [{ id: "p", art: "rueckgabe", fahrzeugId: "1", maId: "m1", ts: "2026-12-01T08:00:00Z" }] }), "fahrzeug:1").zustand).toBe("offen");
    expect(finde(m({ versicherungen: [{ id: "v", fahrzeugId: "1", bis: "2026-12-01" }] }), "fahrzeug:1").grund).toMatch(/Versicherung/);
  });
  it("une panne avance d'un pas à la fois ; à la Leitung, seule la Leitung décide", () => {
    const pa = (s, o, karte) => finde(m({ ereignisse: [{ id: "e1", typ: "panne", fahrzeugId: "3", panneStatus: s, createdAt: "2026-12-19T08:00:00Z", meldungMaId: "m2", beschreibung: "geheim", kosten: 5 }, { id: "b", typ: "bussgeld", fahrzeugId: "1" }] }, karte === undefined ? {} : { karte }, o), "panne:e1");
    const AN = { [GF11_REPARATUR_FREIGABE_SCHALTER]: "an" };
    expect(PANNE_STATUS).toEqual(["gemeldet", "geschaetzt", "an_leitung", "erledigt"]);
    expect(pa("gemeldet").gesten.map((x) => x.name)).toEqual(["Kosten schätzen"]);
    expect(pa("geschaetzt").gesten.map((x) => x.name)).toEqual(["Rechnung an die Leitung senden"]);
    expect(pa("an_leitung", {}, AN)).toMatchObject({ gesten: [], verantwortlich: "Leitung" });
    expect(gesten(pa("an_leitung", { profil: "chefin" }, AN))).toEqual(["fuhrpark.reparaturFreigeben"]);
    expect(pa("an_leitung", {}, {}).gesten.map((x) => x.name)).toEqual(["Panne als erledigt eintragen"]);
    expect(pa("erledigt")).toBeUndefined();
    expect(pa("gemeldet").grund).toContain("seit 3 Tagen");
  });
  it("Anfrage : attribuer seulement s'il y a un véhicule libre", () => {
    const a = [{ id: "a1", maId: "m2", maName: "Bert Beispiel", grund: "geheim", status: "offen", createdAt: "2026-12-22T06:00:00Z" }, { id: "a2", maId: "m1", status: "erledigt" }];
    expect(gesten(finde(m({ fahrzeugAnfragen: a }), "anfrage:a1"))).toEqual(["fuhrpark.anfrageZuordnen", "fuhrpark.fahrzeugAnfrageErledigen"]);
    const voll = m({ fahrzeugAnfragen: a, fahrzeuge: [f("1", { mitarbeiterId: "m1" })] });
    expect(gesten(finde(voll, "anfrage:a1"))).toEqual(["fuhrpark.fahrzeugAnfrageErledigen"]);
    expect(finde(voll, "anfrage:a2")).toBeUndefined(); expect(JSON.stringify(voll)).not.toMatch(/geheim/);
  });
  it("rien lu, une partie manquante, sans droit, sans profil, un Mitarbeiter", () => {
    const leer = modell({ ...O }); haeltVertrag(leer);
    expect(leer.objekte).toEqual([]); expect(leer.nichtGelesen).toEqual(["Fahrzeuge, Zuordnungen und Pannen", "Schichten im Wochenplan", "Mitarbeiter"]);
    expect(m({ protokolle: undefined }).nichtGelesen).toContain("Übernahme-Protokolle");
    expect(finde(m({ protokolle: undefined }), "fahrzeug:1").zustand).toBe("ok");
    expect(modell({ gelesen: Q(), ...O, rechte: ["fuel"] }).verweigert).toBe(true);
    expect(JSON.stringify(m({}, {}, { profil: null }))).not.toMatch(/Anna M|Bert B/);
    const ich = m({}, {}, { profil: "mitarbeiter", selbst: "m1" });
    expect(ich.objekte.map((o) => o.id)).toEqual(["fahrzeug:1", "bestand:fahrzeug", "bestand:kfzkosten"]); expect(ich.objekte[0].gesten).toEqual([]);
  });
});
