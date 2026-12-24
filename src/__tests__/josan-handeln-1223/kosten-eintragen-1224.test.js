// A4 (24.12.2026) — les coûts qui manquent, inscrits en parlant : la carte, la question quand il manque quelque chose, l'écriture par la vraie porte, le retour. Monde inventé, magasin de démonstration.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {}, LAGER = new Map(), kopie = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)));
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), sGet: async (k, d) => kopie(LAGER.get(k)) ?? d, sSet: async (k, v) => { LAGER.set(k, kopie(v)); return true; } }));
schalterLeserSetzen(() => KARTE);
const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { ressourcenOrdre, ressourcenTueren } = await import("../../modules/assistent/handelnRessourcen.js"), { tagMitJahr, kostenBetrag } = await import("../../modules/assistent/voll1224/rsKosten.js"), { RESSOURCEN_WIDERRUF } = await import("../../lib/assistent/widerruf1224/ressourcen.js");
const JETZT = new Date("2026-12-24T09:00:00Z"), MA = [{ id: "m1", name: "Max Muster" }];
const FP = () => ({ fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 101", name: "Bus 6", status: "verfuegbar" }, { id: "f2", kennzeichen: "XX-UE 103", name: "Kleinwagen 8", status: "verfuegbar" }], zuordnungen: [], protokolle: [], kfzKosten: [], fahrzeugAnfragen: [], einstellungen: {},
  ereignisse: [{ id: "e1", typ: "panne", fahrzeugId: "f2", datum: "2026-12-03", panneStatus: "erledigt" }], versicherungen: [{ id: "v1", fahrzeugId: "f2", versicherungsnummer: "UE-77", beitrag: 0, status: "aktiv" }] });
const MAT = () => ({ inventar: [{ id: "i1", name: "Warnweste", bestand: 40, einheit: "Stück", preis: 0 }, { id: "i2", name: "Warnleuchte", bestand: 10, einheit: "Stück", preis: 20 }], bewegungen: [{ id: "b1", typ: "ausgabe", artikelId: "i1", menge: 4, baustelle: "Hanau", ts: "2026-12-01T08:00:00Z" }, { id: "b2", typ: "ausgabe", artikelId: "i2", menge: 1, baustelle: "Hanau", ts: "2026-12-01T08:00:00Z" }], rueckgaben: [], verbrauch: [] });
const fp = () => LAGER.get("state:fuhrpark"), mat = () => LAGER.get("state:material");
const welt = () => ({ file: {}, wissen: { r_fuhrpark: fp(), r_material: mat() }, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [] } }), K = (drole) => ({ drole, person: { name: "Mia Master" } }), LESEN = { rsPause: 0, rsFuhrpark: async () => kopie(fp()), rsMaterial: async () => kopie(mat()) };
const karte = async (satz, drole = "master") => { const b = bueroBefehl(satz, { welt: welt(), kontext: K(drole), jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: welt(), kontext: K(drole), jetzt: JETZT, lesen: LESEN }) : b; };
const halt = (b) => ((b.pruefungen || []).find((p) => p.art === "halt") || {}).text, zeile = (b, n) => (b.entwurf.zeilen.find((z) => z[0] === n) || [])[1], offen = (b) => (b.pruefungen || []).filter((p) => p.art === "offen").map((p) => p.text).join(" ");
const ja = async (b) => { const [s] = b.auftrag.schritte, r = await ressourcenTueren()[s.porte]({ ...s.args, von: "Mia Master" }); return { s, r, zurueck: () => ressourcenTueren()[RESSOURCEN_WIDERRUF[s.porte].porte]({ ...s.args, ergebnis: r, von: "Mia Master" }) }; };
/** Die Antwort auf Wilys Frage, wie im Gespräch : der Satz geht weiter. */
const weiter = (b, antwort) => unterwegs(antwort, { welt: welt(), kontext: K("master"), jetzt: JETZT, faden: [{ text: "", f: b.antwort }] }).satz;
beforeEach(() => { schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); LAGER.clear(); LAGER.set("state:fuhrpark", FP()); LAGER.set("state:material", MAT()); });

it("Preis : Karte, Ja, Rückgängig ; der erste Preis gilt auch für das Ausgegebene, und das Zurück lässt keinen falschen Preis hängen", async () => {
  const b = await karte("Setz den Preis von Warnweste auf 12,50 Euro"); expect([zeile(b, "Preis bisher"), zeile(b, "Preis neu")]).toEqual(["keiner", "12,50 € je Stück"]); expect(offen(b)).toContain("zählt in der Statistik jetzt mit diesem Preis");
  const x = await ja(b); expect(x.r.ok).toBe(true); expect(mat().inventar[0].preis).toBe(12.5); expect(await x.zurueck()).toEqual({ ok: true }); expect(mat().inventar[0].preis).toBe(0); expect(mat().bewegungen[0].preis).toBeUndefined();
});
it("ein neuer Preis : das schon Ausgegebene behält den alten ; ein inzwischen geänderter Preis wird nicht überschrieben", async () => {
  const b = await karte("Die Warnleuchte kostet jetzt 24 Euro"); expect(zeile(b, "Preis bisher")).toBe("20,00 €"); const x = await ja(b); expect(mat().bewegungen[1].preis).toBe(20); mat().inventar[1].preis = 30; expect((await x.zurueck()).refus.code).toBe("geaendert"); expect(mat().inventar[1].preis).toBe(30);
  expect(halt(await karte("Setz den Preis von Warnleuchte auf 30 Euro"))).toContain("kostet schon"); expect(halt(await karte("Setz den Preis von Warnweste auf 12 Euro oder 14 Euro"))).toContain("mehrere Beträge");
});
it("fehlt der Betrag, fragt Wily, und die Zahl allein genügt", async () => {
  const b = await karte("Setz den Preis von Warnweste"); expect(b.antwort.saetze.at(-1).text).toContain("Was kostet 1 Stück?"); const s = weiter(b, "12"); expect(s).toBe("Setz den Preis von Warnweste auf 12"); expect(zeile(await karte(s), "Preis neu")).toBe("12,00 € je Stück");
  const k = await karte("Trag für Bus 6 Kosten ein"); expect(k.antwort.vorschlaege.map((c) => c.text)).toEqual(["Kfz-Steuer", "Leasing", "Reparatur", "Sonstiges"]);
  for (const [i, art] of [[0, "kfz_steuer"], [1, "leasing"], [2, "reparatur"], [3, "sonstiges"]]) { const f = await karte(k.antwort.vorschlaege[i].frage); expect(f.antwort.saetze.at(-1).text).toContain("Wie viel hat das gekostet?"); const e = await karte(weiter(f, "340")); expect([e.auftrag.schritte[0].args.art, e.auftrag.schritte[0].args.betrag]).toEqual([art, 340]); }
});
it("Fahrzeugkosten : mit Tag, an die Panne desselben Tages, doppelt wird gesagt, und zurück", async () => {
  const b = await karte("Trag für Kleinwagen 8 Reparatur 340 Euro vom 3.12. ein"); expect([zeile(b, "Betrag"), zeile(b, "Datum"), zeile(b, "Gehört zu")]).toEqual(["340,00 €", "03.12.2026", "Panne vom 03.12.2026"]);
  const x = await ja(b); expect(fp().kfzKosten).toEqual([expect.objectContaining({ fahrzeugId: "f2", art: "reparatur", betrag: 340, datum: "2026-12-03", ereignisId: "e1" })]); expect(offen(await karte("Trag für Kleinwagen 8 Reparatur 340 Euro vom 3.12. ein"))).toContain("stehen an diesem Tag schon da");
  expect(await x.zurueck()).toEqual({ ok: true }); expect(fp().kfzKosten).toEqual([]); expect((await x.zurueck()).refus.code).toBe("weg");
  const r = await karte("Trag für den Bus 6 neue Reifen 280 Euro ein"); expect([zeile(r, "Wofür"), zeile(r, "Datum")]).toEqual(["Reifen", "24.12.2026"]); expect(offen(r)).toContain("Du hast keinen Tag genannt"); expect(halt(await karte("Trag für den Bus 6 Reparatur 10 Euro vom 31.02. ein"))).toContain("Diesen Tag gibt es nicht");
});
it("Versicherung : fehlt die Nummer, fragt Wily ; ein Vertrag ohne Beitrag wird ergänzt, nicht doppelt angelegt", async () => {
  const b = await karte("Versicherung für den Bus 6 480 Euro ab 1.1. bis 31.12."); expect(b.antwort.saetze.at(-1).text).toContain("Welche Versicherungsnummer"); const n = await karte(weiter(b, "UE-4711"));
  expect([zeile(n, "Versicherungsnummer"), zeile(n, "Beitrag"), zeile(n, "Zeitraum")]).toEqual(["UE-4711", "480,00 €", "ab 01.01.2027 bis 31.12.2027"]); const x = await ja(n); expect(fp().versicherungen).toHaveLength(2); expect(await x.zurueck()).toEqual({ ok: true }); expect(fp().versicherungen.map((v) => v.id)).toEqual(["v1"]);
  const e = await karte("Trag für Kleinwagen 8 die Versicherung ein"); expect(e.antwort.saetze.at(-1).text).toContain("Wie hoch ist der Beitrag?"); const y = await karte(weiter(e, "600")); expect(offen(y)).toContain("ergänzt, nicht neu angelegt"); const z = await ja(y); expect(fp().versicherungen).toEqual([expect.objectContaining({ id: "v1", beitrag: 600, versicherungsnummer: "UE-77" })]); expect(await z.zurueck()).toEqual({ ok: true }); expect(fp().versicherungen[0].beitrag).toBe(0);
});
it("die Rechte bleiben : ein anderes Profil bekommt keine Karte, nur wer es macht ; Fragen und Nachrichten bleiben, was sie sind", async () => {
  for (const s of ["Setz den Preis von Warnweste auf 12 Euro", "Trag für Bus 6 Reparatur 340 Euro ein"]) { const b = await karte(s, "statistiker"); expect([halt(b), b.entwurf.zeilen]).toEqual(["Das gehört nicht zu deinem Bereich.", []]); expect(b.antwort.saetze.map((x) => x.text).join(" ")).toContain("Soll ich es weitergeben?"); }
  expect((await ressourcenTueren().artikelPreisSetzen({ id: "i1", alt: 0, wert: 5, profil: "lohn" })).refus.code).toBe("kein_recht"); expect(mat().inventar[0].preis).toBe(0);
  for (const s of ["Was kostet die Warnweste?", "Welche Artikel haben keinen Preis", "Schick Max Muster eine Nachricht: Die Warnweste kostet 12 Euro", "Welche Kosten hat der Bus 6", "Lege einen Werkstatt-Termin für den Bus 6 am 12.01.2027 an", "Ist die Versicherung für den Bus 6 bezahlt?"]) expect([s, ressourcenOrdre(s, welt(), K("master"))]).toEqual([s, false]);
});
it("Tage ohne Jahr und Beträge", () => {
  expect([tagMitJahr("3.12.", "2026-12-24"), tagMitJahr("28.12.", "2026-12-24"), tagMitJahr("1.1.", "2026-12-24", "nah"), tagMitJahr("gestern", "2026-12-24"), tagMitJahr("30.02.", "2026-12-24"), tagMitJahr("5.6.27", "2026-12-24")]).toEqual(["2026-12-03", "2025-12-28", "2027-01-01", "2026-12-23", "", "2027-06-05"]);
  expect([kostenBetrag("auf 1.250,50"), kostenBetrag("Betrag 340"), kostenBetrag("für 8 Stück"), kostenBetrag("nichts")]).toEqual([1250.5, 340, null, null]);
});
