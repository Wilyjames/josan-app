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
  bueroPersonAnlegen, einsatzbereichSetzen, siehtBueroPersonal, darfBueroAnlegen, darfFicheAendern,
  darfEinsatzbereich, darfDatevPnr, darfBueroKonditionen, bueroFicheFehler, bueroFicheAendern, BUERO_PERSONAL_ROLLEN,
} from "../../modules/lohn/bueroPersonal.js";
import { bueroRepository, bueroLohnMonat, bueroDatevZeilen, bueroCsvDatev, BUERO_ABSCHLUSS_KEY } from "../../modules/lohn/buero.js";
import { lohnRepository } from "../../modules/lohn/repository.js";
import { kategorienAusDaten, nachweisMonat } from "../../modules/lohn/nachweis.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { kategorienJeMaBauer } from "../../modules/lohn/components/LohnBereich.jsx";
import { namenEintraege, namenAufloesen } from "../../modules/einsatzsteuerung/namen.js";
import { ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";
import { datevPnrPrueflisteBuero } from "../../lib/datevPersonalnr.js";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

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
      await bueroRepository.pruefen(e.id, "GF-Prüfer");   // QCM B6 : vier Augen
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
    await bueroRepository.pruefen(e.id, "GF-Prüfer");   // QCM B6 : vier Augen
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
    const app = quelle();
    expect(app).toContain("const maNames=baustellenPersonal(data.stammdaten.mitarbeiter)");
    expect(app).toContain("const ersatz=dd?baustellenPersonal(data.stammdaten.mitarbeiter||[])");
    // 04.11.2026 · AUD-D16-G5-012 : la carte des catégories de la sous-vue Lohn-Monat vient du module (une seule porte).
    expect(src("../../modules/lohn/lohnMonatQuelle.js")).toContain("for (const ma of monatsPersonal(sd, monat, einsaetze))");   // P7-LOHN (23.12.2026) : le même filtre, dans monatsPersonal
    expect(src("../../modules/lohn/ausgetretenePersonal.js")).toContain("export const monatsPersonal = (sd, monat, einsaetze) => [...baustellenPersonal((sd && sd.mitarbeiter) || []),");
    expect(src("../../lib/planungsAssistent.js")).toContain("baustellenPersonal(sd.mitarbeiter || [])");
    expect(src("../../lib/assistent/faktenraum.js")).toContain("!istBuero(m)");
    const fg = src("../../modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx");
    // 28.10 (angepasst) : die Auswahl filtert EINMAL am Kopf (audit-fg-10 verlangt `mitarbeiter.filter(...)` wörtlich).
    expect(fg).toContain("const mitarbeiter = baustellenPersonal(alleMitarbeiter);");
    expect(fg).toContain("baustellenAuswahl(alleMitarbeiter, bearbeiten.fahrerId)");
    expect(fg).not.toMatch(/\{alleMitarbeiter\.(map|filter)\(/);   // die volle Liste speist keine Auswahl
    expect(src("../../modules/unterkunft/components/UnterkunftBereich.jsx")).toContain("mitarbeiterNamen={baustellenPersonal(");
    expect(src("../../modules/unterkunft/components/UnterkunftHaeuser.jsx")).toContain("baustellenPersonal(mitarbeiter).map((m) => <option");
    expect(src("../../modules/antraege/components/MaSonstigeAntraege.jsx")).toContain("baustellenPersonal(mitarbeiter || []).filter((m) => m.id !== me.id)");
    // paie A1 (10.11.2026) : das Lohn-Buch rechnet durch das Rezept des Schirms (lohn/lohnMonatRezept.js) — der Filter steht dort, wo ihn der Schirm
    // hat (Kategorien : lohnMonatQuelle.js, oben ; AZK-Geld : azkAuszahlungMonat.js). Gleich streng : drei Stellen statt einer, und das Verhalten
    // (ein Büro-Mitarbeiter mit bezahltem Urlaub hat keine Zeile im Lohn-Buch) prüft dokumentation/__tests__/paie-a1-… ⑥.
    expect(src("../../modules/dokumentation/repository.js")).toContain("lohnMonatRechner({ einsaetze, sd, konfig, statusMap,");
    expect(src("../../modules/lohn/lohnMonatRezept.js")).toContain("const kategorienJeMaFuer = kategorienJeMaBauer({");
    expect(src("../../modules/lohn/azkAuszahlungMonat.js")).toContain("personal: baustellenPersonal((sd && sd.mitarbeiter) || [])");
  });

  it("Heute / LN / Kraftstoff : einsatzbasiert — ohne Einsatz erscheint der Büro-MA nicht (Regression)", () => {
    const app = quelle();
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

  it("lohn (ordre Proprietaire 28.10) stellt um ; ein Profil ohne Stammdaten- und Lohn-Recht nicht", async () => {
    expect((await einsatzbereichSetzen({ sd, maId: "b1", ziel: "buero", ab: "2026-11-01", mutiere, drole: "lohn" })).ok).toBe(true);
    const r = await einsatzbereichSetzen({ sd, maId: "b1", ziel: "baustelle", ab: "2026-11-01", mutiere, drole: "statistiker" });
    expect(r.ok).toBe(false);
    expect(r.fehler).toContain("mitarbeiter.write");
    expect(sd.mitarbeiter[0].einsatzbereich).toBe("buero");
  });
});

describe("④ 16 Rollen : sehen / Fiche anlegen / Konditionen", () => {
  const ROLLEN = ["master", ...Object.keys(ROLLEN_DEF), "mitarbeiter"];
  it("die Liste hat 16 Rollen", () => { expect(ROLLEN.length).toBe(16); });
  it("Matrix — keine neue Rechte-Zeile : Sicht nach Entscheid 2 ; Fiche = mitarbeiter.write ∪ lohn.write (nur Büro) ; Konditionen und DATEV-PNr. = Lohn", () => {
    const BUERO = { id: "o1", einsatzbereich: "buero" }, BAU = { id: "b1" };
    const s = (r) => siehtBueroPersonal(r);
    const tafel = Object.fromEntries(ROLLEN.map((r) => [r, [s(r), s(r) && darfBueroAnlegen(r), s(r) && darfFicheAendern(r, BUERO),
      s(r) && darfFicheAendern(r, BAU), s(r) && darfEinsatzbereich(r), s(r) && darfBueroKonditionen(r), s(r) && darfDatevPnr(r)]]));
    const AUS = [false, false, false, false, false, false, false];
    expect(tafel).toEqual({
      master: [true, true, true, true, true, true, true], chefin: [true, true, true, true, true, true, true],
      lohn: [true, true, true, false, true, true, true], verwaltung: [true, true, true, true, true, false, false],
      teamleiter: AUS, einsatzleiter: AUS, statistiker: AUS, kraftstoff: AUS, fuhrpark: AUS, material: AUS,
      lnb: AUS, projektmanager: AUS, unterkunft: AUS, fahrgemeinschaft: AUS, qm: AUS, mitarbeiter: AUS,
    });
    expect(BUERO_PERSONAL_ROLLEN).toEqual(["master", "chefin", "lohn", "verwaltung"]);
  });
  it("lohn legt eine Büro-Fiche an (mit PNr.) und ändert sie ; eine Baustellen-Fiche ändert lohn nicht", async () => {
    const r = await bueroPersonAnlegen({ sd, id: "o9", drole: "lohn", mutiere, felder: { name: "Neu", datevPersonalnr: "309" } });
    expect(r.ok).toBe(true);
    expect((await bueroFicheAendern({ sd, maId: "o9", felder: { austritt: "2026-12-31" }, mutiere, drole: "lohn" })).ok).toBe(true);
    expect(sd.mitarbeiter.find((m) => m.id === "o9")).toMatchObject({ einsatzbereich: "buero", austritt: "2026-12-31", datevPersonalnr: "309" });
    const vorher = JSON.stringify(sd);
    expect((await bueroFicheAendern({ sd, maId: "b1", felder: { name: "X" }, mutiere, drole: "lohn" })).ok).toBe(false);
    expect(JSON.stringify(sd)).toBe(vorher);
  });
  it("verwaltung : Büro-Fiche ohne PNr. ja, mit PNr. nein (lohn.write, EXT-06-Nachzug)", async () => {
    const vorher = JSON.stringify(sd);
    const r = await bueroPersonAnlegen({ sd, id: "o7", drole: "verwaltung", mutiere, felder: { name: "Vera", datevPersonalnr: "310" } });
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

describe("⑥ Öffnen = 0 Schreibungen ; der Schirm nach Rolle", () => {
  const SD2 = () => ({ mitarbeiter: [{ ...BAU }, { id: "o1", name: "Erika Office", einsatzbereich: "buero", eintritt: "2026-10-01", datevPersonalnr: "205" }] });
  const rendern = async (el) => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    const React = await import("react");
    return renderToStaticMarkup(React.createElement(QueryClientProvider, { client: new QueryClient() }, el));
  };
  it("BüroPersonal, Einsatzbereich-Feld und Hinweis : rendern + lesen schreibt nichts (kein Speicher, kein Verlauf)", async () => {
    const storage = await import("../../lib/storage.js");
    const React = await import("react");
    const { default: BueroPersonal } = await import("../../modules/lohn/components/BueroPersonal.jsx");
    const { default: EinsatzbereichFeld, BueroHinweis } = await import("../../modules/lohn/components/EinsatzbereichFeld.jsx");
    const vorMem = JSON.stringify(MEM);
    const spy = vi.spyOn(storage, "sSet");
    const s = SD2();
    const mut = vi.fn();
    const html = await rendern(React.createElement(React.Fragment, null,
      React.createElement(BueroPersonal, { sd: s, drole: "lohn", mutiere: mut }),
      React.createElement(EinsatzbereichFeld, { ma: s.mitarbeiter[0], sd: s, drole: "lohn", mutiere: mut }),
      React.createElement(BueroHinweis, { sd: s, eintraege: [{ maId: "b1" }], drole: "lohn", mutiere: mut })));
    await bueroRepository.konfigListe();   // die Lesung des Schirms
    expect(html).toContain("Erika Office");
    const liste = html.slice(0, html.indexOf("</section>"));
    expect(liste).toContain("Erika Office");
    expect(liste).not.toContain("Bruno Bau");   // die Liste : NUR Büro
    expect(html).toContain("als Büro-Personal führen");
    expect(mut).not.toHaveBeenCalled();
    expect(spy).not.toHaveBeenCalled();
    expect(JSON.stringify(MEM)).toBe(vorMem);
    expect(await verlaufListe("stammdaten")).toEqual([]);
  });
  it("nach Rolle : lohn legt an, verwaltung legt an (Konditionen gesperrt), einsatzleiter/MA sehen den Schirm nicht", async () => {
    const React = await import("react");
    const { default: BueroPersonal } = await import("../../modules/lohn/components/BueroPersonal.jsx");
    const html = async (drole) => rendern(React.createElement(BueroPersonal, { sd: SD2(), drole, mutiere: vi.fn() }));
    expect(await html("lohn")).toContain("+ Büro-Mitarbeiter");
    const vw = await html("verwaltung");
    expect(vw).toContain("+ Büro-Mitarbeiter");
    expect(vw).toContain("Konditionen nur mit dem Recht");
    expect(await html("einsatzleiter")).toBe("");
    expect(await html("mitarbeiter")).toBe("");
    expect(await html("statistiker")).toBe("");
  });
  it("Stammdaten-Fiche und Lohn › Büro tragen die Schirme (Quelltext, App.jsx zeilenneutral)", () => {
    const app = quelle();
    expect(app).toContain("<EinsatzbereichFeld ma={m} sd={sd} drole={drole} mutiere={mitarbeiterSchreiben} toast={toast}/>");
    expect(app).toContain("<BueroPersonal sd={sd} drole={drole} toast={toast} mutiere={mitarbeiterSchreiben}");
    expect(app).toContain("mutiereStammdaten={props.mutiereStammdaten}");
    const tab = src("../../modules/lohn/components/BueroTab.jsx");
    expect(tab).toContain("<BueroPersonal sd={sd} drole={drole}");
    expect(tab).toContain("<BueroHinweis sd={sd} eintraege={liste}");
  });
});

// ============================================================
//  Nachtrag 7 + Korrektur 8′–10′ (Inhaber 09:30Z / 09:33Z, PR #20).
//  Rot ohne Fix : keine Liste aus dem Dispo-Verzeichnis, keine Fiche mit
//  `kontoId`, kein Schalter « nicht über die App abrechnen ».
// ============================================================
describe("⑦ 8′–10′ : jedes Dispo-Profil ist Büro-Personal (live), die Fiche entsteht mit der ersten Geste", async () => {
  const { bueroPersonalListe, dispoProfile, DISPO_VERZEICHNIS_KEY, ABRECHNUNG_AUS } = await import("../../modules/lohn/bueroPersonal.js");
  const ROLLEN15 = ["master", ...Object.keys(ROLLEN_DEF)];
  const VERZ = () => Object.fromEntries([
    ...ROLLEN15.map((r) => [`${r}@josan.de`, { email: `${r}@josan.de`, drole: r, name: r === "lohn" ? "Lena Lohn" : "" }]),
    ["anna@josan.de", { email: "anna@josan.de", drole: "mitarbeiter", role: "mitarbeiter" }],   // MA-Konto mit drole-Marke
    ["leer@josan.de", { email: "leer@josan.de" }],                                              // ohne Rolle
  ]);
  const SD3 = () => ({ mitarbeiter: [{ ...BAU }, { id: "o1", name: "Olga Office", einsatzbereich: "buero" }] });

  it("Liste = genau die 15 Dispo-Profile + die Büro-Fiches ohne Konto ; MA-Konto und Baustelle nicht", () => {
    const z = bueroPersonalListe(SD3(), VERZ());
    expect(z.filter((x) => x.profil).map((x) => x.profil.drole).sort()).toEqual([...ROLLEN15].sort());
    expect(z.filter((x) => !x.profil).map((x) => x.fiche.id)).toEqual(["o1"]);
    expect(z.length).toBe(16);
    expect(z.some((x) => x.email === "anna@josan.de" || x.email === "leer@josan.de")).toBe(false);
    expect(z.some((x) => x.fiche && x.fiche.id === "b1")).toBe(false);
    // Name, E-Mail, Rolle → Funktion aus dem Profil ; fehlender Name = die E-Mail, nichts erfunden
    expect(z.find((x) => x.kontoId === "lohn@josan.de")).toMatchObject({ name: "Lena Lohn", funktion: "Lohnbuchhaltung", fiche: null });
    expect(z.find((x) => x.kontoId === "qm@josan.de").name).toBe("qm@josan.de");
  });

  it("ein neues Dispo-Profil erscheint ohne weiteres Zutun", () => {
    const v = VERZ();
    expect(bueroPersonalListe(SD3(), v).some((x) => x.kontoId === "neu@josan.de")).toBe(false);
    v["neu@josan.de"] = { email: "Neu@Josan.de", drole: "verwaltung" };
    expect(bueroPersonalListe(SD3(), v).find((x) => x.kontoId === "neu@josan.de")).toMatchObject({ funktion: "Verwaltung", fiche: null });
  });

  it("Öffnen = 0 Schreibungen : das Verzeichnis lesen und die Liste rendern legt KEINE Fiche an", async () => {
    MEM[DISPO_VERZEICHNIS_KEY] = VERZ();
    const storage = await import("../../lib/storage.js");
    const spy = vi.spyOn(storage, "sSet");
    const React = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    const { default: BueroPersonal } = await import("../../modules/lohn/components/BueroPersonal.jsx");
    const vor = JSON.stringify(MEM);
    const mut = vi.fn();
    renderToStaticMarkup(React.createElement(QueryClientProvider, { client: new QueryClient() },
      React.createElement(BueroPersonal, { sd: SD3(), drole: "lohn", mutiere: mut })));
    await storage.sGet(DISPO_VERZEICHNIS_KEY, {});
    expect(mut).not.toHaveBeenCalled();
    expect(spy).not.toHaveBeenCalled();
    expect(JSON.stringify(MEM)).toBe(vor);
  });

  it("erste Bearbeitung → genau EINE Fiche mit kontoId ; Name/E-Mail aus dem Profil ; ein zweites Anlegen nicht", async () => {
    sd = SD3();
    const profil = dispoProfile(VERZ()).find((p) => p.kontoId === "lohn@josan.de");
    const r = await bueroPersonAnlegen({ sd, id: "k1", drole: "lohn", mutiere, profil,
      felder: { name: "Falsch", email: "x@y.de", tel: "0171 1", datevPersonalnr: "411", geburtstag: "1990-05-01", start: "Mainz" },
      k: { modus: "fix", fixgehalt: "2900" } });
    expect(r.ok).toBe(true);
    const f = sd.mitarbeiter.filter((m) => m.kontoId === "lohn@josan.de");
    expect(f).toHaveLength(1);
    // 28.10 R354 (Inhaber ~15:10Z « Name korrigieren muss gehen ») : ein eingegebener Name gilt für die FICHE (vorher : Profilname) ; Profil-Name ohne Eingabe → r354-buero-name
    expect(f[0]).toMatchObject({ id: "k1", kontoId: "lohn@josan.de", name: "Falsch", einsatzbereich: "buero",
      bueroFunktion: "Lohnbuchhaltung", tel: "0171 1", datevPersonalnr: "411", geburtstag: "1990-05-01", start: "Mainz" });
    expect(f[0].email).toBeUndefined();   // das Konto wird nie geändert, die E-Mail bleibt im Profil
    const zweit = await bueroPersonAnlegen({ sd, id: "k2", drole: "lohn", mutiere, profil, felder: {} });
    expect(zweit.ok).toBe(false);
    expect(sd.mitarbeiter.filter((m) => m.kontoId === "lohn@josan.de")).toHaveLength(1);
    // die Liste zeigt die Zeile jetzt MIT ihrer Fiche, ohne Doppel
    const z = bueroPersonalListe(sd, VERZ()).filter((x) => x.kontoId === "lohn@josan.de");
    expect(z).toHaveLength(1);
    expect(z[0].fiche.id).toBe("k1");
    // Abrechnung Lohn › Büro + DATEV-Zeile mit seiner PNr.
    const lohn = bueroLohnMonat([], sd, "2026-10", await bueroRepository.konfigListe());
    expect(bueroDatevZeilen(lohn, sd, "2026-10")).toEqual([expect.objectContaining({ personalnr: "411", name: "Falsch", betrag: 2900 })]);   // 28.10 R354 : der Fiche-Name
  });

  it("E-Mail einer Fiche ohne Konto : nur mit Verwaltungsrecht (3.5-Regel)", async () => {
    expect((await bueroPersonAnlegen({ sd, id: "m1", drole: "lohn", mutiere, felder: { name: "Mia", email: "mia@josan.de" } })).ok).toBe(false);
    expect((await bueroPersonAnlegen({ sd, id: "m2", drole: "verwaltung", mutiere, felder: { name: "Mia", email: "mia@josan.de" } })).ok).toBe(true);
    expect(sd.mitarbeiter.find((m) => m.id === "m2").email).toBe("mia@josan.de");
  });

  it("9′ « nicht über die App abrechnen » : Geste + Verlauf ; keine Büro-Lohn- und keine DATEV-Zeile ; zurück = wie vorher", async () => {
    sd = { mitarbeiter: [{ id: "o1", name: "Olga Office", einsatzbereich: "buero", datevPersonalnr: "205" }] };
    await bueroRepository.konditionSetzen("o1", { modus: "fix", fixgehalt: 2500 }, "GF");
    const e = await bueroRepository.eintragen({ maId: "o1", datum: "2026-10-05", stunden: 8, akteur: "GF" });
    await bueroRepository.pruefen(e.id, "GF-Prüfer");   // QCM B6 : vier Augen
    const rechne = async () => bueroLohnMonat(await bueroRepository.liste(), sd, "2026-10", await bueroRepository.konfigListe());
    expect((await rechne()).o1).toMatchObject({ betrag: 2500 });
    expect((await bueroFicheAendern({ sd, maId: "o1", felder: { nichtAbrechnen: true }, mutiere, drole: "lohn" })).ok).toBe(true);
    expect((await rechne()).o1).toBeUndefined();
    expect(bueroDatevZeilen(await rechne(), sd, "2026-10")).toEqual([]);
    expect((await verlaufListe("lohn")).some((x) => x.aktion === ABRECHNUNG_AUS && x.ref === "o1")).toBe(true);
    await bueroFicheAendern({ sd, maId: "o1", felder: { nichtAbrechnen: false }, mutiere, drole: "lohn" });
    expect((await rechne()).o1).toMatchObject({ betrag: 2500 });
  });

  it("Bank 10 : fehlende Felder bleiben leer (keine PNr. erfunden)", async () => {
    sd = SD3();
    const profil = dispoProfile(VERZ()).find((p) => p.kontoId === "qm@josan.de");
    await bueroPersonAnlegen({ sd, id: "q1", drole: "chefin", mutiere, profil, felder: {} });
    const f = sd.mitarbeiter.find((m) => m.id === "q1");
    expect(f.datevPersonalnr).toBeUndefined();
    expect(f.geburtstag).toBeUndefined();
    expect(f.name).toBe("qm@josan.de");
  });
});
