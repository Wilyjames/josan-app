// ============================================================
//  FIX CONGÉS 11.11.2026 (m2/fix-conges-1111, train 34) — l'interrupteur
//  `verwaltung:urlaub_saisie_fest` et ce que ses trois corrections font AUTOUR
//  du banc des 28 cas (banc-conges-1111-anspruch-und-rest.test.js) :
//   · AUS = la prod : aucune écriture neuve, aucun champ neuf ;
//   · ① une saisie égale au défaut reste un nombre — les "" déjà là restent "" ;
//   · ② la demi-journée du Büro-Kalender : réservée une fois (0,5), rendue à
//     la corbeille (0,5), et un fait plus fort ne rend que 0,5 ;
//   · ③ la saisie « Urlaub/J. » de la fiche passe au compte, datée.
//  Données FICTIVES (« MA-Test »).
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { urlaubRest, urlaubGenommenEffektiv } from "../logic.js";
import { anspruchZumSpeichern, anspruchHinweis } from "../urlaubAnspruch.js";
import { URLAUB_SAISIE_FEST_SCHALTER, urlaubSaisieFestAn, halbtagAntragId, anspruchStempel } from "../urlaubSaisieFest.js";
import { bueroFicheAendern } from "../../lohn/bueroPersonal.js";
import { kalenderVorschlag, ausnahmeSetzen, eintraegeAus } from "../../lohn/bueroKalender.js";
import { bueroRepository } from "../../lohn/buero.js";
import { halbtageVerbuchen, halbtagZurueck, halbeUrlaubTage } from "../../lohn/bueroUrlaubHalbtag.js";

beforeAll(() => { vi.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] }); });
afterAll(() => { vi.useRealTimers(); _readFromFuerBank(null); });

const LOHN = { name: "Lohn-Test", rolle: "Lohnbuchhaltung", drole: "lohn" };
const EIN = () => _readFromFuerBank({ [URLAUB_SAISIE_FEST_SCHALTER]: "ein" });
const AUS = () => _readFromFuerBank(null);
let MA, SD;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null);
  setVerlaufAkteur(LOHN); AUS();
  MA = { id: "ma-test", name: "MA-Test", vertrag: "vollzeit_168", einsatzbereich: "buero" };
  SD = { mitarbeiter: [MA], zuschlaege: { feiertage: [] } };
});

const konto = () => ((MEM[VERWALTUNG_KEY] || {}).urlaubKonto || {})[MA.id] || null;
const fiche = (felder) => bueroFicheAendern({ sd: SD, maId: MA.id, felder, drole: "lohn",
  mutiere: async (f) => { Object.assign(MA, f(SD).mitarbeiter.find((m) => m.id === MA.id)); } });
const halbKalender = (datum = "2026-11-25") => ausnahmeSetzen(
  kalenderVorschlag({ ma: MA, konfigMa: { modus: "stunden", stundenTag: 8 }, monat: "2026-11", sd: SD }),
  datum, "urlaub", { halb: true });
async function uebernehmen(kal) {
  const geschrieben = new Set();
  for (const e of eintraegeAus(kal)) {
    await bueroRepository.eintragen({ ...e, akteur: LOHN.name, clientRequestId: `fix-${e.datum}` });
    geschrieben.add(e.datum);
  }
  return halbtageVerbuchen({ kalender: kal, geschrieben, akteur: LOHN.name });
}

describe("fix congés · l'interrupteur", () => {
  it("AUS par défaut ; seule la valeur « ein » l'allume", () => {
    expect(URLAUB_SAISIE_FEST_SCHALTER).toBe("verwaltung:urlaub_saisie_fest");
    expect(urlaubSaisieFestAn()).toBe(false);
    _readFromFuerBank({ [URLAUB_SAISIE_FEST_SCHALTER]: "an" });
    expect(urlaubSaisieFestAn()).toBe(false);
    EIN();
    expect(urlaubSaisieFestAn()).toBe(true);
  });
});

describe("fix congés · ① la saisie égale au défaut reste un nombre", () => {
  it("AUS : 24 pour un défaut de 24 s'écrit \"\" (la prod) ; EIN : 24", () => {
    expect(anspruchZumSpeichern(24, 24)).toBe("");
    expect(anspruchHinweis(MA)).toBe("Leer oder 24 = aus Vertrag");
    EIN();
    expect(anspruchZumSpeichern(24, 24)).toBe(24);
    expect(anspruchZumSpeichern("", 24)).toBe("");
    expect(anspruchHinweis(MA)).toBe("Leer = nicht erfasst (kein Wert aus dem Vertrag)");   // RÉÉCRITURE DÉCLARÉE (décision 12.11) : sous EIN le contrat ne donne plus de défaut — était « Leer = aus Vertrag (24) »
  });

  it("EIN : un \"\" déjà au compte n'est pas réécrit par une réservation ni par un storno", async () => {
    MEM[VERWALTUNG_KEY] = { urlaubKonto: { [MA.id]: { anspruch: "", genommen: 0, uebertrag: 0, jahr: 2026 } } };
    EIN();
    await verwaltungRepository.urlaubVerbuchen({ maId: MA.id, antragId: "U-1", von: "2026-11-23", bis: "2026-11-24", akteur: LOHN.name });
    expect(konto().anspruch).toBe("");
    await verwaltungRepository.urlaubStornieren({ maId: MA.id, antragId: "U-1", akteur: LOHN.name, grund: "MA-Test" });
    expect(konto().anspruch).toBe("");
    expect(konto().anspruchAm).toBeUndefined();
  });

  it("EIN : la date de saisie (`anspruchAm`) se pose quand le droit change, pas autrement", () => {
    expect(anspruchStempel(24, 24)).toEqual({});
    expect(anspruchStempel("", "")).toEqual({});
    expect(anspruchStempel("", 24, "T")).toEqual({ anspruchAm: "T" });
    expect(anspruchStempel(24, 26, "T")).toEqual({ anspruchAm: "T" });
  });
});

describe("fix congés · ② la demi-journée du Büro-Kalender", () => {
  it("AUS : « Monat übernehmen » ne touche pas le compte, la corbeille non plus", async () => {
    const kal = halbKalender();
    expect(halbeUrlaubTage(kal)).toEqual(["2026-11-25"]);
    expect(await uebernehmen(kal)).toEqual([]);
    expect(konto()).toBeNull();
    const zeile = (await bueroRepository.liste()).find((e) => e.datum === "2026-11-25");
    await bueroRepository.loeschen(zeile.id, LOHN.name, "MA-Test");
    expect(konto()).toBeNull();
    expect(await halbtagZurueck({ maId: MA.id, datum: "2026-11-25" })).toBeNull();
  });

  it("EIN : réservée 0,5 une seule fois, rendue 0,5 quand la moitié travaillée part à la corbeille", async () => {
    EIN();
    MEM[VERWALTUNG_KEY] = { urlaubKonto: { [MA.id]: { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 } } };
    const kal = halbKalender();
    await uebernehmen(kal);
    expect(konto().genommen).toBe(0.5);
    expect(konto().gebuchteAntraege[halbtagAntragId(MA.id, "2026-11-25")]).toMatchObject({ tage: 0.5, halb: true, tageListe: ["2026-11-25"] });
    await halbtageVerbuchen({ kalender: kal, geschrieben: ["2026-11-25"], akteur: LOHN.name });   // second appui
    expect(konto().genommen).toBe(0.5);
    expect(urlaubRest(konto())).toBe(23.5);
    const zeile = (await bueroRepository.liste()).find((e) => e.datum === "2026-11-25");
    expect(zeile).toMatchObject({ quelle: "ausnahme", stunden: 4 });
    await bueroRepository.loeschen(zeile.id, LOHN.name, "MA-Test");
    expect(konto().genommen).toBe(0);
    expect(konto().gebuchteAntraege[halbtagAntragId(MA.id, "2026-11-25")]).toBeUndefined();
    expect(urlaubRest(konto())).toBe(24);
  });

  it("EIN : la moitié au bureau n'efface pas le congé ; un Krank avec AU ne rend que 0,5", async () => {
    EIN();
    MEM[VERWALTUNG_KEY] = { urlaubKonto: { [MA.id]: { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 } } };
    await uebernehmen(halbKalender());
    const k = konto();
    expect(urlaubGenommenEffektiv(k, { "2026-11-25": "Büro" })).toMatchObject({ verdraengt: 0, effektiv: 0.5 });
    expect(urlaubGenommenEffektiv(k, { "2026-11-25": "Krank" })).toMatchObject({ verdraengt: 0.5, effektiv: 0 });
    // Sans demi-journée au registre : la lecture d'hier, au jour près.
    const ganz = { genommen: 2, jahr: 2026, gebuchteAntraege: { a: { tage: 2, tageListe: ["2026-11-23", "2026-11-24"] } } };
    expect(urlaubGenommenEffektiv(ganz, { "2026-11-23": "Büro" })).toMatchObject({ verdraengt: 1, effektiv: 1 });
  });
});

describe("fix congés · ③ la fiche « Urlaub/J. » passe au compte", () => {
  it("AUS : la fiche change, le compte non (la prod)", async () => {
    MEM[VERWALTUNG_KEY] = { urlaubKonto: { [MA.id]: { anspruch: 24, genommen: 2, uebertrag: 0, jahr: 2026 } } };
    const r = await fiche({ urlaubTage: "26" });
    expect(r).toEqual({ ok: true, patch: { urlaubTage: 26 } });
    expect(konto()).toMatchObject({ anspruch: 24, genommen: 2 });
  });

  it("EIN : la fiche écrit le compte (daté), genommen et Übertrag ne bougent pas ; vider la fiche rend le défaut", async () => {
    EIN();
    MEM[VERWALTUNG_KEY] = { urlaubKonto: { [MA.id]: { anspruch: 24, genommen: 2, uebertrag: 3, jahr: 2026 } } };
    await fiche({ urlaubTage: "26" });
    expect(konto()).toMatchObject({ anspruch: 26, genommen: 2, uebertrag: 3, jahr: 2026, anspruchAm: "2026-11-11T11:00:00.000Z" });
    await fiche({ urlaubTage: "" });
    expect(konto()).toMatchObject({ anspruch: "", genommen: 2, uebertrag: 3 });
  });
});
