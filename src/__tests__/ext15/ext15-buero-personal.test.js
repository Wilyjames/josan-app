// ============================================================
//  28.10.2026 · EXT-15 · BÜRO-PERSONAL (Koordinator, Vollmacht des Inhabers).
//
//  Inhaber 28.10 : « créer un Mitarbeiter-Stammdaten uniquement pour les
//  mitarbeiter qui travaillent au bureau. Ils n'ont pas nécessairement besoin
//  de compte dans l'app … mais tout le Lohn du personnel du bureau doit être
//  abgerechnet dans l'app. »
//
//  Rot ohne Fix (je Block) :
//   ① Büro-MA anlegen ohne Konto → Lohn › Büro rechnet ihn ab, Nachweis Büro
//      und DATEV-Zeile mit SEINER PNr. (vorher : keine Büro-Fiche, kein Feld) ;
//   ② Büro-MA fehlt in Wochenplan-Auswahl, Ersatz/Assistent, Fahrgemeinschaft,
//      Unterkunft, Schichttausch, Baustellen-Lohn (vorher : alle Fichen) ;
//      Heute/LN/Kraftstoff sind einsatzbasiert — Regression, kein Befund ;
//   ③ Umstellung → Verlauf `einsatzbereich_geaendert`, im geschlossenen
//      Lohnmonat (Baustelle ODER Büro) abgewiesen, ohne eine Schreibung ;
//   ④ 16 Rollen : wer sieht, wer legt an, wer setzt Konditionen ;
//   ⑤ Hinweis « als Büro-Personal führen? » — nur ein Hinweis.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../lib/verlauf.js";
import { ROLLEN_DEF } from "../../lib/roles.js";
import {
  einsatzbereich, istBuero, baustellenPersonal, baustellenAuswahl, bueroPersonal,
  einsatzbereichUmstellen, bueroHinweisKandidaten, EINSATZBEREICH_AKTION,
} from "../../lib/einsatzbereich.js";
import {
  bueroPersonAnlegen, einsatzbereichSetzen, siehtBueroPersonal, darfBueroFiche,
  darfBueroKonditionen, bueroFicheFehler, BUERO_PERSONAL_ROLLEN,
} from "../../modules/lohn/bueroPersonal.js";
import { bueroRepository, bueroLohnMonat, bueroDatevZeilen, bueroCsvDatev, BUERO_ABSCHLUSS_KEY } from "../../modules/lohn/buero.js";
import { lohnRepository } from "../../modules/lohn/repository.js";
import { kategorienAusDaten, nachweisMonat } from "../../modules/lohn/nachweis.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { kategorienJeMaBauer } from "../../modules/lohn/components/LohnBereich.jsx";
import { namenEintraege, namenAufloesen } from "../../modules/einsatzsteuerung/namen.js";
import { ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";
import { datevPnrPrueflisteBuero } from "../../lib/datevPersonalnr.js";

const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

const BAU = { id: "b1", name: "Bruno Bau", datevPersonalnr: "101", vertrag: "vollzeit" };
let sd;
const mutiere = async (mut) => { sd = mut(sd); return true; };

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  sd = { mitarbeiter: [{ ...BAU }], loehne: { b1: { std: 18 } } };
});
afterEach(() => { setVerlaufAkteur(null); vi.restoreAllMocks(); });

describe("① Büro-MA anlegen OHNE Konto → in Lohn › Büro abrechenbar", () => {
  it("Fixgehalt : Fiche ohne Konto, Büro-Abrechnung, Nachweis Büro, DATEV-Zeile mit seiner PNr.", async () => {
    const r = await bueroPersonAnlegen({ sd, id: "o1", drole: "chefin", akteur: "GF", mutiere,
      felder: { name: "Erika Office", eintritt: "2026-10-01", datevPersonalnr: "205", urlaubTage: 28 },
      k: { modus: "fix", fixgehalt: "3100", stundenTag: "8" } });
    expect(r.ok).toBe(true);
    const m = sd.mitarbeiter.find((x) => x.id === "o1");
    expect(m).toMatchObject({ name: "Erika Office", einsatzbereich: "buero", eintritt: "2026-10-01",
      datevPersonalnr: "205", urlaubTage: 28 });
    expect(m.email).toBeUndefined();   // kein Konto nötig
    expect(m.pin).toBeUndefined();
    expect((await verlaufListe("stammdaten")).some((e) => e.aktion === "mitarbeiter_angelegt" && e.ref === "o1")).toBe(true);

    // Stunden « nach Vertrag » über die bestehende Tür, validiert.
    for (const datum of ["2026-10-01", "2026-10-02"]) {
      const e = await bueroRepository.eintragen({ maId: "o1", datum, stunden: 8, akteur: "GF", quelle: "nach_vertrag" });
      await bueroRepository.pruefen(e.id, "GF");
    }
    const eintraege = await bueroRepository.liste();
    const konfig = await bueroRepository.konfigListe();
    expect(konfig.o1).toMatchObject({ modus: "fix", fixgehalt: 3100, stundenTag: 8 });
    const lohn = bueroLohnMonat(eintraege, sd, "2026-10", konfig);
    expect(lohn.o1).toMatchObject({ betrag: 3100, fix: true, stunden: 16 });

    const zeilen = bueroDatevZeilen(lohn, sd, "2026-10");
    expect(zeilen).toEqual([expect.objectContaining({ personalnr: "205", name: "Erika Office", lohnart: 1011, betrag: 3100 })]);
    expect(datevPnrPrueflisteBuero ? datevPnrPrueflisteBuero(lohn, sd) : []).toEqual([]);
    const csv = bueroCsvDatev(lohn, sd, "2026-10");
    expect(csv.split(/\r?\n/)[1].split(";")[0]).toBe("205");

    const kats = kategorienAusDaten({ monat: "2026-10", ma: m, buero: eintraege, sd });
    expect(kats.filter((k) => k.kuerzel === "Büro").map((k) => k.datum)).toEqual(["2026-10-01", "2026-10-02"]);
    const nw = nachweisMonat({ monat: "2026-10", name: "Erika Office", sd, kategorien: kats, sollStunden: 168 });
    expect(JSON.stringify(nw)).toContain("2026-10-01");
  });

  it("Stundenlohn : datierte Kondition « grundlohn » ab Eintritt — Stunden × Satz", async () => {
    const r = await bueroPersonAnlegen({ sd, id: "o2", drole: "chefin", akteur: "GF", mutiere,
      felder: { name: "Olga Office", eintritt: "2026-10-01", datevPersonalnr: "206" },
      k: { modus: "stunden", stundenlohn: "19,50", stundenWoche: "20" } });
    expect(r.ok).toBe(true);
    await lohnRepository.konditionen();   // die Lesung legt die Versionen an den Lohn-Motor (E2b)
    const e = await bueroRepository.eintragen({ maId: "o2", datum: "2026-10-05", stunden: 8, akteur: "GF" });
    await bueroRepository.pruefen(e.id, "GF");
    const lohn = bueroLohnMonat(await bueroRepository.liste(), sd, "2026-10", await bueroRepository.konfigListe());
    expect(lohn.o2).toMatchObject({ stunden: 8, betrag: 156, fix: false });
    expect(bueroDatevZeilen(lohn, sd, "2026-10")[0]).toMatchObject({ personalnr: "206", lohnart: 1010 });
  });

  it("DATEV-PNr. : gleiche Prüfung wie EXT-06b — doppelt oder ungültig, und NICHTS wird geschrieben", async () => {
    const vorher = JSON.stringify(sd);
    const doppelt = await bueroPersonAnlegen({ sd, id: "o3", drole: "chefin", mutiere, felder: { name: "X", datevPersonalnr: "101" } });
    expect(doppelt.ok).toBe(false);
    expect(doppelt.fehler).toContain("Bruno Bau");
    expect(bueroFicheFehler(sd, "o3", { name: "X", datevPersonalnr: "123456" })).toBeTruthy();
    expect(bueroFicheFehler(sd, "o3", { name: "X", eintritt: "2026-10-10", austritt: "2026-10-01" })).toBeTruthy();
    expect(bueroFicheFehler(sd, "o3", { name: "" })).toBeTruthy();
    expect(JSON.stringify(sd)).toBe(vorher);
  });
});

describe("② Büro-Personal fehlt in den Baustellen-Abläufen — bestehende Einträge bleiben", () => {
  const mitBuero = () => ({ ...sd, mitarbeiter: [...sd.mitarbeiter,
    { id: "o1", name: "Erika Office", einsatzbereich: "buero", vertrag: "vollzeit" }] });

  it("Feld : fehlt = baustelle (wie heute), nur « buero » zählt", () => {
    expect(einsatzbereich({})).toBe("baustelle");
    expect(einsatzbereich({ einsatzbereich: "irgendwas" })).toBe("baustelle");
    expect(istBuero({ einsatzbereich: "buero" })).toBe(true);
    const liste = sd.mitarbeiter;
    expect(baustellenPersonal(liste)).toBe(liste);   // ohne Büro : dieselbe Liste, heute ändert sich nichts
    const s2 = mitBuero();
    expect(baustellenPersonal(s2.mitarbeiter)).toBe(baustellenPersonal(s2.mitarbeiter));   // stabile Identität
    expect(bueroPersonal(s2.mitarbeiter).map((m) => m.id)).toEqual(["o1"]);
    expect(baustellenAuswahl(s2.mitarbeiter, "o1").map((m) => m.id)).toEqual(["b1", "o1"]);   // schon gewählt : bleibt
  });

  it("Wochenplan-Auswahl : Vorschläge ohne Büro ; ein Name in einer Zelle löst weiter auf", () => {
    const s2 = mitBuero();
    expect(namenEintraege(s2).map((e) => e.maId)).toEqual(["b1"]);
    expect(namenAufloesen(s2, "Erika Office").eindeutig).toMatchObject({ maId: "o1" });
  });

  it("Baustellen-Lohn : Urlaub des Büro-MA öffnet KEINE Zeile im Lohn-Monat", () => {
    const s2 = mitBuero();
    const antraege = [{ typ: "urlaub", status: "genehmigt", name: "Erika Office", mitarbeiterId: "o1", von: "2026-10-05", bis: "2026-10-06" },
      { typ: "urlaub", status: "genehmigt", name: "Bruno Bau", mitarbeiterId: "b1", von: "2026-10-07", bis: "2026-10-07" }];
    const kats = kategorienJeMaBauer({ antraege, verwaltung: {}, sd: s2, einsaetze: [] })("2026-10");
    const res = berechneLohnMonat({ einsaetze: [], sd: s2, konfig: {}, monat: "2026-10", kategorienJeMa: kats });
    const namen = res.rows.map((r) => r.name);
    expect(namen).not.toContain("Erika Office");
    expect(namen).toContain("Bruno Bau");   // die Baustelle bleibt, wie sie war
  });

  it("Schirme : jede Baustellen-Auswahl geht durch den Filter (Quelltext)", () => {
    const app = src("../../legacy/App.jsx");
    expect(app).toContain("const maNames=baustellenPersonal(data.stammdaten.mitarbeiter)");
    expect(app).toContain("const ersatz=dd?baustellenPersonal(data.stammdaten.mitarbeiter||[])");
    expect(app).toContain("for(const ma of baustellenPersonal(sd.mitarbeiter||[])){");
    expect(src("../../lib/planungsAssistent.js")).toContain("baustellenPersonal(sd.mitarbeiter || [])");
    expect(src("../../lib/assistent/faktenraum.js")).toContain("!istBuero(m)");
    const fg = src("../../modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx");
    expect(fg).toContain("mitarbeiter: baustellenPersonal(mitarbeiter)");
    expect(fg).toContain("baustellenAuswahl(mitarbeiter, bearbeiten.fahrerId)");
    expect(fg).not.toMatch(/\{mitarbeiter\.map\(\(m\) => <option/);
    expect(src("../../modules/unterkunft/components/UnterkunftBereich.jsx")).toContain("mitarbeiterNamen={baustellenPersonal(");
    expect(src("../../modules/unterkunft/components/UnterkunftHaeuser.jsx")).toContain("baustellenPersonal(mitarbeiter).map((m) => <option");
    expect(src("../../modules/antraege/components/MaSonstigeAntraege.jsx")).toContain("baustellenPersonal(mitarbeiter || []).filter((m) => m.id !== me.id)");
    expect(src("../../modules/dokumentation/repository.js")).toContain("baustellenPersonal(sd.mitarbeiter || [])");
  });

  it("Heute / LN / Kraftstoff : einsatzbasiert — ohne Einsatz erscheint der Büro-MA nicht (Regression)", () => {
    const app = src("../../legacy/App.jsx");
    // « HEUTE IM EINSATZ » listet `heute` — die Einsätze des Tages, nie die Fichen.
    expect(app).toMatch(/heute\.length\?heute\.map\(\(e,i\)=>/);
    expect(src("../../modules/kraftstoff/components/KraftstoffLeitstand.jsx")).not.toMatch(/mitarbeiter\.map\(/);
  });
});

describe("③ Umstellung Baustelle ↔ Büro : Verlauf, Sperre im geschlossenen Monat", () => {
  it("offener Monat : Umstellung schreibt Fiche + Verlauf `einsatzbereich_geaendert`", async () => {
    const r = await einsatzbereichSetzen({ sd, maId: "b1", ziel: "buero", ab: "2026-11-01", mutiere, drole: "verwaltung" });
    expect(r).toMatchObject({ ok: true, vorher: "baustelle", nachher: "buero" });
    expect(sd.mitarbeiter[0]).toMatchObject({ einsatzbereich: "buero", einsatzbereichAb: "2026-11-01" });
    const v = (await verlaufListe("stammdaten")).find((e) => e.aktion === EINSATZBEREICH_AKTION);
    expect(v).toMatchObject({ ref: "b1", vorher: "baustelle", nachher: "buero" });
  });

  for (const [art, key, wert] of [
    ["Baustelle (Monatsabschluss)", ABSCHLUSS_KEY, { "2026-10": { status: "geschlossen" } }],
    ["Büro (Büro-Abschluss)", BUERO_ABSCHLUSS_KEY, { "2026-10": { status: "geschlossen" } }],
  ]) {
    it(`geschlossener Lohnmonat ${art} : abgewiesen, benannt, nichts geschrieben`, async () => {
      MEM[key] = wert;
      const vorher = JSON.stringify(sd);
      const r = await einsatzbereichSetzen({ sd, maId: "b1", ziel: "buero", ab: "2026-10-15", mutiere, drole: "chefin" });
      expect(r.ok).toBe(false);
      expect(r.fehler).toContain("2026-10");
      expect(JSON.stringify(sd)).toBe(vorher);
      expect((await verlaufListe("stammdaten")).some((e) => e.aktion === EINSATZBEREICH_AKTION)).toBe(false);
      // Ein « ab » VOR dem geschlossenen Monat ändert ihn auch : ebenfalls gesperrt.
      expect(einsatzbereichUmstellen(sd, "b1", "buero", { ab: "2026-09-20", geschlossene: ["2026-10"] }).ok).toBe(false);
      // Danach : frei.
      expect(einsatzbereichUmstellen(sd, "b1", "buero", { ab: "2026-11-01", geschlossene: ["2026-10"] }).ok).toBe(true);
    });
  }

  it("ohne Stammdaten-Recht (lohn) : abgewiesen, benannt", async () => {
    const r = await einsatzbereichSetzen({ sd, maId: "b1", ziel: "buero", ab: "2026-11-01", mutiere, drole: "lohn" });
    expect(r.ok).toBe(false);
    expect(r.fehler).toContain("mitarbeiter.write");
    expect(sd.mitarbeiter[0].einsatzbereich).toBeUndefined();
  });
});

describe("④ 16 Rollen : sehen / Fiche anlegen / Konditionen", () => {
  const ROLLEN = ["master", ...Object.keys(ROLLEN_DEF), "mitarbeiter"];
  it("die Liste hat 16 Rollen", () => { expect(ROLLEN.length).toBe(16); });
  it("Matrix — keine neue Rechte-Zeile : Sicht nach Entscheid 2, Fiche = mitarbeiter.write, Konditionen = buero + Stundensätze", () => {
    const tafel = Object.fromEntries(ROLLEN.map((r) => [r,
      [siehtBueroPersonal(r), siehtBueroPersonal(r) && darfBueroFiche(r), siehtBueroPersonal(r) && darfBueroKonditionen(r)]]));
    expect(tafel).toEqual({
      master: [true, true, true], chefin: [true, true, true],
      lohn: [true, false, true], verwaltung: [true, true, false],
      teamleiter: [false, false, false], einsatzleiter: [false, false, false], statistiker: [false, false, false],
      kraftstoff: [false, false, false], fuhrpark: [false, false, false], material: [false, false, false],
      lnb: [false, false, false], projektmanager: [false, false, false], unterkunft: [false, false, false],
      fahrgemeinschaft: [false, false, false], qm: [false, false, false], mitarbeiter: [false, false, false],
    });
    expect(BUERO_PERSONAL_ROLLEN).toEqual(["master", "chefin", "lohn", "verwaltung"]);
  });
  it("lohn ohne Fiche-Recht : Anlegen abgewiesen, NICHTS geschrieben", async () => {
    const vorher = JSON.stringify(sd);
    const r = await bueroPersonAnlegen({ sd, id: "o9", drole: "lohn", mutiere, felder: { name: "Neu" } });
    expect(r.ok).toBe(false);
    expect(JSON.stringify(sd)).toBe(vorher);
  });
  it("verwaltung : Fiche ja, Konditionen nein — die Hälfte bleibt ungeschrieben und wird benannt", async () => {
    const r = await bueroPersonAnlegen({ sd, id: "o8", drole: "verwaltung", mutiere,
      felder: { name: "Vera Verwaltung" }, k: { modus: "fix", fixgehalt: "2000" } });
    expect(r.ok).toBe(true);
    expect(r.konditionen).toBe(null);
    expect(r.hinweis).toBeTruthy();
    expect((await bueroRepository.konfigListe()).o8).toBeUndefined();
  });
});

describe("⑤ Hinweis « als Büro-Personal führen? » — keine automatische Umstellung", () => {
  it("Baustellen-Fiche mit lebenden Büro-Einträgen → Kandidat ; Büro-Fiche und Papierkorb nicht", () => {
    const s2 = { mitarbeiter: [{ id: "b1", name: "A" }, { id: "b2", name: "B" }, { id: "o1", name: "C", einsatzbereich: "buero" }] };
    const e = [{ maId: "b1" }, { maId: "b2", geloescht: true }, { maId: "o1" }];
    expect(bueroHinweisKandidaten(s2, e).map((m) => m.id)).toEqual(["b1"]);
    expect(s2.mitarbeiter[0].einsatzbereich).toBeUndefined();
  });
});
