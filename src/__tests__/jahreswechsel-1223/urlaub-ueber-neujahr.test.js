// ============================================================
//  C2-JAHRESWECHSEL (23.12.2026) · Los 2 — das Urlaubskonto über Neujahr.
//  Entschieden (DECISIONS-1223) : das Jahr nach einem unvollständigen Jahr beginnt mit dem ganzen Jahresurlaub ;
//  ein Dezember-Urlaub, der im Januar geändert wird, ändert auch den Übertrag ; ein Minus geht mit und wird gesagt.
//  Alle Personen und Zahlen sind erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, VERWALTUNG_KEY } from "../../lib/storage.js";
import { verlaufListe } from "../../lib/verlauf.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { jahresUebergang, urlaubRest, urlaubRestAnzeige, urlaubKontoAnzeige, urlaubFehler, uebertragWirksam } from "../../modules/verwaltung/logic.js";
import { uebertragGefallen, verfallSatz } from "../../modules/verwaltung/jahreswechsel.js";
import { urlaubMaKonto } from "../../modules/verwaltung/urlaubMaAnzeige.js";
import { urlaubGenehmigungVorschau } from "../../modules/abwesenheit/urlaubGenehmigung.js";
import { luSchalterSetzen, LU_SCHALTER } from "../../modules/abwesenheit/luSchalter.js";

const K = LU_SCHALTER.JAHRESWECHSEL, MA = "P-C2-JW", R = verwaltungRepository;
const JAN = new Date("2027-01-04T09:00:00"), wer = "Verwaltung";
const VZ = { id: MA, name: "Muster A", vertrag: "vollzeit", vertragsart: "Vollzeit", eintritt: "2020-01-01", urlaubstage: 24 };
const konto = async () => (await R.uebersicht()).urlaubKonto[MA];
const wechsel = (opts = {}) => R.urlaubJahrUebernehmen(MA, 2027, wer, { standard: 24, belegtDurch: {}, ...opts });

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); luSchalterSetzen(K, "an"); });
afterEach(() => luSchalterSetzen(K, null));

describe("Dezember-Urlaub, im Januar geändert : der Übertrag geht mit", () => {
  beforeEach(async () => { await R.urlaubSpeichern(MA, { anspruch: 24, genommen: 10, uebertrag: 0, jahr: 2026 }, wer); });
  it("im Januar gebucht : 3 Dezembertage kürzen den Übertrag von 14 auf 11", async () => {
    await wechsel();
    expect((await konto()).uebertrag).toBe(14);
    await R.urlaubVerbuchen({ maId: MA, antragId: "a1", von: "2026-12-28", bis: "2026-12-30", akteur: wer });
    const k = await konto();
    expect([k.jahr, k.genommen, k.uebertrag, k.genommenJahre[2026]]).toEqual([2027, 0, 11, 13]);
    expect(JSON.stringify(await verlaufListe("verwaltung"))).toContain('"uebertragNeu":11');
  });
  it("über den 31.12. : jedes Jahr trägt seine Tage", async () => {
    await wechsel();
    await R.urlaubVerbuchen({ maId: MA, antragId: "a2", von: "2026-12-30", bis: "2027-01-05", feiertage: ["2027-01-01"], akteur: wer });
    const k = await konto();
    expect([k.genommen, k.uebertrag]).toEqual([2, 12]);
    expect(urlaubRest(k, JAN)).toBe(34);
  });
  it("vor Neujahr gebucht, im Januar storniert : die Tage kommen zurück", async () => {
    await R.urlaubVerbuchen({ maId: MA, antragId: "a3", von: "2026-12-28", bis: "2026-12-30", akteur: wer });
    await wechsel();
    expect((await konto()).uebertrag).toBe(11);
    await R.urlaubStornieren({ maId: MA, antragId: "a3", akteur: wer, grund: "Test" });
    const k = await konto();
    expect([k.uebertrag, k.genommen, k.genommenJahre[2026]]).toEqual([14, 0, 10]);
  });
  it("ohne gebuchten Wechsel bleibt ein von Hand gesetzter Übertrag stehen", async () => {
    await R.urlaubSpeichern("P-HAND", { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2027 }, wer);
    await R.urlaubVerbuchen({ maId: "P-HAND", antragId: "a4", von: "2026-12-28", bis: "2026-12-30", akteur: wer });
    expect((await R.uebersicht()).urlaubKonto["P-HAND"].uebertrag).toBe(5);
  });
  it("die Vorschau der Genehmigung sagt dieselbe Zahl wie die Buchung", async () => {
    const a = { id: "a5", typ: "urlaub", von: "2026-12-28", bis: "2026-12-30" };
    const vor = urlaubGenehmigungVorschau({ antrag: a, konto: await konto(), standard: 24, belegtDurch: {}, now: JAN });
    expect([vor.vorher, vor.nachher, vor.jahr]).toEqual([38, 35, 2027]);
    await wechsel();
    const nach = urlaubGenehmigungVorschau({ antrag: a, konto: await konto(), standard: 24, belegtDurch: {}, now: JAN });
    expect([nach.vorher, nach.nachher]).toEqual([38, 35]);
    await R.urlaubVerbuchen({ maId: MA, antragId: a.id, von: a.von, bis: a.bis, akteur: wer });
    expect(urlaubRest(await konto(), JAN)).toBe(35);
  });
});

describe("Krankmeldung im Januar für Dezember-Urlaub", () => {
  it("die Tage kommen in den Übertrag zurück, und nur einmal", async () => {
    await R.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, wer);
    await R.urlaubVerbuchen({ maId: MA, antragId: "k1", von: "2026-12-28", bis: "2026-12-30", akteur: wer });
    const frueh = { "2026-12-28": "Krank" }, spaet = { ...frueh, "2026-12-29": "Krank", "2026-12-30": "Krank" };
    await wechsel({ belegtDurch: frueh });
    const k = await konto();
    expect(k.uebertrag, "ein Tag war beim Wechsel bekannt").toBe(22);
    expect(uebertragWirksam(k, JAN, frueh)).toBe(22);
    expect(uebertragWirksam(k, JAN, spaet)).toBe(24);
    expect(urlaubRest(k, JAN, 24, spaet)).toBe(48);
  });
});

describe("Übertrag im Minus", () => {
  const MINUS = { jahr: 2026, anspruch: 24, genommen: 27, uebertrag: 0 };
  it("im Voraus genommene Tage gehen mit und zählen, auch nach dem 31.03.", () => {
    const k = jahresUebergang(MINUS, 2027, { standard: 24 }).konto;
    expect(k.uebertrag).toBe(-3);
    expect(urlaubRest(k, JAN)).toBe(21);
    expect(urlaubRest(k, new Date("2027-06-01T09:00:00"))).toBe(21);
  });
  it("ein Minus ist nie « verfallen » ; ein echter Rest schon", () => {
    expect([uebertragGefallen({ uebertrag: -3 }, -3), uebertragGefallen({ uebertrag: 5 }, 5), uebertragGefallen({ uebertrag: 5 }, 2), uebertragGefallen({}, 0)]).toEqual([0, 0, 3, 0]);
    expect(verfallSatz("gilt bis 31.03 — am 01.04 verfällt er automatisch, einmal dokumentiert.")).toBe("gilt bis 31.03 — danach verfällt er nur, wenn der Mitarbeiter vor dem 01.04. darauf hingewiesen wurde.");
  });
  it("ohne bekanntes Recht wird kein Minus erfunden", () => {
    expect(jahresUebergang({ jahr: 2026, anspruch: "", genommen: 5, uebertrag: 0 }, 2027, { standard: null }).konto.uebertrag).toBe(0);
  });
  it("das Formular nimmt ihn an und rechnet die Differenz ; Anspruch und Genommen bleiben ab 0", async () => {
    expect(urlaubFehler({ uebertrag: -3 })).toBe(null);
    expect(urlaubFehler({ genommen: -1 })).toBe("Werte dürfen nicht negativ sein");
    await R.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: -3, jahr: 2027 }, wer);
    await R.urlaubSpeichern(MA, { anspruch: 25, genommen: 0, uebertrag: -3, jahr: 2027, basis: { anspruch: 24, genommen: 0, uebertrag: -3 } }, wer);
    expect([(await konto()).anspruch, (await konto()).uebertrag]).toEqual([25, -3]);
  });
  it("Speichern ohne Änderung schreibt keinen zweiten Eintrag", async () => {
    const f = { anspruch: 24, genommen: 0, uebertrag: -3, jahr: 2027 };
    await R.urlaubSpeichern(MA, f, wer);
    const n = (await verlaufListe("verwaltung")).length;
    await R.urlaubSpeichern(MA, { ...f, basis: { anspruch: 24, genommen: 0, uebertrag: -3 } }, wer);
    expect((await verlaufListe("verwaltung")).length).toBe(n);
  });
});

describe("Nach dem Eintrittsjahr beginnt das ganze Jahr", () => {
  const NEU = { ...VZ, eintritt: "2026-07-01" };
  const K26 = { jahr: 2026, anspruch: 12, genommen: 4, uebertrag: 0 };
  const ganz = () => urlaubRestAnzeige({ jahr: 2027, anspruch: "", genommen: 0, uebertrag: 0 }, JAN, null, null).unbekannt;
  it("die getippten 12 Tage galten nur 2026", () => {
    const u = jahresUebergang(K26, 2027, { standard: 24, ma: NEU }).konto;
    expect(ganz()).toBe(true);
    expect([u.anspruch, u.uebertrag]).toEqual(["", 8]);
    expect(jahresUebergang(u, 2026, { ma: NEU }).konto.anspruch, "zurück nach 2026 : wieder 12").toBe(12);
  });
  it("wer das ganze Jahr da war, behält die getippte Zahl", () => {
    expect(jahresUebergang(K26, 2027, { standard: 24, ma: VZ }).konto.anspruch).toBe(12);
  });
  it("Verwaltung und Mitarbeiter lesen dieselbe Zahl", () => {
    const v = urlaubKontoAnzeige(K26, JAN, { standard: 24, belegtDurch: {}, ma: NEU }).konto;
    const m = urlaubMaKonto(K26, JAN, { standard: 24, belegt: {}, ma: NEU });
    expect(m.konto).toEqual(v);
    expect(urlaubRestAnzeige(K26, JAN, 24, {}, NEU)).toEqual({ wert: m.std + 8, unbekannt: false });
  });
});
