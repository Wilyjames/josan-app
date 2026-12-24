// GEGENPROBE, ZWEITER TEIL (24.12.2026, COORD 18:54) : derselbe Beweis, mit ALLEM : Lohn (auch vom Server gerechnet, Funktion von Z2),
// Unterkunft, Mietmaterial, Schulung, PSA, Bußgeld (durch seine Tür im Fuhrpark), dazu die sieben Quellen des ersten Teils. Erfundene Welt, Oktober 2026.
// Eine Summe, auf den Cent, an sechs Stellen : Ledger + Lohn, Rentabilität, Kosten & Erlöse, GF-Cockpit, Wirtschaft, Wily (er zählt ohne Lohn und sagt es).
import { it, expect, beforeAll, afterAll, vi } from "vitest";
// Der Bußgeld-Typ des Fuhrparks hängt am Schalter fuhrpark:bussgeld_abzug (in der Produktion an) ; er wird über backendFlag gelesen. Alle anderen Schalter bleiben, wie sie ohne Karte sind.
vi.mock("../../data/backendFlag.js", async (orig) => { const o = await orig(); return { ...o, schalterAn: (d) => (d === "fuhrpark:bussgeld_abzug" ? true : o.schalterAn(d)) }; });
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { demoData } from "../../lib/demoData.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";
import { normSd } from "../../lib/lohn.js";
import { normFin } from "../../lib/geld.js";
import { fuhrparkRepository as F } from "../../modules/fuhrpark/repository.js";
import { materialRepository as M } from "../../modules/material/repository.js";
import { statistikDatenLaden } from "../../modules/statistik/hooks.js";
import { firmenErgebnis, firmenErgebnisse, kostenPostenAus } from "../../modules/statistik/firmenkosten.js";
import { firmenQuellenLesen } from "../../modules/statistik/firmenQuellen.js";
import { lohnQuellenLesen } from "../../modules/statistik/lohnPforte.js";
import { LOHN_SERVER_QUELLEN } from "../../modules/statistik/lohnServer1224.js";
import * as PAKET from "../../../supabase/functions/lohnkosten-rechnen/rechner.gen.js";
import { arbeitgeberSatz } from "../../modules/statistik/arbeitgeberAnteil1224.js";
import { defizitPosten } from "../../modules/statistik/logic.js";
import { anschlussRentab } from "../../modules/statistik/wirtschaftGleich1224.js";
import { pilotUebersicht } from "../../modules/statistik/wirtschaft.js";
import { wirtschaftLage } from "../../modules/statistik/wirtschaftLage.js";
import { monatKosten, summe as wilySumme } from "../../lib/assistent/wissen/fragen/leser/wirtschaft.js";
import { queryClient } from "../../data/queryClient.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const HEUTE = "2026-10-26", MO = "2026-10", R = { rolle: "master" }, ct = (x) => Math.round((+x || 0) * 100);
// Jeder Betrag ist anders : fehlt einer oder zählt einer doppelt, sagt die Differenz welcher.
const SOLL = { leasing: 101, versicherung: 120, panne: 108, material: 100, miete: 1350, kraftstoff: 50, unterkunft: 300, schulung: 80, psa: 25, bussgeld: 35, verwaltung: 70, eigen: 15 };
const sachCt = Object.values(SOLL).reduce((s, n) => s + ct(n), 0);
let st, E, werte, wochen, D, lq, data;

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T10:00:00.000Z`));
  for (const k of Object.keys(MEM)) delete MEM[k];
  const K = { "statistik:kosten_voll_1224": "an", "fuhrpark:bussgeld_abzug": "an" };   // beide wie in der Produktion (Bußgeld-Typ im Fuhrpark) schalterLeserSetzen(() => K);
  setDemo(true); setVerlaufAkteur({ name: "Gegenprobe", rolle: "Geschäftsführung" }); queryClient.clear();
  D = demoData(); const [A, B] = D.stammdaten.mitarbeiter;
  for (const m of [A, B]) { m.eintritt = "2024-01-01"; m.vertrag = "vollzeit"; D.stammdaten.loehne = { ...(D.stammdaten.loehne || {}), [m.id]: { ...((D.stammdaten.loehne || {})[m.id] || {}), std: 20.37 } }; }
  wochen = D.weeks.map(packWeek);
  werte = Object.fromEntries(LOHN_SERVER_QUELLEN.map((k) => [k, null]));
  Object.assign(werte, { "app:stammdaten": D.stammdaten, "state:lohnsaetze": { loehne: D.stammdaten.loehne } });
  for (const [k, v] of Object.entries(werte)) if (v != null) await sSet(k, v);
  // die Sachkosten, jede Quelle einmal
  MEM["state:fuhrpark"] = { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 1", name: "Bus", status: "verfuegbar" }], ereignisse: [], kfzKosten: [], versicherungen: [], zuordnungen: [] };
  MEM["state:material"] = { inventar: [], bewegungen: [], rueckgaben: [], miete: [{ id: "mi-1", bezeichnung: "Minibagger 1,7 t", menge: 3, vermieter: { name: "Muster-Verleih" }, baustelle: "Bau A",
    beginn: "2026-10-06", rueckgabeGeplant: "2026-10-15", rueckgabeIst: "2026-10-15", preisArt: "tag", preis: 45, nebenkosten: [], status: "zurueckgegeben", archiv: null }] };
  MEM["state:verwaltung"] = { schulungen: [{ id: "sch-1", thema: "Sicherungsposten", kosten: SOLL.schulung, datum: "2026-10-08" }],
    kostenPositionen: [{ id: "vw-1", kategorie: "verwaltung", bezeichnung: "Büromiete", betrag: SOLL.verwaltung, datum: "2026-10-05" },
      { id: "vw-2", kategorie: "psa_kleidung", bezeichnung: "Warnwesten", betrag: SOLL.psa, datum: "2026-10-07" }] };
  MEM["state:fuelreq"] = { transaktionen: [], belege: [], anfragen: [{ id: "a1", name: "Max Muster", maId: "m1", status: "angenommen", betragVorschlag: SOLL.kraftstoff, betragFreigegeben: SOLL.kraftstoff, createdAt: "2026-10-12T08:00:00Z", schichtInfo: { baustelle: "Bau A", datum: "2026-10-12" } }] };
  MEM["state:unterkunft"] = { unterkuenfte: [{ id: "h1", name: "Haus Probe", plaetze: 1, kostenMonat: SOLL.unterkunft, baustelle: "Bau A", vertragsBeginn: "2026-10-01", vertragsEnde: "2026-10-31", belegungen: [] }] };
  MEM["state:statistik"] = { zuordnungen: {}, eigeneKosten: [{ id: "ek-1", kategorie: "frei", kategorieFrei: "Gerüst", betrag: SOLL.eigen, datum: "2026-10-09", baustelle: "Bau A", verteilungsregel: "direkt" }] };
  await F.kfzKostenSpeichern({ ...R, art: "leasing", fahrzeugId: "f1", betrag: SOLL.leasing, datum: "2026-10-02" });
  await F.versicherungSpeichern({ ...R, fahrzeugId: "f1", kennzeichen: "XX-UE 1", versicherungsnummer: "V1", beitrag: SOLL.versicherung, von: "2026-10-01", bis: "2026-10-31" });
  await F.ereignisSpeichern({ ...R, typ: "panne", fahrzeugId: "f1", datum: "2026-10-14", beschreibung: "x", kosten: SOLL.panne });
  // Das Bußgeld durch seine echte Tür : ein Ereignis des Fuhrparks vom Typ « bussgeld » (Uhrzeit und Betrag sind Pflicht).
  await F.ereignisSpeichern({ ...R, typ: "bussgeld", fahrzeugId: "f1", datum: "2026-10-13", uhrzeit: "10:15", beschreibung: "zu schnell", kosten: SOLL.bussgeld });
  const a = await M.inventarSpeichern({ rolle: "material", name: "Prüfstück", kategorie: "sonstiges", bestand: 10, mindest: 0, preis: SOLL.material });
  await M.bewegungBuchen({ ...R, artikelId: a.id, typ: "ausgabe", baustelle: "Bau A", menge: 1, wer: "x", empfaenger: "Max Muster" });
  queryClient.clear(); st = await statistikDatenLaden();
  data = { weeks: wochen.map(unpackWeek), stammdaten: normSd(D.stammdaten) }; lq = await lohnQuellenLesen(sGet, data);
  E = firmenErgebnis({ data, fin: normFin(null), fuelwk: {}, rechnreg: { rows: [] }, ist: {}, st, quellen: await firmenQuellenLesen(), periode: "monat", anker: `${MO}-15`, befund: lq.befund, lohnZaehlt: lq.lohnZaehlt });
}, 120000);
afterAll(() => { vi.useRealTimers(); setDemo(false); });

it("① das Ledger : jede Sachquelle einmal im Oktober, auf den Cent", () => {
  const okt = st.alleKosten.filter((p) => String(p.datum || "").slice(0, 7) === MO);
  expect(okt.reduce((s, p) => s + ct(p.betrag), 0), JSON.stringify(st.alleKosten.map((p) => [p.id, p.datum, p.betrag]))).toBe(sachCt);
});

it("①b das Bußgeld hat seinen eigenen Namen : nicht « Reparatur », und es zählt beim Posten Kfz", () => {
  const b = st.alleKosten.filter((p) => p.kategorieFrei === "Bußgeld");
  expect(b.map((p) => [p.quelle, p.betrag, p.datum])).toEqual([["fuhrpark_ereignis", SOLL.bussgeld, "2026-10-13"]]);
  expect(b[0].bezeichnung).toMatch(/^Bußgeld/);
  expect(defizitPosten(b[0].kategorie, b[0].kategorieFrei), "es bleibt beim Posten Kfz").toBe("kfz");
});

it("② der Lohn : was der Server ablegt (brutto) gibt, mit dem Arbeitgeberanteil der Statistik, auf den Cent den Lohn des Schirms", async () => {
  const srv = (await PAKET.rechnen({ monat: MO, werte, wochen, karte: {}, heute: HEUTE })).perioden[MO];
  const bruttoCt = Object.entries(srv).filter(([k]) => k !== "_ts").reduce((s, [, v]) => s + v, 0);
  expect(bruttoCt).toBeGreaterThan(0);
  // Seit der Vereinigung mit Z2 (24.12.) zählt die Statistik die Arbeitgeberanteile zum Lohn (gesetzlicher Satz, oder der eigene aus Lohn › Konditionen).
  const satz = arbeitgeberSatz(data.stammdaten, new Date(`${MO}-15T12:00:00`)), faktor = 1 + (satz ? satz.prozent : 0) / 100;
  expect(Math.abs(ct(E.res.summe.lohn) - Math.round(bruttoCt * faktor)), `Lohn des Schirms ${E.res.summe.lohn} gegen Server ${bruttoCt / 100} × ${faktor}`).toBeLessThanOrEqual(E.res.zeilen.length);   // höchstens ein Cent Rundung je Zeile
  // und über die Ablage gelesen (Profil ohne Sätze) : genau derselbe Lohn, auf den Cent
  const ohneSaetze = { weeks: data.weeks, stammdaten: normSd({ ...D.stammdaten, loehne: {}, zuschlaege: undefined, funktionsZusaetze: undefined, vma: undefined }) };
  const X = firmenErgebnis({ data: ohneSaetze, fin: normFin(null), fuelwk: {}, rechnreg: { rows: [] }, ist: {}, st, quellen: await firmenQuellenLesen(), periode: "monat", anker: `${MO}-15`, lohnAgregate: { [MO]: srv }, befund: lq.befund, lohnZaehlt: lq.lohnZaehlt });
  expect(ct(X.res.summe.lohn), "Lohn aus der Ablage des Servers = Lohn des Schirms").toBe(ct(E.res.summe.lohn));
});

it("③ eine Summe an sechs Stellen : Sachkosten + Lohn", async () => {
  const S = E.res.summe, sollCt = sachCt + ct(S.lohn);
  expect(ct(S.kosten), "Rentabilität").toBe(sollCt);
  const KE = firmenErgebnisse({ data, fin: normFin(null), fuelwk: {}, rechnreg: { rows: [] }, ist: {}, st, quellen: await firmenQuellenLesen(), perioden: [{ periode: "monat", anker: `${MO}-15` }], befund: lq.befund, lohnZaehlt: lq.lohnZaehlt });
  expect(ct(KE[0].res.summe.kosten), "Kosten & Erlöse").toBe(sollCt);
  expect(kostenPostenAus(S).reduce((s, p) => s + ct(p.betrag), 0), "GF-Cockpit").toBe(sollCt);
  const A = anschlussRentab(E.res);
  expect(ct(A.baustellen.kosten) + ct(A.firma.betrag), "Wirtschaft, Anschluss").toBe(sollCt);
  const pilot = pilotUebersicht({ zeilen: E.res.zeilen });
  expect(pilot.rows.reduce((s, r) => s + ct(r.kosten), 0), "Cockpit, Zeilen").toBe(ct(A.baustellen.kosten));
  // Der Satz der Lage : stehen Kosten ohne Baustelle in der Summe, nennt er sie ; sonst ist die Summe der Zeilen schon die der Firma.
  const satz = wirtschaftLage({ rows: pilot.rows, heute: HEUTE, zeitraum: MO, firma: A.firma }).satz;
  expect(satz).toContain(A.firma.betrag > 0 ? "wie in der Rentabilität" : "Ergebnis zusammen");
  expect(ct(A.firma.kosten), "Wirtschaft, Summe der Firma").toBe(sollCt);
  const wily = monatKosten({ q: { wirtschaftKosten: { positionen: st.alleKosten, einstellungen: st.einstellungen } }, f: {} }, MO, []);
  expect(ct(wilySumme(wily)) + ct(S.lohn), "Wily (ohne Lohn) + Lohn : " + JSON.stringify([...wily])).toBe(sollCt);
});

it("④ ein Profil ohne Lohnsätze liest dieselbe Summe aus der Ablage des Servers", async () => {
  const srv = (await PAKET.rechnen({ monat: MO, werte, wochen, karte: {}, heute: HEUTE })).perioden[MO];
  const ohneSaetze = { weeks: data.weeks, stammdaten: normSd({ ...D.stammdaten, loehne: {}, zuschlaege: undefined, funktionsZusaetze: undefined, vma: undefined }) };
  const X = firmenErgebnis({ data: ohneSaetze, fin: normFin(null), fuelwk: {}, rechnreg: { rows: [] }, ist: {}, st, quellen: await firmenQuellenLesen(), periode: "monat", anker: `${MO}-15`, lohnAgregate: { [MO]: srv }, befund: lq.befund, lohnZaehlt: lq.lohnZaehlt });
  expect(X.ausAgregat).toBe(true);
  expect(ct(X.res.summe.kosten), "Statistiker ohne Sätze").toBe(ct(E.res.summe.kosten));
});

it("⑤ September und November : nur der Lohn dieser Monate, keine Sachkosten wandern", async () => {
  for (const m of ["2026-09", "2026-11"]) {
    const X = firmenErgebnis({ data, fin: normFin(null), fuelwk: {}, rechnreg: { rows: [] }, ist: {}, st, quellen: await firmenQuellenLesen(), periode: "monat", anker: `${m}-15`, befund: lq.befund, lohnZaehlt: lq.lohnZaehlt });
    expect(ct(X.res.summe.kosten) - ct(X.res.summe.lohn), m).toBe(0);
  }
});
