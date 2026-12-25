// ZWILLING-SMART-4, 25.12.2026 — was Wily verstand und nicht tun konnte (Liste FONCTIONS-MANQUANTES-27-1225) : der Satz, das « Ja », die Daten nachgelesen, dann zurück. Echte Türen, erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { klartext } = await import("../../modules/assistent/voll1224/klartext1225.js");
const JETZT = new Date(), T = (n) => new Date(JETZT.getTime() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), DE = (iso) => iso.split("-").reverse().join("."), sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const mo = (() => { let n = 0; while (new Date(`${T(n)}T12:00:00Z`).getUTCDay() !== 1) n -= 1; return T(n); })(), naechsterMontag = (() => { let n = 1; while (new Date(`${T(n)}T12:00:00Z`).getUTCDay() !== 1) n += 1; return T(n); })();
const LEUTE = [["m1", "Dario Beispiel"], ["m2", "Bruno Probe"], ["m3", "Joris Fernbach"], ["m4", "Arvid Brachfeld"]].map(([id, name]) => ({ id, name }));
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: LEUTE, kunden: [] }, weeks: [{ tag: "KWx", monday: mo, blocks: ["Musterstadt Gbf", "Probeheim Strecke"].map((t) => ({ titles: sieben(() => t), days: sieben(() => ({ uhrzeit: "06:00-14:00" })), pers: [] })) }] } };
const K = (drole) => ({ drole, person: { name: "Mia Master" } }), clone = (x) => JSON.parse(JSON.stringify(x)), fuhr = () => MEM["state:fuhrpark"], haus = (i) => MEM["state:unterkunft"].unterkuenfte[i];
const sagen = (satz, k) => klartext(satz, { welt: WELT, kontext: k, jetzt: JETZT }) || satz;
const karte = (satz, k) => { const b = bueroBefehl(sagen(satz, k), { welt: WELT, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext: k, jetzt: JETZT, lesen: { rsPause: 0 } }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), grund = (b) => ((b.pruefungen || []).at(-1) || {}).text || "", zeile = (b, n) => ((b.entwurf.zeilen.find((z) => z[0] === n)) || [])[1];
const gut = async (satz, k) => { const b = await karte(satz, k); expect(b, satz).toBeTruthy(); expect(b.blockiert, `${satz}: ${grund(b)}`).toBe(false); const lauf = await auftragAusfuehren(b.auftrag, { akteur: { name: "Mia Master", rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" }); expect(lauf.ok, `${satz}: ${JSON.stringify(lauf.bericht)}`).toBe(true); return { b, lauf }; };
const weg = async (lauf) => { const r = await rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } }); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); };
const wer = (id) => fuhr().fahrzeuge.find((f) => f.id === id).mitarbeiterId || null, perioden = () => fuhr().zuordnungen.map((z) => [z.fahrzeugId, z.mitarbeiterId, z.von.slice(0, 10), (z.bis || "").slice(0, 10)].join("|")).sort();
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an";
  const fz = (id, kz, name, m) => ({ id, kennzeichen: kz, name, typ: "auto", status: "verfuegbar", mitarbeiterId: m, tuevBis: T(400) }), fs = (id) => [id, { id: `fs${id}`, maId: id, nummer: "UEB-1", klassen: "B", gueltigBis: T(900), geprueftAm: T(-10), createdAt: T(-10) }];
  MEM["state:fuhrpark"] = { fahrzeuge: [fz("f6", "XX-UE 105", "Bus 6", null), fz("f7", "XX-UE 106", "Kleinwagen 7", "m1"), fz("f4", "XX-UE 103", "Kombi 4", null)], zuordnungen: [{ id: "z7", fahrzeugId: "f7", mitarbeiterId: "m1", mitarbeiterName: "Dario Beispiel", von: `${T(-40)}T00:00:00.000Z`, bis: null }], fuehrerscheine: Object.fromEntries([fs("m1"), fs("m2")]), kfzKosten: [], einstellungen: {},
    ereignisse: [{ id: "e1", fahrzeugId: "f6", typ: "panne", datum: T(-2), beschreibung: "Spiegel rechts abgebrochen", panneStatus: "gemeldet", kosten: null }, { id: "e2", fahrzeugId: "f6", typ: "panne", datum: T(-1), beschreibung: "Bremse schleift", panneStatus: "gemeldet", kosten: null }] };
  const art = (id, name) => ({ id, name, kategorie: "absperrung", einheit: "Stück", bestand: 30, mindest: 1 }), aus = (id, a, menge, ort) => ({ id, artikelId: a, typ: "ausgabe", menge, baustelle: ort, wer: "Lager", empfaenger: "Dario Beispiel", ts: `${T(-5)}T08:00:00.000Z` });
  MEM["state:material"] = { inventar: [art("a1", "Absperrgitter"), art("a2", "Warnleuchte")], bewegungen: [aus("b1", "a1", 10, "Musterstadt Gbf"), aus("b2", "a2", 4, "Musterstadt Gbf"), aus("b3", "a2", 2, "Probeheim Strecke")], rueckgaben: [], verbrauch: [], miete: [] };
  const uk = (id, name, bel) => ({ id, name, adresse: "Weg 1", plaetze: 4, betten: ["Bett 1", "Bett 2", "Bett 3", "Bett 4"], kostenMonat: 0, notiz: "", zahlungen: [], belegungen: bel });
  MEM["state:unterkunft"] = { unterkuenfte: [uk("u1", "Haus Übungsblick", [{ id: "h1", maId: "m3", name: "Joris Fernbach", von: T(-9), bis: "", bett: "Bett 1" }, { id: "h2", maId: "m2", name: "Bruno Probe", von: T(-9), bis: "", bett: "Bett 3" }]), uk("u2", "Pension Probe", [{ id: "h3", maId: "m1", name: "Dario Beispiel", von: T(-9), bis: "", bett: "Bett 2" }])] };
  MEM["state:projekte"] = [{ id: "p1", titel: "Projekt Übung Eins", pnr: "P-9001", anrs: [], baustellen: ["Musterstadt Gbf", "Probeheim Strecke"] }]; });

it("Material : alles von einer Baustelle, und nur von dieser ; zurück ist alles wieder draußen", async () => {
  const L = await import("../../modules/material/logic.js"), draussen = () => MEM["state:material"].inventar.map((a) => JSON.stringify(L.artikelStand(a, MEM["state:material"].bewegungen, { verbrauch: [] }).jeBaustelle)), vor = draussen();
  const { b, lauf } = await gut("musterstadt is fertig, hol allet zurück ins lager", K("material")); expect(b.entwurf.zeilen.map((z) => z[1])).toEqual(expect.arrayContaining(["10 zurück ins Lager", "4 zurück ins Lager"])); expect(draussen().join()).not.toContain("Musterstadt Gbf\":1"); expect(draussen()[1]).toContain('"Probeheim Strecke":2'); await weg(lauf); expect(draussen()).toEqual(vor);
  const leer = await karte("Hol das ganze Material von Musterstadt Gbf zurück ins Lager", K("lohn")); expect(!leer || leer.blockiert).toBe(true);
});
it("Fuhrpark : der Spiegel ist gemacht, die Bremse bleibt offen, die Kosten stehen drin", async () => {
  const e = (id) => fuhr().ereignisse.find((x) => x.id === id).panneStatus, { b, lauf } = await gut("dr spiegel am bus sechs isch gmacht, hot 240 euro koscht", K("fuhrpark")); expect(zeile(b, "Offene Meldung")).toContain("Spiegel rechts"); expect([e("e1"), e("e2")]).toEqual(["erledigt", "gemeldet"]); expect(JSON.stringify([fuhr().kfzKosten, fuhr().ereignisse.map((x) => x.kosten)])).toContain("240");
  await weg(lauf); expect([e("e1"), e("e2")]).toEqual(["gemeldet", "gemeldet"]); expect(JSON.stringify(fuhr().kfzKosten.filter((k) => !k.deletedAt))).not.toContain("240");
  expect(grund(await karte("Der Kratzer am Bus 6 ist repariert", K("fuhrpark")))).toContain("kein offener Schaden"); expect(b.pruefungen.map((p) => p.text).join()).not.toContain("nicht eingetragen");
});
it("Fuhrpark : ab Montag ein anderes Auto, das alte wird am Tag davor frei ; zurück steht alles wie vorher", async () => {
  const vor = [perioden(), wer("f7"), wer("f4")], { b, lauf } = await gut("tausch em dario sein kleinwaga gega da kombi vier, ab mondag", K("fuhrpark")), davor = new Date(Date.parse(`${naechsterMontag}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
  expect(zeile(b, "Ab")).toBe(`${DE(naechsterMontag)}, ohne Ende`); expect(perioden()).toEqual([`f4|m1|${naechsterMontag}|`, `f7|m1|${T(-40)}|${davor}`].sort()); await weg(lauf); expect([perioden(), wer("f7"), wer("f4")]).toEqual(vor);
  const ohne = await karte("Gib Joris Fernbach ab Montag den Kombi 4", K("fuhrpark")); expect(ohne.blockiert).toBe(true); expect(grund(ohne)).toContain("Führerschein");
});
it("Unterkunft : zwei tauschen im selben Haus das Bett ; in zwei Häusern das Haus", async () => {
  const betten = () => haus(0).belegungen.filter((b) => !b.bis).map((b) => `${b.name}:${b.bett}`).sort(), vor = betten(), { lauf } = await gut("joris und bruno tauschen zimmer, die schnarchen", K("unterkunft")); expect(betten()).toEqual(["Bruno Probe:Bett 1", "Joris Fernbach:Bett 3"]); await weg(lauf); expect(betten()).toEqual(vor);
  const b = await karte("Tausche die Betten von Joris Fernbach und Dario Beispiel am " + DE(T(2)), K("unterkunft")); expect(b.blockiert, grund(b)).toBe(false); expect(b.auftrag.schritte.map((s) => s.porte)).toEqual(["unterkunftAuszug", "unterkunftAuszug", "unterkunftBelegen", "unterkunftBelegen"]); expect(zeile(b, "Joris Fernbach")).toBe("Haus Übungsblick, neu Pension Probe");
  const einer = await karte("Tausche die Betten von Joris Fernbach und Arvid Brachfeld", K("unterkunft")); expect(einer.blockiert).toBe(true); expect(grund(einer)).toContain("beide");
});
it("Kraftstoff : ein Projekt mit zwei Baustellen wird nicht geraten", async () => { const b = await karte("Buch den Beleg von Arvid Brachfeld vom 21.12.2026 auf Projekt Übung Eins", K("kraftstoff")); expect(b.blockiert).toBe(true); expect(grund(b)).toContain("welche?"); });
it("die Sprache : jeder Satz findet seinen Auftrag, und Ähnliches bleibt, wie es ist", () => {
  const j = new Date("2026-12-24T09:00:00Z"), g = (s, r) => klartext(s, { welt: WELT, kontext: K(r), jetzt: j });
  expect(g("alles von dieser woche was in ordnung ist kannst du frei geben", "kraftstoff")).toBe("Gib alle unauffälligen Belege von dieser Woche frei"); expect(g("alles von dieser woche was in ordnung ist kannst du frei geben", "lohn") || "").not.toContain("Belege");
  expect(g("markiere mir das mal als auffällig den beleg mit den hundert vierzig litern", "kraftstoff")).toBe("Markier den Beleg mit 140 Liter als auffällig"); expect(g("bei der tankung vom arvid am montag fehlt die baustelle das war probe heim", "kraftstoff")).toBe("Buch den Beleg von Arvid Brachfeld vom 21.12.2026 auf Probeheim Strecke");
  expect(g("dr Kloiwaga 8 für da Bruno am Donnerschdag nächschde Woch, der fährt alloi", "fahrgemeinschaft")).toBe("Leg eine Fahrt an am 31.12.2026, Fahrer Bruno Probe, Auto Kleinwagen 8"); expect(g("kopier mer die Woch riwwer uff die nägschd", "einsatzleiter")).toBe("Kopier die KW 52 nach KW 53");
  expect(g("Regen zu viel, wir hören auf elf Uhr, schreib das und frag Büro ob andere Arbeit gibt", "teamleiter")).toBe("Frag die Einsatzleitung: Wir hören heute um 11:00 Uhr auf, wegen Regen. Gibt es heute andere Arbeit für mein Team?"); expect(g("erinner mi am 4. januar an d versicherung vom kleinwaga acht", "fuhrpark")).toBe("Erinner mich am 04.01.2027 an: Versicherung von Kleinwagen 8");
  for (const [s, r] of [["Der Spiegel am Bus 6 muss noch repariert werden", "fuhrpark"], ["Wer hat das Material zurück ins Lager gebracht?", "material"], ["Joris und Bruno tauschen nicht das Zimmer", "unterkunft"], ["kopier mir den montag auf dienstag", "einsatzleiter"]]) expect([s, /^(?:Der Schaden|Hol das ganze|Tausche die Betten|Kopier die KW)/u.test(g(s, r) || "")]).toEqual([s, false]);
});
