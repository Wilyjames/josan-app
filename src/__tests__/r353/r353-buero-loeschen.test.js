// ============================================================
//  R353 · 28.10.2026 — BÜRO-PERSONAL : (b) LÖSCHEN, WEICH UND
//  WIEDERHERSTELLBAR (Inhaber ~15:05Z, Koordinator #25 6472578437 ; Ziel 3.5.4).
//  (c) « Name ändern » liegt bei EXT-23 (Koordinator #20 6473188838).
//
//  Rot ohne Fix : keine Lösch-Geste, keine Marke, Büro-Lohn rechnet weiter.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../lib/verlauf.js";
import { ROLLEN_DEF } from "../../lib/roles.js";
import * as BP from "../../modules/lohn/bueroPersonal.js";
import { bueroLohnMonat, bueroDatevZeilen } from "../../modules/lohn/buero.js";

const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ROLLEN16 = ["master", ...Object.keys(ROLLEN_DEF), "mitarbeiter"];

const OLGA = { id: "o1", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-09-01", eintritt: "2026-09-01", datevPersonalnr: "205", tel: "", start: "" };
const LENA = { id: "k1", name: "Lena Lohn", kontoId: "lohn@josan.de", einsatzbereich: "buero", einsatzbereichAb: "2026-09-01", eintritt: "2026-09-01", datevPersonalnr: "411", tel: "", start: "" };
const BAU = { id: "b1", name: "Bruno Bau", datevPersonalnr: "101" };
const VERZ = Object.freeze({
  "lohn@josan.de": Object.freeze({ email: "lohn@josan.de", drole: "lohn", name: "Lena Lohn" }),
  "verwaltung@josan.de": Object.freeze({ email: "verwaltung@josan.de", drole: "verwaltung", name: "Vera Verwaltung" }),
});
const VERZ_TEXT = JSON.stringify(VERZ);
const KONFIG = { o1: { modus: "fix", fixgehalt: 3000 }, k1: { modus: "fix", fixgehalt: 2900 } };
const EINTRAEGE = ["2026-09-10", "2026-10-05", "2026-10-20", "2026-11-03"].map((datum, i) =>
  ({ id: "e" + i, maId: "o1", datum, stunden: 8, geprueft: true }));

let sd;
const mutiere = async (mut) => { sd = mut(sd); return true; };
const zeileVon = (s, pred, opts) => BP.bueroPersonalListe(s, VERZ, opts).find(pred);

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  sd = { mitarbeiter: [{ ...BAU }, { ...OLGA }, { ...LENA }], loehne: { o1: { std: 20 } } };
});
afterEach(() => setVerlaufAkteur(null));

describe("(b) Löschen — weich, mit Grund, ab dem Löschmonat", () => {
  const monate = ["2026-09", "2026-10", "2026-11"];
  const lohnJe = (s) => Object.fromEntries(monate.map((m) => [m, JSON.stringify(bueroLohnMonat(EINTRAEGE, s, m, KONFIG))]));

  it("Fiche ohne Konto : weg aus Liste und Büro-Lohn ab Oktober, September bytegleich ; die Fiche bleibt mit ihrer Marke", async () => {
    setVerlaufAkteur({ name: "Lena Lohn", drole: "lohn" });
    const vorher = lohnJe(sd);
    const anzahl = sd.mitarbeiter.length;
    const r = await BP.bueroPersonLoeschen({ sd, zeile: zeileVon(sd, (x) => x.fiche && x.fiche.id === "o1"),
      grund: "Doppelt angelegt", mutiere, drole: "lohn", akteur: "Lena Lohn", am: "2026-10-15" });
    expect(r.ok).toBe(true);
    expect(sd.mitarbeiter.length).toBe(anzahl);   // nichts entfernt (Schrumpf-Wache unberührt)
    expect(sd.mitarbeiter.find((m) => m.id === "o1").geloescht).toEqual({ von: "Lena Lohn", rolle: "lohn", am: "2026-10-15", grund: "Doppelt angelegt" });
    expect(zeileVon(sd, (x) => x.fiche && x.fiche.id === "o1")).toBeUndefined();
    expect(zeileVon(sd, (x) => x.fiche && x.fiche.id === "o1", { mitGeloeschten: true })).toMatchObject({ geloescht: true });
    const nachher = lohnJe(sd);
    expect(nachher["2026-09"]).toBe(vorher["2026-09"]);
    expect(JSON.parse(vorher["2026-10"]).o1).toBeTruthy();
    expect(JSON.parse(nachher["2026-10"]).o1).toBeUndefined();
    expect(JSON.parse(nachher["2026-11"]).o1).toBeUndefined();
    expect(bueroDatevZeilen(JSON.parse(nachher["2026-10"]), sd, "2026-10").some((z) => z.personalnr === "205")).toBe(false);
    expect((await verlaufListe("stammdaten")).find((e) => e.aktion === BP.BUERO_GELOESCHT && e.ref === "o1"))
      .toMatchObject({ details: expect.objectContaining({ grund: "Doppelt angelegt", rolle: "lohn" }) });
  });

  it("der Grund ist Pflicht : ohne Grund nichts geschrieben", async () => {
    const vor = JSON.stringify(sd);
    for (const grund of ["", "  ", null]) {
      const r = await BP.bueroPersonLoeschen({ sd, zeile: zeileVon(sd, (x) => x.fiche && x.fiche.id === "o1"), grund, mutiere, drole: "chefin", akteur: "GF" });
      expect(r).toMatchObject({ ok: false, fehler: BP.LOESCH_GRUND_FEHLT });
    }
    expect(JSON.stringify(sd)).toBe(vor);
  });

  it("Dispo-Profil OHNE Fiche : es entsteht nur die Büro-Fiche mit der Marke — Konto/Profil unverändert, die Person nicht mehr im Büro", async () => {
    const z = zeileVon(sd, (x) => x.kontoId === "verwaltung@josan.de");
    expect(z.fiche).toBeNull();
    const r = await BP.bueroPersonLoeschen({ sd, zeile: z, grund: "Kein Büro-Lohn", mutiere, drole: "chefin", akteur: "GF", id: "v9", am: "2026-11-02" });
    expect(r.ok).toBe(true);
    expect(sd.mitarbeiter.find((m) => m.id === "v9")).toMatchObject({ kontoId: "verwaltung@josan.de", einsatzbereich: "buero", geloescht: { grund: "Kein Büro-Lohn" } });
    expect(JSON.stringify(VERZ)).toBe(VERZ_TEXT);
    expect(BP.bueroPersonalListe(sd, VERZ).some((x) => x.kontoId === "verwaltung@josan.de")).toBe(false);
    expect(BP.bueroPersonalListe(sd, VERZ, { mitGeloeschten: true }).filter((x) => x.kontoId === "verwaltung@josan.de")).toHaveLength(1);
  });

  it("Dispo-Profil MIT Fiche : die Marke an seiner Fiche, das Profil bleibt", async () => {
    const r = await BP.bueroPersonLoeschen({ sd, zeile: zeileVon(sd, (x) => x.kontoId === "lohn@josan.de"), grund: "Ausgeschieden", mutiere, drole: "verwaltung", akteur: "Vera" });
    expect(r.ok).toBe(true);
    expect(sd.mitarbeiter.find((m) => m.id === "k1").geloescht).toMatchObject({ rolle: "verwaltung", grund: "Ausgeschieden" });
    expect(BP.bueroPersonalListe(sd, VERZ).some((x) => x.kontoId === "lohn@josan.de")).toBe(false);
    expect(JSON.stringify(VERZ)).toBe(VERZ_TEXT);
  });

  it("Wiederherstellen (master/chefin) : die Fiche ist bytegleich wie vor dem Löschen, Liste und Büro-Lohn wie vorher ; lohn/verwaltung nicht", async () => {
    const vorFiche = JSON.stringify(sd.mitarbeiter.find((m) => m.id === "o1"));
    const vorListe = JSON.stringify(BP.bueroPersonalListe(sd, VERZ));
    const vorLohn = lohnJe(sd);
    await BP.bueroPersonLoeschen({ sd, zeile: zeileVon(sd, (x) => x.fiche && x.fiche.id === "o1"), grund: "Versehen", mutiere, drole: "lohn", akteur: "Lena", am: "2026-10-15" });
    for (const drole of ["lohn", "verwaltung"]) {
      const r = await BP.bueroPersonWiederherstellen({ sd, maId: "o1", mutiere, drole });
      expect(r, drole).toMatchObject({ ok: false, fehler: BP.WIEDERHERSTELLEN_RECHT_FEHLT });
    }
    const r = await BP.bueroPersonWiederherstellen({ sd, maId: "o1", mutiere, drole: "chefin" });
    expect(r.ok).toBe(true);
    expect(JSON.stringify(sd.mitarbeiter.find((m) => m.id === "o1"))).toBe(vorFiche);
    expect(JSON.stringify(BP.bueroPersonalListe(sd, VERZ))).toBe(vorListe);
    expect(lohnJe(sd)).toEqual(vorLohn);
    expect((await verlaufListe("stammdaten")).some((e) => e.aktion === BP.BUERO_WIEDERHERGESTELLT && e.ref === "o1")).toBe(true);
  });

  it("16 Rollen : löschen = wer die Büro-Fiche auf dem Schirm ändern darf ; wiederherstellen = master, chefin", () => {
    const tab = Object.fromEntries(ROLLEN16.map((r) => [r, [BP.darfBueroLoeschen(r, OLGA), BP.darfBueroLoeschen(r, null), BP.darfBueroWiederherstellen(r, OLGA)]]));
    const soll = Object.fromEntries(ROLLEN16.map((r) => [r, [false, false, false]]));
    Object.assign(soll, { master: [true, true, true], chefin: [true, true, true], lohn: [true, true, false], verwaltung: [true, true, false] });
    expect(tab).toEqual(soll);
    // dieselbe Rechtequelle wie Anlegen/Ändern — nichts erfunden
    for (const r of ROLLEN16) expect(BP.darfBueroLoeschen(r, OLGA), r).toBe(BP.siehtBueroPersonal(r) && BP.darfFicheAendern(r, OLGA));
  });

  it("schon gelöscht : kein zweites Löschen ; eine Baustellen-Fiche kann lohn nicht löschen", async () => {
    await BP.bueroPersonLoeschen({ sd, zeile: zeileVon(sd, (x) => x.fiche && x.fiche.id === "o1"), grund: "x", mutiere, drole: "chefin", akteur: "GF" });
    const z = zeileVon(sd, (x) => x.fiche && x.fiche.id === "o1", { mitGeloeschten: true });
    expect((await BP.bueroPersonLoeschen({ sd, zeile: z, grund: "y", mutiere, drole: "chefin", akteur: "GF" })).ok).toBe(false);
    expect(BP.darfBueroLoeschen("lohn", BAU)).toBe(false);
  });

  it("der Schirm : Knopf « Löschen », Pflicht-Grund, « Gelöschte anzeigen », « Wiederherstellen »", () => {
    const s = src("../../modules/lohn/components/BueroPersonal.jsx");
    expect(s).toContain('tt("Löschen")');
    expect(s).toMatch(/disabled=\{laeuft \|\| !loeschGrund\.trim\(\)\}/);
    expect(s).toContain('tt("Gelöschte anzeigen")');
    expect(s).toContain('tt("Wiederherstellen")');
  });
});
