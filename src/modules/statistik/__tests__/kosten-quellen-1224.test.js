// 24.12.2026 (ordre du Chef, 17:35) — L'AUDIT DES COÛTS : dans CHAQUE source de l'app on pose un coût connu, et on le relit partout.
//  Cinq lecteurs, par leurs portes réelles : ① Statistik (statistikDatenLaden → firmenErgebnis), que « Kosten & Erlöse » de Finanzen lit aussi,
//  ② GF-Cockpit (kostenPostenAus), ③ Rentabilität en CSV, ④ Wirtschaftsbuch (LESER.statistik), ⑤ la ville (baustellenKostenLesen, ses lignes par Baustelle).
//  Un essai par source : la différence avec le monde sans elle est le montant posé, au centime. Monde de démonstration, inventé.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { demoData } from "../../../lib/demoData.js";
import { packWeek } from "../../../lib/woche.js";
import { normFin } from "../../../lib/geld.js";
import { queryClient } from "../../../data/queryClient.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { LESER_FUER_TEST } from "../../dokumentation/repository.js";
import { firmenErgebnis, kostenPostenAus } from "../firmenkosten.js";
import { positionenDerPeriode, rentabilitaetCsv, rentabilitaetJeBaustelle } from "../logic.js"; import { kostenAusMaterial } from "../sammler.js";
import { kostenAusFuhrpark, statistikDatenLaden } from "../hooks.js";
import { firmenQuellenLesen } from "../firmenQuellen.js";
import { lohnQuellenLesen } from "../lohnPforte.js";
import { baustellenKostenLesen } from "../baustellenKosten1222.js";
import { kostenAusFinanzen, kostenAusKaution } from "../kostenQuellen1224.js";

const ct = (x) => Math.round((+x || 0) * 100);
const deZahl = (s) => ct(String(s).replace(/[^\d,-]/g, "").replace(",", "."));
const OKT = { art: "monat", von: "2026-10-01", bis: "2026-10-31" };
const LEER = { "state:verwaltung": { dokumentTypen: [], maDokumente: [], schulungen: [], kostenPositionen: [], psaArtikel: [], psaBestellungen: [] }, "state:fuhrpark": { fahrzeuge: [], kfzKosten: [], versicherungen: [], ereignisse: [], zuordnungen: [] },
  "state:material": { inventar: [], bewegungen: [], rueckgaben: [], miete: [] }, "state:fuelreq": { anfragen: [], transaktionen: [], belege: [], rueckzahlungen: [] }, "state:tankbelegzuordnung": {}, "state:unterkunft": { unterkuenfte: [] },
  "state:unterkunft_zuordnungen": { zuordnungen: [] }, "state:unterkunft_vertraege": { vertraege: [] }, "state:unterkunft_zahlungen": { zahlungen: [] }, "state:statistik": { zuordnungen: {}, eigeneKosten: [] },
  "state:finanzen": { rechnungen: [], ausgaben: [], kostenmodell: [] }, "state:antraege": [], "state:buero": [], "state:buerokonfig": {} };

let D, data, lq, BS, MA, SATZ, basis;
const lesen = async () => {
  queryClient.clear();
  const st = await statistikDatenLaden(), r = firmenErgebnis({ data, fin: normFin(await sGet("state:finanzen", null)), fuelwk: {}, rechnreg: { rows: [] }, ist: {}, st, quellen: await firmenQuellenLesen(),
    periode: "monat", anker: "2026-10-01", befund: lq.befund, lohnZaehlt: lq.lohnZaehlt }).res;
  const csv = rentabilitaetCsv(r).trimEnd().split("\r\n").map((l) => l.split(";"));
  const buch = (await LESER_FUER_TEST.statistik(OKT, { jetzt: new Date() })).rent;
  const stadt = await baustellenKostenLesen({ weeks: data.weeks, heute: "2026-10-26", tueren: { kv: (k, leer) => sGet(k, leer), statistik: async () => st, arbeit: async () => ({}), arbeitMonate: () => null } });
  return { statistik: ct(r.summe.kosten), posten: Object.fromEntries(kostenPostenAus(r.summe).map((p) => [p.key, ct(p.betrag)])), cockpit: kostenPostenAus(r.summe).reduce((a, p) => a + ct(p.betrag), 0),
    csv: deZahl(csv[csv.length - 1][csv[0].indexOf("Kosten")]), buch: ct(buch.summe.kosten), stadt: stadt.jahre.find((j) => j.jahr === "2026").zeilen.reduce((a, z) => a + ct(z.kosten), 0), zeile: ct((r.zeilen.find((z) => z.baustelle === BS) || {}).kosten), st };
};
const setzen = async (teile) => { for (const [k, v] of Object.entries(teile)) await sSet(k, Array.isArray(v) ? v : { ...LEER[k], ...v }); };

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setVerlaufAkteur({ name: "Statistik Probe", rolle: "Statistiker" });
  D = demoData();
  MA = D.stammdaten.mitarbeiter.find((m) => (+((D.stammdaten.loehne || {})[m.id] || {}).std || 0) > 0) || D.stammdaten.mitarbeiter[0];
  MA.eintritt = "2024-01-01"; MA.vertrag = "vollzeit";   // Wartezeit vorbei : Krank wird bezahlt
  D.stammdaten.loehne = { ...(D.stammdaten.loehne || {}), [MA.id]: { ...((D.stammdaten.loehne || {})[MA.id] || {}), std: 20 } }; SATZ = 20;
  await sSet("app:stammdaten", D.stammdaten); await sSet("plan:index", D.weeks.map((w) => w.tag));
  for (const w of D.weeks) await sSet("plan:week:" + w.tag, packWeek(w));
  await setzen(LEER);
  const weeks = []; for (const t of await planungRepository.listWeeks()) weeks.push(await planungRepository.readWeek(t, { basis: false }));
  data = { weeks, stammdaten: D.stammdaten }; lq = await lohnQuellenLesen(sGet, data);
  BS = null; const r0 = await lesen(); BS = r0.st && firmenErgebnis({ data, fin: normFin(null), fuelwk: {}, rechnreg: { rows: [] }, ist: {}, st: r0.st, quellen: await firmenQuellenLesen(), periode: "monat", anker: "2026-10-01", befund: lq.befund, lohnZaehlt: lq.lohnZaehlt }).res.zeilen.find((z) => z.lohn > 0).baustelle;
  basis = await lesen();
}, 120000);
afterAll(() => { vi.useRealTimers(); setDemo(false); });
beforeEach(async () => { await setzen(LEER); });

const T = "2026-10-06", FZ = [{ id: "f1", kennzeichen: "XX-YY 1", name: "Bus" }], INV = [{ id: "i1", name: "Kegel", preis: 7.5, bestand: 50 }];
const tank = (extra) => ({ id: "b1", transaktionId: null, direkt: true, belegBetrag: 61.23, von: T, createdAt: `${T}T08:00:00.000Z`, ...extra });
/** [source, état posé, euros attendus, lieu : « bs » (la ligne de la Baustelle), « alle » (réparti sur les Baustellen), « firma » (total de l'entreprise seulement), poste du Cockpit] */
const QUELLEN = [
  ["Finanzen · Ausgabe einmalig", () => ({ "state:finanzen": { ausgaben: [{ id: "a1", typ: "Verpflegung", betrag: 123.45, datum: T, monatlich: false }] } }), 123.45, "alle"],
  ["Finanzen · Ausgabe an einer Baustelle", () => ({ "state:finanzen": { ausgaben: [{ id: "a1", typ: "Sonstiges", betrag: 80, datum: T, baustelle: BS }] } }), 80, "bs"],
  ["Finanzen · Ausgabe monatlich seit August", () => ({ "state:finanzen": { ausgaben: [{ id: "a1", typ: "Miete/Lager", betrag: 800, datum: "2026-08-19", monatlich: true }] } }), 800, "alle"],
  ["Personal · Kosten", () => ({ "state:verwaltung": { kostenPositionen: [{ id: "k1", kategorie: "verpflegung", betrag: 96, datum: T, verteilungsregel: "pro_kopf_tag" }] } }), 96, "alle"],
  ["Personal · Fremdleistung an einer Baustelle", () => ({ "state:verwaltung": { kostenPositionen: [{ id: "k1", kategorie: "fremdleistung", betrag: 1000, datum: T, baustelle: BS }] } }), 1000, "bs"],
  ["PSA geliefert", () => ({ "state:verwaltung": { kostenPositionen: [{ id: "k1", kategorie: "psa_kleidung", betrag: 450, datum: T, verteilungsregel: "pro_kopf_tag", quelle: "psa_bestellung", quelleId: "p1" }], psaBestellungen: [{ id: "p1", status: "geliefert", kostenId: "k1", betrag: 450, datum: T }] } }), 450, "alle"],
  ["Personal · Schulung", () => ({ "state:verwaltung": { schulungen: [{ id: "s1", thema: "Probe", kosten: 320, datum: T }] } }), 320, "alle"],
  ...["leasing", "kfz_steuer", "versicherung", "reparatur", "sonstiges"].map((art) => [`Fuhrpark · Kosten · ${art}`, () => ({ "state:fuhrpark": { fahrzeuge: FZ, kfzKosten: [{ id: "x1", art, fahrzeugId: "f1", betrag: 210.1, datum: T }] } }), 210.1, "alle"]),
  ["Fuhrpark · Versicherung über das Jahr (ein Zwölftel)", () => ({ "state:fuhrpark": { fahrzeuge: FZ, versicherungen: [{ id: "v1", fahrzeugId: "f1", beitrag: 1200, von: "2026-01-01", bis: "2026-12-31" }] } }), 100, "alle"],
  ...["panne", "unfall", "wartung", "tuev", "bussgeld"].map((typ) => [`Fuhrpark · Ereignis · ${typ}`, () => ({ "state:fuhrpark": { fahrzeuge: FZ, ereignisse: [{ id: "e1", typ, fahrzeugId: "f1", kosten: 68.5, datum: T }] } }), 68.5, "alle"]),
  ["Material · ausgegeben, nicht zurück", () => ({ "state:material": { inventar: INV, bewegungen: [{ id: "m1", typ: "ausgabe", artikelId: "i1", menge: 4, baustelle: BS, ts: `${T}T08:00:00.000Z` }] } }), 30, "bs", "material"],
  ["Material · defekt zurück", () => ({ "state:material": { inventar: INV, bewegungen: [{ id: "m1", typ: "ausgabe", artikelId: "i1", menge: 4, baustelle: BS, ts: `${T}T08:00:00.000Z` }, { id: "m2", typ: "rueckgabe", zustand: "defekt", artikelId: "i1", menge: 4, baustelle: BS, ts: `${T}T15:00:00.000Z` }] } }), 30, "bs", "material"],
  ["Material · gemietet, zurückgegeben und archiviert", () => ({ "state:material": { miete: [{ id: "mi", bezeichnung: "Bagger", menge: 1, baustelle: BS, beginn: T, rueckgabeIst: "2026-10-08", preisArt: "tag", preis: 45, nebenkosten: [{ art: "lieferung", betrag: 20 }, { art: "kaution", betrag: 500 }], status: "zurueckgegeben", archiv: { art: "archiviert", am: "2026-10-20T08:00:00.000Z" } }] } }), 155, "bs", "material"],
  ["Kraftstoff · Anfrage, dann geprüfter Beleg", () => ({ "state:fuelreq": { anfragen: [{ id: "q1", status: "beleg_erhalten", betragFreigegeben: 100, name: "Probe", schichtInfo: { baustelle: BS, datum: T }, createdAt: `${T}T06:00:00.000Z` }], transaktionen: [{ id: "t1", anfrageId: "q1" }], belege: [{ id: "b1", transaktionId: "t1", status: "geprueft", belegBetrag: 75, geprueftAm: "2026-10-09T08:00:00.000Z" }] } }), 75, "bs", "kraftstoff"],
  ["Kraftstoff · Tankbeleg aus dem Postfach, zugeordnet", () => ({ "state:fuelreq": { belege: [tank()] }, "state:tankbelegzuordnung": { b1: { baustelle: BS, status: "bestaetigt", ziele: [{ baustelleKey: BS, baustelle: BS }] } } }), 61.23, "bs", "kraftstoff"],
  ["Kraftstoff · Tankbeleg aus dem Postfach, ohne Baustelle", () => ({ "state:fuelreq": { belege: [tank()] } }), 61.23, "firma", "ohneBaustelle"],
  ["Unterkunft · Vertrag mit Nebenkosten", () => ({ "state:unterkunft": { unterkuenfte: [{ id: "u1", name: "Haus", baustelle: BS }] }, "state:unterkunft_vertraege": { vertraege: [{ id: "w1", unterkunftId: "u1", betrag: 600, nebenkosten: 50, zyklus: "monatlich", von: "2026-10-01", bis: "2026-10-31" }] } }), 650, null, "unterkunft"],
  ["Unterkunft · Hotel bezahlt, ohne Vertrag", () => ({ "state:unterkunft": { unterkuenfte: [{ id: "u1", name: "Hotel", baustelle: BS }] }, "state:unterkunft_zahlungen": { zahlungen: [{ id: "z1", unterkunftId: "u1", monat: "2026-10", betragIst: 240 }] } }), 240, null, "unterkunft"],
  ["Unterkunft · Kaution einbehalten (gezahlt und zurück zählen nicht)", () => ({ "state:unterkunft": { unterkuenfte: [{ id: "u1", name: "Haus", baustelle: BS }] }, "state:unterkunft_vertraege": { vertraege: [{ id: "w1", unterkunftId: "u1", betrag: 0, von: "2026-01-01", bis: "2026-09-30", kautionBuchungen: [{ id: "g", art: "gezahlt", betrag: 900, datum: "2026-10-01" }, { id: "r", art: "zurueck", betrag: 700, datum: T }, { id: "e", art: "einbehalten", betrag: 200, datum: T }] }] } }), 200, "bs", "unterkunft"],
  ["Statistik · eigene Kosten, monatlich seit Januar", () => ({ "state:statistik": { eigeneKosten: [{ id: "o1", kategorie: "verwaltung", betrag: 310, datum: "2026-01-15", rhythmus: "monatlich", verteilungsregel: "pro_kopf_tag", eigen: true }] } }), 310, "alle"],
  ["Lohn · Urlaub, zwei Tage", () => ({ "state:antraege": [{ id: "ur", name: MA.name, maId: MA.id, typ: "urlaub", status: "genehmigt", von: "2026-10-06", bis: "2026-10-07" }] }), () => 2 * 8 * SATZ, "firma", "lohn"],
  ["Lohn · Krank, ein Tag", () => ({ "state:antraege": [{ id: "kr", name: MA.name, maId: MA.id, typ: "krank", status: "genehmigt", von: "2026-10-06", bis: "2026-10-06" }] }), () => 8 * SATZ, "firma", "lohn"],
  ["Lohn · Büro (5 Stunden)", () => ({ "state:buero": [{ id: "bu", maId: MA.id, datum: T, von: "08:00", bis: "13:00", stunden: 5, geprueft: true }] }), () => 5 * SATZ, "firma", "lohn"],
];

describe("chaque source de coût arrive dans la Statistik, au centime, et partout pareil", () => {
  it.each(QUELLEN)("%s", async (name, zustand, euro, ort, posten) => {
    await setzen(zustand());
    const n = await lesen(), soll = ct(typeof euro === "function" ? euro() : euro);
    expect({ statistik: n.statistik - basis.statistik, cockpit: n.cockpit - basis.cockpit, csv: n.csv - basis.csv, buch: n.buch - basis.buch }).toEqual({ statistik: soll, cockpit: soll, csv: soll, buch: soll });
    if (ort === "bs") expect(n.zeile - basis.zeile, "Zeile der Baustelle").toBe(soll);
    if (posten) expect((n.posten[posten] || 0) - (basis.posten[posten] || 0), `Posten ${posten}`).toBe(soll);
    if (ort === "firma") expect(n.stadt - basis.stadt, "keine Baustelle trägt es").toBe(0);
    if (ort === "bs") expect(n.stadt - basis.stadt, "die Stadt").toBe(soll);
    if (ort === "alle") expect(n.stadt - basis.stadt, "die Stadt (das Jahr)").toBeGreaterThanOrEqual(soll);
  });
  it("ce qui n'est pas une dépense ne compte pas : Pauschale, PSA pas livrée, Vorschuss, location annulée", async () => {
    await setzen({ "state:finanzen": { kostenmodell: [{ id: "p", kat: "Schuhe", betrag: 35, einheit: "monat_ma" }] }, "state:verwaltung": { psaBestellungen: [{ id: "p1", status: "bestellt", betrag: 99, datum: T }] },
      "state:sonstige_antraege": { antraege: [{ id: "v", typ: "vorschuss", status: "genehmigt", betrag: 300, createdAt: `${T}T08:00:00.000Z` }] },
      "state:material": { miete: [{ id: "mi", menge: 1, baustelle: BS, beginn: T, rueckgabeIst: T, preisArt: "tag", preis: 45, archiv: { art: "storniert", am: "2026-10-20T08:00:00.000Z" } }] } });
    expect((await lesen()).statistik).toBe(basis.statistik);
  });
});

describe("die Ausgaben aus Finanzen : nie doppelt, nie verloren", () => {
  const A = (x) => ({ id: "a1", typ: "Verpflegung", betrag: 96, datum: "2026-10-06", ...x });
  const P = (x) => ({ id: "k1", kategorie: "verpflegung", betrag: 96, datum: "2026-10-20", ...x });
  it("dieselbe Ausgabe steht auch an der Abteilung : einmal ; zwei gleiche gegen eine : eine bleibt", () => {
    expect(kostenAusFinanzen({ ausgaben: [A()] }, [P()])).toEqual([]);
    expect(kostenAusFinanzen({ ausgaben: [A(), A({ id: "a2" })] }, [P()]).map((p) => p.id)).toEqual(["finanzen:a2"]);
  });
  it("anderer Monat, andere Baustelle, anderer Betrag oder andere Art : sie zählt", () => {
    for (const p of [P({ datum: "2026-11-02" }), P({ baustelle: "B" }), P({ betrag: 96.01 }), P({ kategorie: "leasing" })]) expect(kostenAusFinanzen({ ausgaben: [A({ baustelle: "A" })] }, [p])).toHaveLength(1);
  });
  it("monatlich : ab dem ersten Monat, bis zum letzten ; ohne Beginn ab der ersten bekannten Ausgabe ; deutsches Datum lesbar", () => {
    const l = kostenAusFinanzen({ ausgaben: [A({ datum: "03.09.2026" }), A({ id: "m", typ: "Miete/Lager", datum: "2026-08-19", bis: "2026-12-31", monatlich: true }), A({ id: "o", typ: "Handy", datum: "", monatlich: true })] });
    expect(l.map((p) => [p.id, p.datum, p.rhythmus || null, p.guelltigBis || null])).toEqual([["finanzen:a1", "2026-09-03", null, null], ["finanzen:m", "2026-08-01", "monatlich", "2026-12-31"], ["finanzen:o", "2026-08-01", "monatlich", null]]);
    expect(l[1]).toMatchObject({ kategorie: "frei", kategorieFrei: "Miete/Lager" });
  });
  it("nichts gelesen : nichts erfunden", () => { expect(kostenAusFinanzen(null)).toEqual([]); expect(kostenAusFinanzen({ ausgaben: [{ id: "x", betrag: "abc" }, null] })).toEqual([]); expect(kostenAusKaution(null, null)).toEqual([]); });
});

describe("aus der Gegenprobe (FONCTIONS-1, 24.12.) : einmal, im richtigen Monat, an der gewählten Baustelle", () => {
  const V = (x) => ({ id: "v", fahrzeugId: "f1", beitrag: 480, von: "2026-01-01", bis: "2026-12-31", ...x }), K = (x) => ({ id: "k", art: "versicherung", fahrzeugId: "f1", betrag: 480, datum: "2025-12-20", ...x });
  const euro = (fp) => kostenAusFuhrpark({ fahrzeuge: FZ, ...fp }).reduce((a, p) => a + ct(p.betrag), 0);
  it("A1 : Versicherungsvertrag und dieselbe Rechnung unter Kfz-Kosten : einmal ; anderes Fahrzeug, anderer Betrag oder zwei Verträge : jeder zählt", () => {
    expect(euro({ versicherungen: [V()], kfzKosten: [K()] })).toBe(48000);
    for (const k of [K({ fahrzeugId: "f2" }), K({ betrag: 479 }), K({ art: "reparatur" }), K({ datum: "2025-06-01" })]) expect(euro({ versicherungen: [V()], kfzKosten: [k] })).toBe(48000 + ct(k.betrag));
    expect(euro({ versicherungen: [V(), V({ id: "w" })], kfzKosten: [K()] })).toBe(96000);
  });
  it("A2 : defekt von A nach B gebracht : das Stück kostet einmal, an B", () => {
    const l = kostenAusMaterial({ inventar: INV, bewegungen: [{ id: "1", typ: "ausgabe", artikelId: "i1", menge: 1, baustelle: "A", ts: "2026-10-01" }, { id: "2", typ: "rueckgabe", artikelId: "i1", menge: 1, baustelle: "A", zustand: "defekt", quelle: "transfer", ts: "2026-10-05" }, { id: "3", typ: "ausgabe", artikelId: "i1", menge: 1, baustelle: "B", quelle: "transfer", ts: "2026-10-05" }] });
    expect(l.map((p) => [p.baustelle, p.betrag])).toEqual([["B", 7.5]]);
  });
  it("C1 : eine Versicherung ohne Zeitraum gilt für das laufende Jahr, ein Zwölftel je Monat (vorher ganz in jedem Monat)", () => {
    const v = kostenAusFuhrpark({ fahrzeuge: FZ, versicherungen: [V({ von: null, bis: null, beitrag: 600 })] }); expect(v).toHaveLength(12); expect(positionenDerPeriode(v, "monat", "2026-10-15").reduce((a, x) => a + x.betrag, 0)).toBe(50);
  });
  it("C7 : aufgeteilt auf A und B, dann von Hand auf C gelegt : alles auf C", () => {
    const kp = { id: "k", kategorie: "frei", betrag: 100, datum: "2026-10-06", verteilungsregel: "aufteilen", aufteilung: [{ baustelle: "A", prozent: 50 }, { baustelle: "B", prozent: 50 }] };
    const r = (d) => Object.fromEntries(rentabilitaetJeBaustelle({ kostenPositionen: [kp], decisions: d, periode: "monat", ankerIso: "2026-10-15" }).zeilen.map((z) => [z.baustelle, z.kosten]));
    expect(r({})).toEqual({ A: 50, B: 50 }); expect(r({ k: { status: "manuell", baustelle: "C" } })).toEqual({ C: 100 });
  });
});
