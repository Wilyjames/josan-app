// ============================================================
//  R355 · 29.10.2026 — K3-FIX-BUERO (B) : FICHE ZUERST, FRIST MIT MELDUNG
//  (Staging eb0bc4953, R7 frischer Kontext : master legt mit Lohnfeldern an,
//  das Formular bleibt offen, keine Meldung, keine Fiche ; Koordinator #20
//  6486966642). Wieder die Reihenfolge von 3.5.4.1 : die Fiche zuerst, dann
//  die Konditionen. Scheitern sie oder antworten sie nicht, bleibt die Fiche
//  und die Meldung sagt « Fiche angelegt, Lohnsatz nicht gespeichert: … ».
//  Antwortet die Fiche nicht, kommt nach der Frist eine Meldung statt stillem
//  Warten. Die Vorprüfung (geschlossener Monat) bleibt VOR der Fiche.
//  Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { konditionenAnwenden } from "../../modules/lohn/konditionen.js";
import * as BP from "../../modules/lohn/bueroPersonal.js";
import { bueroRepository } from "../../modules/lohn/buero.js";
import { lohnRepository } from "../../modules/lohn/repository.js";

const ZU = (...m) => Object.fromEntries(m.map((x) => [x, { status: "geschlossen" }]));
const K = { modus: "stunden", stundenlohn: "20", stundenTag: "8" };
const FELDER = { name: "Olga Office", eintritt: "2026-10-01" };   // wie R7 : Eintritt im geschlossenen Oktober
let sd; let reihenfolge;
const mutiere = async (mut) => { reihenfolge.push("fiche"); sd = mut(sd); return true; };
const nie = () => new Promise(() => {});
const anlegen = (extra = {}) => BP.bueroPersonAnlegen({ sd, id: "o9", felder: FELDER, k: K, mutiere, drole: "master", akteur: "Test", ...extra });
const grundloehne = () => (MEM["state:lohnkonditionen"] || []).filter((k) => k && k.art === "grundlohn" && k.mitarbeiterId === "o9");

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
  MEM["state:monatsabschluss"] = ZU("2026-10");
  sd = { mitarbeiter: [] }; reihenfolge = [];
  setVerlaufAkteur({ name: "Test", drole: "master" }); konditionenAnwenden([]);
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); setVerlaufAkteur(null); konditionenAnwenden([]); });

describe("K3-FIX-BUERO (B) : die Fiche zuerst", () => {
  it("Normalfall master, Eintritt im geschlossenen Oktober : Fiche VOR dem Grundlohn, Grundlohn 20 € ab 01.11., kein Hinweis", async () => {
    const tuer = lohnRepository.konditionenSetzen.bind(lohnRepository);
    vi.spyOn(lohnRepository, "konditionenSetzen").mockImplementation((a) => { reihenfolge.push("grundlohn"); return tuer(a); });
    const r = await anlegen();
    expect(r, r.fehler).toMatchObject({ ok: true, hinweis: "" });
    expect(reihenfolge).toEqual(["fiche", "grundlohn"]);
    expect(grundloehne().map((k) => [k.wert, k.gueltigAb])).toEqual([[20, "2026-11-01"]]);
    expect((await bueroRepository.konfigListe()).o9).toMatchObject({ modus: "stunden", stundenTag: 8 });
  });
  it("die Konditionen scheitern → die Fiche bleibt, Meldung « Fiche angelegt, Lohnsatz nicht gespeichert: … »", async () => {
    vi.spyOn(lohnRepository, "konditionenSetzen").mockRejectedValue(new Error("Kollision: state:lohnkonditionen"));
    const r = await anlegen();
    expect(r.ok).toBe(true);
    expect(r.hinweis).toBe(`${BP.BUERO_LOHNSATZ_FEHLT} Kollision: state:lohnkonditionen`);
    expect(sd.mitarbeiter.map((m) => m.id)).toEqual(["o9"]);
    expect(grundloehne()).toEqual([]);
  });
  it("die Vorprüfung sagt Nein → nichts geschrieben (der geschlossene Monat bleibt unberührt)", async () => {
    const r = await anlegen({ k: { ...K, stundenlohn: "abc" } });
    expect(r.ok).toBe(false);
    expect(reihenfolge).toEqual([]);
  });
});

describe("K3-FIX-BUERO (B) : Frist mit Meldung statt stillem Warten", () => {
  it("die Grundlohn-Tür antwortet nie → nach der Frist : Fiche steht, Meldung nennt « keine Antwort in 20 s »", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.spyOn(lohnRepository, "konditionenSetzen").mockImplementation(nie);
    const p = anlegen();
    await vi.advanceTimersByTimeAsync(BP.BUERO_FRIST_MS + 50);
    const r = await p;
    expect(r.ok).toBe(true);
    expect(r.hinweis).toBe(`${BP.BUERO_LOHNSATZ_FEHLT} keine Antwort in 20 s`);
    expect(sd.mitarbeiter.map((m) => m.id)).toEqual(["o9"]);
  });
  it("die Stammdaten-Tür antwortet nie → nach der Frist ok:false mit Meldung, keine Konditionen geschrieben", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const p = anlegen({ mutiere: () => { reihenfolge.push("fiche"); return nie(); } });
    await vi.advanceTimersByTimeAsync(BP.BUERO_FRIST_MS + 50);
    const r = await p;
    expect(r).toMatchObject({ ok: false, fehler: BP.BUERO_FICHE_FRIST });
    expect(grundloehne()).toEqual([]);
    expect((await bueroRepository.konfigListe()).o9).toBeUndefined();
  });
  it("bueroMitFrist : ein schneller Schritt kommt durch, ohne Timer-Rest", async () => {
    await expect(BP.bueroMitFrist(Promise.resolve(7), "zu spät", 10)).resolves.toBe(7);
    await expect(BP.bueroMitFrist(nie(), "zu spät", 10)).rejects.toThrow("zu spät");
  });
});
