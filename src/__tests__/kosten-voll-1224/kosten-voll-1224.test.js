// STATISTIK (A4, 24.12.2026) : un coût connu par champ, posé par la vraie porte, relu dans le Ledger de la Statistik et dans la Rentabilität du mois. Monde inventé.
import { it, expect, beforeEach } from "vitest";
const { MEM, setDemo } = await import("../../lib/storage.js");
const { fuhrparkRepository: F } = await import("../../modules/fuhrpark/repository.js");
const { materialRepository: M } = await import("../../modules/material/repository.js");
const { statistikDatenLaden } = await import("../../modules/statistik/hooks.js");
const { firmenErgebnis } = await import("../../modules/statistik/firmenkosten.js");
const { queryClient } = await import("../../data/queryClient.js");
const { berlinTag } = await import("../../lib/dates.js");
const H = berlinTag(new Date()), mo = H.slice(0, 7), R = { rolle: "master" };
const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js"); const K = {}; schalterLeserSetzen(() => K);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); K["statistik:kosten_voll_1224"] = "an"; });
const lesen = async (anker = new Date(), periode = "monat") => { queryClient.clear(); const st = await statistikDatenLaden(); const e = firmenErgebnis({ data: { weeks: [], stammdaten: { mitarbeiter: [] } }, fin: {}, fuelwk: {}, rechnreg: {}, ist: {}, st, quellen: null, periode, anker }); return { pos: st.alleKosten.filter((p) => p.quelle !== "schulung"), kosten: e.res.summe.kosten }; };
const leerFp = { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 1", name: "Bus", status: "verfuegbar" }], ereignisse: [], kfzKosten: [], versicherungen: [], zuordnungen: [] };
const leer = () => { MEM["state:fuhrpark"] = structuredClone(leerFp); MEM["state:material"] = { inventar: [], bewegungen: [], rueckgaben: [], miete: [] }; MEM["state:verwaltung"] = { kostenPositionen: [], schulungen: [] }; MEM["state:fuelreq"] = { anfragen: [], transaktionen: [], belege: [] }; MEM["state:unterkunft"] = { unterkuenfte: [] }; MEM["state:statistik"] = { eigeneKosten: [], zuordnungen: {} }; };
const messen = async (was, soll, tun) => { leer(); const vor = await lesen(); await tun(); const n = await lesen(), summe = (l) => l.reduce((a, p) => a + p.betrag, 0);
  expect([was, Math.round((summe(n.pos) - summe(vor.pos)) * 100) / 100, Math.round((n.kosten - vor.kosten) * 100) / 100]).toEqual([was, soll, soll]); };
const art = () => M.inventarSpeichern({ rolle: "material", name: "Prüfstück", kategorie: "sonstiges", bestand: 10, mindest: 0, preis: 100 });
const aus = (a, menge = 1, b = "Bau A") => M.bewegungBuchen({ ...R, artikelId: a.id, typ: "ausgabe", baustelle: b, menge, wer: "x", empfaenger: "Max Muster" });
const rueck = (a, zustand, b = "Bau A", menge = 1) => M.bewegungBuchen({ ...R, artikelId: a.id, typ: "rueckgabe", baustelle: b, menge, wer: "Max Muster", zustand });
it("Kfz-Kosten, Versicherung, Ereignisse : jeder Betrag kommt einmal an", async () => {
  for (const [a, b] of [["leasing", 101], ["kfz_steuer", 102], ["versicherung", 103], ["reparatur", 104], ["sonstiges", 105]]) await messen("Kfz " + a, b, () => F.kfzKostenSpeichern({ ...R, art: a, fahrzeugId: "f1", betrag: b, datum: H }));
  const v = (x) => F.versicherungSpeichern({ ...R, fahrzeugId: "f1", kennzeichen: "XX-UE 1", versicherungsnummer: "V1", beitrag: 120, ...x });
  await messen("Versicherung dieser Monat", 120, () => v({ von: mo + "-01", bis: mo + "-28" }));
  await messen("Versicherung nur von", 120, () => v({ von: mo + "-01" }));
  await messen("Versicherung ohne Datum", 120, () => v({}));
  await messen("Versicherung + bezahlt im Ledger", 120, async () => { const p = await v({ von: mo + "-01", bis: mo + "-28" }); await F.kfzKostenSpeichern({ ...R, art: "versicherung", fahrzeugId: "f1", versicherungId: p.id, betrag: 120, datum: H }); });
  await messen("Versicherung + Beitrag bis Januar", 150, () => v({ von: mo + "-01", bis: mo + "-28", beitragBisJanuar: 30 }));
  const er = (typ, kosten) => F.ereignisSpeichern({ ...R, typ, fahrzeugId: "f1", datum: H, beschreibung: "x", kosten });
  for (const t of ["panne", "unfall", "wartung", "tuev", "sonstiges"]) await messen("Ereignis " + t, 108, () => er(t, 108));
  await messen("Panne + Rechnung im Ledger", 109, async () => { const e = await er("panne", 109); await F.kfzKostenSpeichern({ ...R, art: "reparatur", fahrzeugId: "f1", ereignisId: e.id, betrag: 109, datum: H }); });
}, 60000);
it("Material : ausgegeben, zurück, verloren, kaputt, repariert, umgelagert, später festgestellt", async () => {
  await messen("Material ausgegeben", 100, async () => { await aus(await art()); });
  await messen("Material zurück", 0, async () => { const a = await art(); await aus(a); await rueck(a, "gut"); });
  await messen("Verlust auf der Baustelle", 100, async () => { const a = await art(); await aus(a); await M.verlustBuchen({ ...R, artikelId: a.id, art: "verlust", baustelle: "Bau A", menge: 1, grund: "weg" }); });
  await messen("Schaden auf der Baustelle", 100, async () => { const a = await art(); await aus(a); await M.verlustBuchen({ ...R, artikelId: a.id, art: "schaden", baustelle: "Bau A", menge: 1, grund: "kaputt" }); });
  await messen("Defekt zurück", 100, async () => { const a = await art(); await aus(a); await rueck(a, "defekt"); });
  await messen("Defekt zurück, verschrottet", 100, async () => { const a = await art(); await aus(a); await rueck(a, "defekt"); await M.defektErledigen({ ...R, artikelId: a.id, menge: 1, art: "verschrottet", grund: "x" }); });
  await messen("Defekt zurück, repariert", 0, async () => { const a = await art(); await aus(a); await rueck(a, "defekt"); await M.defektErledigen({ ...R, artikelId: a.id, menge: 1, art: "repariert", grund: "x" }); });
  await messen("Schaden, repariert", 0, async () => { const a = await art(); await aus(a); await M.verlustBuchen({ ...R, artikelId: a.id, art: "schaden", baustelle: "Bau A", menge: 1, grund: "kaputt" }); await M.defektErledigen({ ...R, artikelId: a.id, menge: 1, art: "repariert", grund: "x" }); });
  await messen("Verlust nachträglich", 100, async () => { const a = await art(); await M.verlustFeststellen({ ...R, artikelId: a.id, baustelle: "Bau A", menge: 1, grund: "fehlt" }); });
  await messen("Verlust nachträglich, storniert", 0, async () => { const a = await art(); const v1 = await M.verlustFeststellen({ ...R, artikelId: a.id, baustelle: "Bau A", menge: 1, grund: "fehlt" }); await M.verlustNachtraeglichStornieren(v1.eintrag.id, "x", "Irrtum", R); });
  await messen("Transfer A nach B", 100, async () => { const a = await art(); await aus(a); await M.transferBuchen({ ...R, artikelId: a.id, vonBaustelle: "Bau A", nachBaustelle: "Bau B", menge: 1, wer: "x", grund: "Umzug", empfaenger: "Erika Beispiel" }); });
  await messen("Transfer defekt A nach B", 100, async () => { const a = await art(); await aus(a); await M.transferBuchen({ ...R, artikelId: a.id, vonBaustelle: "Bau A", nachBaustelle: "Bau B", menge: 1, wer: "x", grund: "Umzug", empfaenger: "Erika Beispiel", zustand: "defekt" }); });
  await messen("Material ohne Preis", 0, async () => { const a = await M.inventarSpeichern({ rolle: "material", name: "OP", kategorie: "sonstiges", bestand: 10, mindest: 0 }); await aus(a); });
}, 60000);
it("Kraftstoff : Vorschuss, geprüfter Beleg, Rückzahlung", async () => {
  const kf = (extra, belege = [], mehr = {}) => async () => { MEM["state:fuelreq"] = { anfragen: [{ id: "a1", name: "Max Muster", maId: "m1", status: "angenommen", betragVorschlag: 50, betragFreigegeben: 50, createdAt: H + "T08:00:00Z", schichtInfo: { baustelle: "Bau A", datum: H }, ...extra }], transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 50, gesendetAm: H + "T09:00:00Z" }], belege, ...mehr }; };
  await messen("Kraftstoff Vorschuss", 50, kf({}));
  await messen("Kraftstoff Beleg 40 geprüft", 40, kf({}, [{ id: "b1", transaktionId: "t1", status: "geprueft", belegBetrag: 40, geprueftAm: H + "T10:00:00Z" }]));
  await messen("Kraftstoff Beleg 60 geprüft", 60, kf({}, [{ id: "b1", transaktionId: "t1", status: "geprueft", belegBetrag: 60, geprueftAm: H + "T10:00:00Z" }]));
  await messen("Kraftstoff besondere Fahrt", 50, kf({ schichtInfo: null, besonderheit: true }));
  await messen("Kraftstoff Rückzahlung 50 erledigt", 0, kf({}, [], { rueckzahlungen: [{ id: "r", anfrageId: "a1", status: "erledigt", betrag: 50, erledigtAm: H + "T11:00:00Z" }] }));
}, 60000);
const monat = (n) => new Date(new Date().getFullYear(), new Date().getMonth() + n, 10);
it("Versicherung ohne Datum : nur im Monat der Eingabe, nicht in jedem ; Schalter aus : wie gestern", async () => {
  leer(); await F.versicherungSpeichern({ ...R, fahrzeugId: "f1", kennzeichen: "XX-UE 1", versicherungsnummer: "V1", beitrag: 120 });
  const je = async () => { const l = []; for (const n of [-1, 0, 1]) l.push((await lesen(monat(n))).kosten); return l; };
  expect(await je()).toEqual([0, 120, 0]); delete K["statistik:kosten_voll_1224"]; expect(await je()).toEqual([120, 120, 120]);
}, 60000);
it("die Reparatur steht an ihrem Tag und auf der Baustelle des Defekts ; die älteste zuerst, nie mehr als kaputt war", async () => {
  const { kostenAusMaterial } = await import("../../modules/statistik/sammler.js"); const t = (d) => `2026-11-${d}T10:00:00Z`, b = (id, typ, d, baustelle, menge, x = {}) => ({ id, artikelId: "a", typ, ts: t(d), baustelle, menge, ...x });
  const material = { inventar: [{ id: "a", name: "Leuchte", preis: 10 }], bewegungen: [b("1", "ausgabe", "01", "A", 2), b("2", "ausgabe", "02", "B", 2), b("3", "rueckgabe", "03", "A", 2, { zustand: "defekt" }), b("4", "rueckgabe", "04", "B", 2, { zustand: "defekt" }), b("5", "defekt_erledigt", "05", null, 1, { art: "verschrottet" }), b("6", "defekt_erledigt", "06", null, 2, { art: "repariert" })] };
  const l = kostenAusMaterial(material); expect(l.filter((x) => x.quelle === "material_repariert").map((x) => [x.baustelle, x.betrag, x.datum])).toEqual([["A", -10, "2026-11-06"], ["B", -10, "2026-11-06"]]); expect(l.reduce((s, x) => s + x.betrag, 0)).toBe(20); expect(new Set(l.map((x) => x.id)).size).toBe(l.length);
});
it("der Preis eines später festgestellten Verlusts bleibt der von damals", async () => {
  leer(); const a = await art(); await M.verlustFeststellen({ ...R, artikelId: a.id, baustelle: "Bau A", menge: 1, grund: "fehlt" }); await M.inventarFeld(a.id, "preis", 300, R);
  expect((await lesen()).kosten).toBe(100);
});
it("Überwachung, Kosten je Abteilung : Fuhrpark mit Pannen und Versicherungen, Material mit Verbrauch und Verlust ; Schalter aus : wie gestern", async () => {
  const { kostenJeAbteilung, kostenPeriode } = await import("../../modules/koordination/kostenAbteilung.js");
  const fp = { ...leerFp, kfzKosten: [{ id: "k", art: "leasing", fahrzeugId: "f1", betrag: 100, datum: "2026-11-10" }], ereignisse: [{ id: "e", typ: "panne", fahrzeugId: "f1", datum: "2026-11-11", kosten: 50 }], versicherungen: [{ id: "v", fahrzeugId: "f1", von: "2026-11-01", bis: "2026-12-31", beitrag: 600 }] };
  const mat = { inventar: [{ id: "a", name: "Leuchte", preis: 10 }], bewegungen: [{ id: "1", artikelId: "a", typ: "ausgabe", ts: "2026-11-10T10:00:00Z", baustelle: "A", menge: 2 }], miete: [] };
  const je = (art) => { const t = kostenJeAbteilung({ periode: kostenPeriode(art, "2026-11-10"), lesbar: (v) => ["fzkosten", "material"].includes(v), material: true, geldSichtbar: true, quellen: { fuhrpark: { kfzKosten: fp.kfzKosten, voll: fp }, material: { miete: [], heute: "2026-11-30", voll: mat } } }); return ["fuhrpark", "material"].map((r) => t.zeilen.find((z) => z.rolle === r).betrag); };
  expect(je("monat")).toEqual([450, 20]); expect(je("woche")).toEqual([220, 20]); expect(je("tag")).toEqual([110, 20]); delete K["statistik:kosten_voll_1224"]; expect(je("monat")).toEqual([100, 0]);
});
