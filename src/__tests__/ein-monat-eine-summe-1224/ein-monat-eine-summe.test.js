// GEGENPROBE (24.12.2026, FONCTIONS-1 mit Z2 und A4) : EIN erfundener Monat, jede Quelle EINMAL, durch ihre echte Tür.
// Dann dieselbe Summe, auf den Cent, an fünf Stellen : Rentabilität, Kosten & Erlöse, GF-Cockpit, Wirtschaft (Cockpit und Satz), Wily.
import { it, expect, beforeEach } from "vitest";
const { MEM, setDemo } = await import("../../lib/storage.js");
const { fuhrparkRepository: F } = await import("../../modules/fuhrpark/repository.js");
const { materialRepository: M } = await import("../../modules/material/repository.js");
const { statistikDatenLaden } = await import("../../modules/statistik/hooks.js");
const { firmenErgebnis, firmenErgebnisse, kostenPostenAus } = await import("../../modules/statistik/firmenkosten.js");
const { anschlussRentab } = await import("../../modules/statistik/wirtschaftGleich1224.js");
const { wirtschaftLage } = await import("../../modules/statistik/wirtschaftLage.js");
const { pilotUebersicht } = await import("../../modules/statistik/wirtschaft.js");
const { monatKosten, summe: wilySumme } = await import("../../lib/assistent/wissen/fragen/leser/wirtschaft.js");
const { queryClient } = await import("../../data/queryClient.js");
const { berlinTag } = await import("../../lib/dates.js");
const H = berlinTag(new Date()), mo = H.slice(0, 7), R = { rolle: "master" }, ct = (x) => Math.round((+x || 0) * 100);
const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js"); const K = {}; schalterLeserSetzen(() => K);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); K["statistik:kosten_voll_1224"] = "an"; });
const WELT = { data: { weeks: [], stammdaten: { mitarbeiter: [] } }, fin: {}, fuelwk: {}, rechnreg: {}, ist: {} };

// Jede Quelle einmal. Der Betrag ist bei jeder anders : fehlt einer oder zählt einer doppelt, sagt die Differenz welcher.
const SOLL = { leasing: 101, versicherung: 120, panne: 108, material: 100, kraftstoff: 50, verwaltung: 70, eigen: 15 };
async function monatFuellen() {
  MEM["state:fuhrpark"] = { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 1", name: "Bus", status: "verfuegbar" }], ereignisse: [], kfzKosten: [], versicherungen: [], zuordnungen: [] };
  MEM["state:material"] = { inventar: [], bewegungen: [], rueckgaben: [], miete: [] };
  MEM["state:verwaltung"] = { schulungen: [], kostenPositionen: [{ id: "vw-1", kategorie: "verwaltung", bezeichnung: "Büromiete", betrag: SOLL.verwaltung, datum: H }] };
  MEM["state:fuelreq"] = { transaktionen: [], belege: [], anfragen: [{ id: "a1", name: "Max Muster", maId: "m1", status: "angenommen", betragVorschlag: SOLL.kraftstoff, betragFreigegeben: SOLL.kraftstoff, createdAt: H + "T08:00:00Z", schichtInfo: { baustelle: "Bau A", datum: H } }] };
  MEM["state:unterkunft"] = { unterkuenfte: [] };
  MEM["state:statistik"] = { zuordnungen: {}, eigeneKosten: [{ id: "ek-1", kategorie: "frei", kategorieFrei: "Gerüst", betrag: SOLL.eigen, datum: H, baustelle: "Bau A", verteilungsregel: "direkt" }] };
  await F.kfzKostenSpeichern({ ...R, art: "leasing", fahrzeugId: "f1", betrag: SOLL.leasing, datum: H });
  await F.versicherungSpeichern({ ...R, fahrzeugId: "f1", kennzeichen: "XX-UE 1", versicherungsnummer: "V1", beitrag: SOLL.versicherung, von: mo + "-01", bis: mo + "-28" });
  await F.ereignisSpeichern({ ...R, typ: "panne", fahrzeugId: "f1", datum: H, beschreibung: "x", kosten: SOLL.panne });
  const a = await M.inventarSpeichern({ rolle: "material", name: "Prüfstück", kategorie: "sonstiges", bestand: 10, mindest: 0, preis: SOLL.material });
  await M.bewegungBuchen({ ...R, artikelId: a.id, typ: "ausgabe", baustelle: "Bau A", menge: 1, wer: "x", empfaenger: "Max Muster" });
}
const sollCt = Object.values(SOLL).reduce((s, n) => s + ct(n), 0);

it("ein Monat, jede Quelle einmal : dieselbe Summe in Rentabilität, Kosten & Erlöse, GF-Cockpit, Wirtschaft und bei Wily", async () => {
  await monatFuellen(); queryClient.clear();
  const st = await statistikDatenLaden();
  const quelle = Object.fromEntries(st.alleKosten.map((p) => [p.id, p.betrag]));
  expect(st.alleKosten.reduce((s, p) => s + ct(p.betrag), 0), "Ledger : " + JSON.stringify(quelle)).toBe(sollCt);

  // 1 · Rentabilität
  const E = firmenErgebnis({ ...WELT, st, quellen: null, periode: "monat", anker: new Date() }), S = E.res.summe;
  expect(ct(S.kosten), "Rentabilität, Summe Kosten").toBe(sollCt);
  // 2 · Kosten & Erlöse : dieselbe Rechnung über die Reihe der Perioden
  const KE = firmenErgebnisse({ ...WELT, st, quellen: null, perioden: [{ periode: "monat", anker: new Date() }] });
  expect(ct(KE[0].res.summe.kosten), "Kosten & Erlöse").toBe(sollCt);
  // 3 · GF-Cockpit : die Posten der Summe
  expect(kostenPostenAus(S).reduce((s, p) => s + ct(p.betrag), 0), "GF-Cockpit, Posten").toBe(sollCt);
  // 4 · Wirtschaft : Zeilen + Kosten ohne Baustelle = Summe ; die Zeilen des Cockpits tragen dieselben Kosten ; der Satz nennt das Ergebnis der Firma
  const A = anschlussRentab(E.res);
  expect(ct(A.baustellen.kosten) + ct(A.firma.betrag), "Wirtschaft, Anschluss").toBe(sollCt);
  const pilot = pilotUebersicht({ zeilen: E.res.zeilen });
  expect(pilot.rows.reduce((s, r) => s + ct(r.kosten), 0), "Cockpit, Zeilen").toBe(ct(A.baustellen.kosten));
  const lage = wirtschaftLage({ rows: pilot.rows, heute: H, zeitraum: mo, firma: A.firma });
  if (A.firma.betrag > 0) expect(lage.satz).toContain("wie in der Rentabilität");
  // 5 · Wily : « Was kostet der Monat ? » (ohne Lohn : hier gibt es keinen)
  const wily = monatKosten({ q: { wirtschaftKosten: { positionen: st.alleKosten, einstellungen: st.einstellungen } }, f: {} }, mo, []);
  expect(ct(wilySumme(wily)), "Wily, Kosten des Monats : " + JSON.stringify([...wily])).toBe(sollCt);
}, 60000);

it("der Monat davor und der Monat danach : 0 €, nichts wandert", async () => {
  await monatFuellen(); queryClient.clear();
  const st = await statistikDatenLaden(), d = new Date();
  for (const n of [-1, 1]) {
    const anker = new Date(d.getFullYear(), d.getMonth() + n, 10);
    expect(ct(firmenErgebnis({ ...WELT, st, quellen: null, periode: "monat", anker }).res.summe.kosten), "Monat " + n).toBe(0);
  }
}, 60000);
