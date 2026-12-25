// Z1, 25.12.2026 (Ordre du Chef 14:10) : die Knöpfe in Fuhrpark und Kraftstoff, die noch keinen Auftrag hatten. Jeder Auftrag in 20 Sätzen (fuhrmehr.txt, kraftmehr.txt, chefmehr.txt), dann die Karten selbst.
import { it, expect, beforeEach, vi } from "vitest";
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { nurFrage } = await import("../../../lib/assistent/wissen/planbar1224.js"), { an, sag, saetze, richtig, welt, jetzt, F, N } = await import("./_welt.js"), { mehrWort, MEHR_SATZ } = await import("../../../modules/assistent/voll1224/mehrWort1225.js"), { FUHRKRAFTMEHR_GESTEN, fuhrKraftMehrTueren } = await import("../../../modules/assistent/voll1224/fuhrKraftMehr1225.js"); beforeEach(an);
const LISTEN = [["fuhrmehr", "fuhrpark", []], ["fuhrmehr", "chefin", ["Verbrauch eintragen"]], ["fuhrmehr", "master", ["Verbrauch eintragen"]], ["chefmehr", "chefin", []], ["chefmehr", "master", []], ["kraftmehr", "kraftstoff", []], ["kraftmehr", "chefin", []], ["kraftmehr", "master", []]];   // « Verbrauch eintragen » allein, ohne Fahrzeug : in der Leitung kann es auch Material sein
it.each(LISTEN)("jeder Satz findet seine Karte : %s, %s", (liste, drole, offen) => {
  const l = saetze(liste), zahl = {}; for (const { t } of l) zahl[t] = (zahl[t] || 0) + 1; for (const t of Object.keys(zahl)) expect(zahl[t], t).toBeGreaterThanOrEqual(20);
  expect(l.filter(({ s }) => !offen.includes(s)).filter(({ t, s }) => !richtig(sag(s, drole), t)).map(({ t, s }) => `${t} ← ${s} → ${sag(s, drole).satz}`)).toEqual([]);
}, 120000);
it("der fertige Satz einer Karte bleibt, wie er ist", () => { for (const [liste, drole] of LISTEN) for (const { s } of saetze(liste)) { const r = mehrWort(s, { welt, kontext: { drole }, jetzt }); if (r && r.satz) { expect(MEHR_SATZ.test(r.satz), r.satz).toBe(true); expect(nurFrage(r.satz, drole), r.satz).toBe(false); } } }, 60000);
it("eine Frage, ein anderes Profil, ein anderer Auftrag : von hier nichts", () => {
  for (const q of ["Wer hat das Tankgeld nicht zurückgezahlt?", "Welches Fahrzeug ist verkauft?", "Lösch den Werkstatt-Termin vom Kombi 4", "Lösch die doppelte Schadensmeldung am Kombi 4", "Nimm das fehlende Geld bei Joris zurück: war doch da"]) expect(mehrWort(q, { welt, kontext: { drole: "chefin" }, jetzt }), q).toBe(null);
  for (const drole of ["lohn", "material", "teamleiter", "mitarbeiter", null]) expect(mehrWort("Lösch den Bus 5", { welt, kontext: { drole }, jetzt })).toBe(null);
});
const { KNOPFREST_GESTEN, knopfRestTueren } = await import("../../../modules/assistent/voll1224/knopfRest1225.js"), rest = (satz, drole, q) => KNOPFREST_GESTEN.find((x) => x.re.test(satz)).lesen({ satz, welt, jetzt, kontext: { drole, person: { name: "Eva Probe" } }, lesen: { rsFuhrpark: async () => q, rsMaterial: async () => q, verbrauchRegeln: async () => ({ schwelleProzent: 20, wegToleranzProzent: 0 }) } });
it("Protokoll, Toleranzen, QR je Stück : alt und neu stehen da, Unsinn geht nicht", async () => {
  const q = { fahrzeuge: F, zuordnungen: [], ereignisse: [], protokolle: [{ id: "p0", fahrzeugId: "f3", art: "uebernahme", maName: "Alt", ts: "2026-12-01T08:00:00Z" }, { id: "p1", fahrzeugId: "f3", art: "uebernahme", maName: "Joris Fernbach", mitarbeiterIdVorher: null, ts: "2026-12-20T08:00:00Z", km: 100 }] };
  expect((await rest("Übergabeprotokoll widerrufen Kombi 4", "fuhrpark", q)).halt).toMatch(/^Warum/u); expect((await rest("Übergabeprotokoll widerrufen Kombi 4: Falsches Fahrzeug", "fuhrpark", q)).schritt.args).toMatchObject({ id: "p1", grund: "Falsches Fahrzeug" }); expect((await rest("Übergabeprotokoll widerrufen Bus 5: Falsch", "fuhrpark", q)).halt).toMatch(/kein gültiges/u);
  expect((await rest("Weg-Toleranz auf 10 Prozent", "kraftstoff")).schritt.args).toMatchObject({ feld: "wegToleranzProzent", wert: 10, vorher: 0 }); expect((await rest("Weg-Toleranz auf 300 Prozent", "kraftstoff")).halt).toMatch(/0 bis 100/u); expect((await rest("Toleranz beim Tankgeld auf 20 Prozent", "kraftstoff")).halt).toMatch(/schon so/u);
  const m = { inventar: [{ id: "x", name: "Scheibe", kategorie: "sh2_scheiben" }], bewegungen: [], qrEinzelKategorien: {} }; expect((await rest("Eigener QR-Code je Stück für Sh2-Scheiben ein", "material", m)).schritt.args).toMatchObject({ kategorie: "sh2_scheiben", an: true }); expect((await rest("Eigener QR-Code je Stück für Sh2-Scheiben aus", "material", m)).halt).toMatch(/schon so/u);
  const T = knopfRestTueren(); for (const n of ["protokollWiderrufen1225", "tankToleranz1225", "qrJeStueck1225"]) expect((await T[n]({ profil: "mitarbeiter", schreibRechte: {}, id: "p1", feld: "schwelleProzent", wert: 5, vorher: 20, kategorie: "sh2_scheiben", an: true })).ok, n).not.toBe(true);
});
// ---- die Karten ----
const karte = (satz, drole, q) => { const g = FUHRKRAFTMEHR_GESTEN.find((x) => x.re.test(satz)); return g.lesen({ satz, welt, jetzt, kontext: { drole, person: { name: "Eva Probe" } }, lesen: { rsFuhrpark: async () => q, rsKraftstoff: async () => q } }); };
const fuhr = (mehr = {}) => ({ fahrzeuge: F, zuordnungen: [], ereignisse: [], dokumente: [], protokolle: [], kosten: [], versicherungen: [], anfragen: [], ...mehr }), jo = N.find((x) => x.name.startsWith("Joris"));
const tank = { anfragen: [{ id: "a1", maId: jo.id, name: jo.name, status: "abgelehnt", schichtInfo: { datum: "2026-12-22" } }, { id: "a2", maId: "m3", name: "Enno Sandmark", status: "angenommen", betragFreigegeben: 40, schichtInfo: { datum: "2026-12-23" } }], transaktionen: [{ id: "t1", anfrageId: "a1" }], rueckzahlungen: [{ id: "r1", anfrageId: "a1", maId: jo.id, maName: jo.name, betrag: 40, status: "offen" }] };
it("Fahrzeug löschen : wer es noch hat, gibt es erst zurück ; ohne Grund wird gefragt", async () => {
  expect((await karte("Fahrzeug löschen Kombi 4: Verkauft", "fuhrpark", fuhr())).halt).toMatch(/^Joris Fernbach hat das Fahrzeug noch/u);
  const ohne = await karte("Fahrzeug löschen Bus 5", "fuhrpark", fuhr()); expect(ohne.schritt).toBeUndefined(); expect(ohne.halt).toMatch(/^Warum/u);
  const k = await karte("Fahrzeug löschen Bus 5: Verkauft", "fuhrpark", fuhr()); expect(k.schritt.args).toMatchObject({ id: "f4", grund: "Verkauft" });
});
it("Verbrauch : der alte Wert steht dabei, Unsinn wird nicht eingetragen", async () => {
  const k = await karte("Eigener Verbrauch Bus 5: 7,5 Liter", "fuhrpark", fuhr()); expect(k.schritt.args).toMatchObject({ id: "f4", wert: 7.5, vorher: null }); expect((await karte("Eigener Verbrauch Bus 5: 75 Liter", "fuhrpark", fuhr())).halt).toMatch(/kann nicht stimmen/u);
});
it("Tankanfrage : wieder öffnen und Betrag ändern gehen nur bei der richtigen Anfrage, mit Grund", async () => {
  expect((await karte("Entscheidung zur Tankanfrage von Joris Fernbach zurücknehmen", "kraftstoff", tank)).halt).toMatch(/^Warum/u);
  expect((await karte("Entscheidung zur Tankanfrage von Joris Fernbach zurücknehmen: Versehen", "kraftstoff", tank)).schritt.args).toMatchObject({ anfrageId: "a1", war: "abgelehnt", grund: "Versehen" });
  expect((await karte("Tankanfrage von Enno Sandmark auf 45,50 Euro: Weg länger", "kraftstoff", tank)).schritt.args).toMatchObject({ anfrageId: "a2", betrag: 45.5, vorher: 40 });
  expect((await karte("Tankanfrage von Joris Fernbach auf 50 Euro: Weg länger", "kraftstoff", tank)).halt).toMatch(/keine Tankanfrage/u); expect((await karte("Tankanfrage von Enno Sandmark auf 40 Euro: x x x", "kraftstoff", tank)).halt).toMatch(/schon so/u);
});
it("fehlendes Geld : die Karte sagt, was danach mit dem Lohn geht", async () => {
  const k = await karte("Als fehlendes Geld buchen bei Joris Fernbach: Meldet sich nicht", "kraftstoff", tank); expect(k.schritt.args).toMatchObject({ id: "r1", transaktionId: "t1" }); expect(k.offen.join(" ")).toMatch(/Der Lohn kann/u); expect((await karte("Als fehlendes Geld buchen bei Enno Sandmark: x x x", "kraftstoff", tank)).halt).toMatch(/nichts offen/u);
});
it("Reparatur : entschieden wird nur, was bei der Leitung liegt ; der Fuhrpark selbst entscheidet nicht", async () => {
  const q = fuhr({ ereignisse: [{ id: "e1", typ: "panne", fahrzeugId: "f4", panneStatus: "an_leitung", kosten: 640, beschreibung: "Kupplung" }, { id: "e2", typ: "panne", fahrzeugId: "f4", panneStatus: "gemeldet", beschreibung: "Licht" }] });
  expect((await karte("Genehmige die Reparatur von Bus 5", "chefin", q)).schritt.args).toMatchObject({ pannen: ["e1"], status: "freigegeben" }); expect((await karte("Lehn die Reparatur von Bus 5 ab: Zu teuer", "chefin", q)).schritt.args).toMatchObject({ pannen: ["e1"], status: "abgelehnt", grund: "Zu teuer" });
  expect((await karte("Lehn die Reparatur von Bus 5 ab", "chefin", q)).halt).toMatch(/^Warum/u); expect((await karte("Genehmige die Reparatur von Bus 5", "fuhrpark", q)).halt).toMatch(/Geschäftsführung/u); expect((await karte("Genehmige die Reparatur von Kombi 3", "chefin", q)).halt).toMatch(/keine Reparatur/u);
});
it("ohne Schreibrecht macht keine Tür etwas", async () => { const T = fuhrKraftMehrTueren(), p = { von: "Eva Probe", profil: "mitarbeiter", schreibRechte: {} }; for (const n of ["fahrzeugQrPdf", "fahrzeugLoeschen1225", "fahrzeugVerbrauch1225", "reparaturEntscheiden1225"]) { const r = await T[n]({ ...p, id: "f4", ids: ["f4"], wert: 7, vorher: null, grund: "Test" }); expect(r.ok, n).not.toBe(true); } });
