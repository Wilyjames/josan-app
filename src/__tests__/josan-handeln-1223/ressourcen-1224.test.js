// A4 (24.12.2026) — Fuhrpark, Kraftstoff et Material, comme on parle : chaque phrase trouve son geste ou sa question. Noms et véhicules inventés.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
schalterLeserSetzen(() => KARTE);
const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js");
const { unterwegs } = await import("../../modules/assistent/unterwegs.js");
const { handbuchNebenBefehl } = await import("../../modules/assistent/kiFluss.js");
const { ressourcenOrdre, GESTEN_RESSOURCEN } = await import("../../modules/assistent/handelnRessourcen.js");
const { fahrzeugeImSatz } = await import("../../lib/assistent/fahrzeugImSatz.js");
const { schriftlich } = await import("../../lib/assistent/gesprochen.js");
const { erkennen } = await import("../../lib/assistent/wissen/fragen/erkennen.js");
const { FUHRPARK } = await import("../../lib/assistent/wissen/fragen/leser/fuhrpark.js");
const { KRAFTSTOFF } = await import("../../lib/assistent/wissen/fragen/leser/kraftstoff.js");
const { MATERIAL } = await import("../../lib/assistent/wissen/fragen/leser/material.js");

const JETZT = new Date("2027-01-06T09:00:00Z");   // mercredi
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe" }];
const AUTOS = [{ id: "f1", kennzeichen: "XX-UE 101", name: "Bus 6 (Übung)", status: "verfuegbar", mitarbeiterId: "m1", tuevBis: "2028-01-01" }, { id: "f2", kennzeichen: "XX-UE 103", name: "Kleinwagen 8 (Übung)", status: "verfuegbar", tuevBis: "2028-01-01" },
  { id: "f3", kennzeichen: "XX-UE 104", name: "Bus 5", status: "werkstatt", tuevBis: "2028-01-01" }, { id: "f4", kennzeichen: "XX-UE 105", marke: "Test", modell: "Sprinter", status: "verfuegbar", tuevBis: "2026-12-01" }];
const ANF = [{ id: "a1", status: "eingereicht", maId: "m1", name: "Max Muster", createdAt: "2027-01-05T08:00:00Z", schichtInfo: {} }];
const MAT = { inventar: [{ id: "i1", name: "Warnleuchte (Übung)", bestand: 10, einheit: "Stück" }], bewegungen: [{ id: "b1", typ: "ausgabe", artikelId: "i1", menge: 4, baustelle: "Hanau", empfaenger: "Erika Beispiel", empfaengerId: "m2", ts: "2027-01-04T08:00:00Z" }, { id: "b2", typ: "ausgabe", artikelId: "i1", menge: 1, baustelle: "Hanau", empfaenger: "Ada Fort", empfaengerId: "mx", ts: "2027-01-04T09:00:00Z" }],
  rueckgaben: [{ id: "r1", status: "pruefung", artikelId: "i1", menge: 2, maName: "Erika Beispiel", baustelle: "Hanau" }], verbrauch: [] };
const FP = { fahrzeuge: AUTOS, zuordnungen: [], protokolle: [], fuehrerscheine: {}, ereignisse: [{ id: "e1", typ: "panne", fahrzeugId: "f3", datum: "2027-01-02", panneStatus: "gemeldet" }], fahrzeugAnfragen: [] };
const WELT = { file: {}, wissen: { r_fuhrpark: FP, r_kraftstoff: { anfragen: ANF }, r_material: MAT }, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [] } };
const LESEN = { rsPause: 0, rsFuhrpark: async () => FP, rsKraftstoff: async () => ({ anfragen: ANF }), rsMaterial: async () => MAT };   // le même monde, lu en entier
const K = (drole) => ({ drole, person: { name: "Mia Master" } });
const karte = async (satz, drole = "master") => { const b = bueroBefehl(satz, { welt: WELT, kontext: K(drole), jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext: K(drole), jetzt: JETZT, lesen: LESEN }) : b; };
const id = (satz, drole = "master") => { const b = bueroBefehl(satz, { welt: WELT, kontext: K(drole), jetzt: JETZT }); return (b && b.buero && b.buero.id) || null; };
const halt = (b) => ((b.pruefungen || []).find((p) => p.art === "halt") || {}).text; 
beforeEach(() => { schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein" }); });

it("le véhicule : plaque, nom, modèle, numéro ; deux du même nom restent deux", () => {
  const w = (s) => fahrzeugeImSatz(s, AUTOS).map((f) => f.id);
  expect([w("den XX-UE 103 bitte"), w("Gib Max den Kleinwagen 8"), w("der Sprinter"), w("der 103er"), w("den Bus 6"), w("das Auto"), w("der 999er")]).toEqual([["f2"], ["f2"], ["f4"], ["f2"], ["f1"], [], []]);
  expect(fahrzeugeImSatz("der Sprinter", [...AUTOS, { id: "f9", kennzeichen: "XX-UE 109", marke: "Test", modell: "Sprinter" }])).toHaveLength(2);
});
it("chaque ordre trouve son geste, jamais une nouvelle à écrire", () => {
  const f = [["Gib Max Muster den Kleinwagen 8", "fahrzeug"], ["Gib Max Muster den Sprinter", "fahrzeug"], ["Gib dem Neuen den Schlüssel", "fahrzeug"], ["Nimm Max Muster das Auto weg", "fz_weg"], ["Der Bus 5 ist wieder ganz.", "fz_ganz"], ["Bring den Bus 6 am 12.01.2027 in die Werkstatt", "termin"],
    ["Gib Erika Beispiel eine Warnleuchte", "ausgabe_geben"], ["Gib dem Neuen einen Helm", "ausgabe_geben"], ["Bestell zehn Warnwesten nach", "mt_bestellen"], ["Hol die Warnleuchte von Erika Beispiel zurück", "mt_zurueck"], ["Nimm die Rückgabe an", "mt_zurueck"], ["Ein Funkgerät ist weg", "mt_defekt"], ["Das Signalhorn ist kaputt!", "mt_defekt"],
    ["Lehn die Tankanfrage von Max Muster ab", "tank_entscheiden"], ["Schick die Belege an Lexoffice", "kf_lex"], ["Zieh Max Muster das Tankgeld vom Lohn ab", "kf_lohn"]];
  expect(f.map(([s]) => [s, id(s)])).toEqual(f); for (const [s, i] of f) if (i !== "termin") { expect([s, ressourcenOrdre(s, WELT, K("master"))]).toEqual([s, true]); const u = unterwegs(s, { welt: WELT, kontext: K("master"), jetzt: JETZT, ordre: (x) => !!id(x) }); expect(u && u.satz && (id(u.satz) === id(s) || /^Bereite die Ausgabe vor: 1 Warnleuchte für Erika Beispiel$/u.test(u.satz)) ? null : u, s).toBe(null); }
  expect([id("Lehn die Anfrage ab, zu teuer", "kraftstoff"), id("Gib die Anfrage von Max Muster frei", "kraftstoff"), id("Der Bus 6 ist kaputt", "fuhrpark")]).toEqual(["tank_entscheiden", "tank_entscheiden", "fz_kaputt"]);
});
it("une nouvelle reste une nouvelle, une question une question ; sans le mot Tank, « die Anfrage » n'est au Kraftstoff que pour lui", () => {
  for (const s of ["Gib Max Muster Bescheid, dass der Bus später kommt", "Gib Max Muster die Info, dass das Auto kaputt ist", "Schick Max Muster eine Nachricht: Der Bus 6 ist kaputt", "Sag Erika Beispiel, das Funkgerät ist weg", "Ist der Bus 6 kaputt?", "Wer hat das Signalhorn?", "Lehn die Anfrage ab", "Lehn die Urlaubsanfrage ab"]) expect([s, ressourcenOrdre(s, WELT, K("master"))]).toEqual([s, false]);
  expect(ressourcenOrdre("Lehn die Materialanfrage ab", WELT, K("kraftstoff"))).toBe(false);
  const offen = [{ text: "Schreib Max", f: { kurz: true, art: "praezisierung", weiter: "Schick Max Muster eine Nachricht: ", saetze: [] } }]; expect(unterwegs("Nimm das Auto weg", { welt: WELT, kontext: K("master"), faden: offen, jetzt: JETZT })).not.toBe(null);
});
it("clé éteinte : rien de tout cela", () => { delete KARTE["josan:zwilling_eins_1223"]; for (const s of ["Gib Max Muster den Kleinwagen 8", "Nimm die Rückgabe an"]) { expect(bueroBefehl(s, { welt: WELT, kontext: K("master"), jetzt: JETZT })).toBe(null); expect(unterwegs(s, { welt: WELT, kontext: K("master") })).toBe(null); } });
it("ces gestes écrivent par une porte qui a son retour ; Lexoffice reste ouvert seulement ; et pas de manuel à côté", async () => {
  expect(GESTEN_RESSOURCEN.filter((g) => g.auftrag === "oeffnen").map((g) => g.id)).toEqual(["kf_lex"]); expect(GESTEN_RESSOURCEN.every((g) => g.auftrag && g.recht && g.ansichten)).toBe(true); const { RESSOURCEN_WIDERRUF } = await import("../../lib/assistent/widerruf1224/ressourcen.js"), { ressourcenTueren } = await import("../../modules/assistent/handelnRessourcen.js"); const T = ressourcenTueren();
  for (const [hin, w] of Object.entries(RESSOURCEN_WIDERRUF)) { expect([hin, typeof T[hin], typeof T[w.porte]]).toEqual([hin, "function", "function"]); } const ohneRueckweg = ["materialMeldungZu", "vorschlagAblehnen", "vorschlagUebernehmen", "tankbelegWeg", "wochenArchivieren", "tankbelegAblehnen", "tankbelegTeilEntscheiden", "doppelbelegVerwerfen", "rueckzahlungFordern", "fehlgeldStornieren", "verlustStornieren", "verlustmeldungAblehnen", "fahrzeugAnfrageEntscheiden", "tankungenDatei", "zwillingDruckFest", "fuehrerscheinGeprueft1225"];   // A4 24.12 : l'app n'a pas de porte de retour ; la carte le dit avant le « Ja »
  expect(Object.keys(T).filter((x) => !RESSOURCEN_WIDERRUF[x] && !Object.values(RESSOURCEN_WIDERRUF).some((w) => w.porte === x)).sort()).toEqual([...ohneRueckweg].sort());
  const f = [["Nimm Max Muster das Auto weg", "fahrzeugWegnehmen"], ["Der Bus 5 ist wieder ganz", "fahrzeugWiederDa"], ["Nimm die Rückgabe an", "rueckgabeAnnehmen"], ["Lehn die Tankanfrage von Max Muster ab, zu teuer", "tankanfrageAblehnen"], ["Schick die Belege an Lexoffice", "gehZu"]];
  for (const [s, v] of f) { const b = await karte(s); expect([s, b.auftrag.schritte.map((x) => x.porte)]).toEqual([s, [v]]); expect(handbuchNebenBefehl(b, s, null, "de", K("master"))).toBe(null); }
  expect((await karte("Lehn die Tankanfrage von Max Muster ab, zu teuer")).entwurf.zeilen).toContainEqual(["Dein Grund", "zu teuer"]); expect((await karte("Nimm die Rückgabe an")).entwurf.zeilen).toEqual([["Erika Beispiel", "2 × Warnleuchte (Übung), Hanau"]]);
});
it("ce qui manque se dit, avec ce qui est déjà su ; « dem Neuen » n'est pas deviné", async () => {
  expect(halt(await karte("Gib Max Muster den Kleinwagen 8"))).toContain("Kein Führerschein erfasst");   // S5 25.12 : ohne Tag gilt « ab heute », gefragt wird nur, was wirklich fehlt
  expect(halt(await karte("Gib dem Neuen den Schlüssel"))).toContain("Sag bitte den Namen."); expect(halt(await karte("Gib dem Neuen eine Warnleuchte"))).toContain("Sag bitte den Namen."); expect(halt(await karte("Gib Erika Beispiel einen Helm"))).toBe("„Helm“ steht nicht im Material. Leg den Artikel dort zuerst an.");
  expect(halt(await karte("Lehn die Tankanfrage von Erika Beispiel ab"))).toBe("Von Erika Beispiel wartet keine Tankanfrage auf eine Entscheidung."); expect(halt(await karte("Der Kleinwagen 8 ist wieder da"))).toContain("schon verfügbar"); expect(halt(await karte("Gib Stefan den Bus 6"))).toContain("Mehrere Personen heißen so");
});
it("un profil sans ce domaine reçoit un non, pas les données", async () => { for (const s of ["Nimm Max Muster das Auto weg", "Lehn die Tankanfrage von Max Muster ab", "Nimm die Rückgabe an"]) { const b = await karte(s, "lnb"); expect([s, halt(b), b.entwurf.zeilen]).toEqual([s, "Das gehört nicht zu deinem Bereich.", []]); } });

const WORTE = { personen: MA.map((m) => m.name), baustellen: ["Hanau"], kunden: [], fahrzeuge: AUTOS.flatMap((f) => [f.kennzeichen, f.name || `${f.marke} ${f.modell}`]), artikel: ["Warnleuchte (Übung)"], haeuser: [] };
const frage = (s, drole) => erkennen(schriftlich(s, WORTE, drole), { woerter: WORTE, jetzt: JETZT });
const LESER = { ...FUHRPARK, ...KRAFTSTOFF, ...MATERIAL };
const antwort = (s, drole) => { const f = frage(s, drole); return LESER[f.id].leser({ f, q: { fuhrpark: { kfzKosten: [], versicherungen: [], ...FP }, kraftstoff: { anfragen: ANF, rueckzahlungen: [], belegdifferenzen: [], durchfuehrung: {} }, material: { nichtErhalten: [], ...MAT } }, weeks: [], sd: { mitarbeiter: MA }, leute: MA, jetzt: JETZT, heute: "2027-01-06" }); };
const alles = (a) => [a.kopf, ...(a.zeilen || []).map((x) => x.text), a.grenze || ""].join(" | ");
it("les questions vont à la bonne réponse", () => {
  const f = [["wann muss der 103er zum tüv", "fuhrpark", "fz-f3"], ["Bis wann hat der Bus 6 noch TÜV?", "fuhrpark", "fz-f3"], ["Wer hat kein Auto?", "fuhrpark", "fz-f6"], ["Welche Autos darf morgen keiner fahren?", "fuhrpark", "fz-f8"], ["Wer hat sein Auto noch nicht unterschrieben?", "fuhrpark", "fz-f2"], ["Was kostet uns der Fuhrpark im Monat?", "fuhrpark", "fz-f5"], ["Kann Max Muster am Montag den Kleinwagen 8 haben?", "fuhrpark", "fz-f1"],
    ["Wer hat diese Woche zu viel getankt?", "kraftstoff", "fuel-f5"], ["Ist die Anfrage von Max Muster ok?", "kraftstoff", "fuel-f5"], ["Was ist heute noch zu tun beim Tanken?", "kraftstoff", "fuel-f1"], ["wieso kriegt der max muster so viel tankgeld", "kraftstoff", "fuel-f6"], ["Welche Belege sind noch nicht in Lexoffice?", "kraftstoff", "fuel-f7"],
    ["Was hat Erika Beispiel alles von uns?", "material", "mat-f4"], ["Wer hat die meisten Sachen?", "material", "mat-f4"], ["Welche Rückgaben muss ich noch prüfen?", "material", "mat-f4"], ["Wer hat noch was, obwohl er nicht mehr da ist?", "material", "mat-f4"], ["Was brauch ich morgen für Hanau?", "material", "mat-f1"]];
  expect(f.map(([s, r]) => [s, r, (frage(s, r) || {}).id])).toEqual(f); expect(frage("wann muss der 103er zum tüv", "fuhrpark").fahrzeug).toBe("XX-UE 103");
});
it("et la réponse dit ce qui était demandé", () => {
  expect(alles(antwort("Welche Autos darf morgen keiner fahren?", "fuhrpark"))).toMatch(/2 Fahrzeuge dürfen nicht fahren.*Bus 5.*Werkstatt.*Sprinter.*TÜV abgelaufen/); expect(alles(antwort("Wer hat kein Auto?", "fuhrpark"))).toMatch(/3 Personen haben kein Fahrzeug/);
  expect(alles(antwort("Ist die Anfrage von Max Muster ok?", "kraftstoff"))).not.toContain("€"); expect(alles(antwort("Ist die Anfrage von Erika Beispiel ok?", "kraftstoff"))).toContain("Von Erika Beispiel wartet keine Tankanfrage"); expect(alles(antwort("Was ist heute noch zu tun beim Tanken?", "kraftstoff"))).toContain("1 Tankanfrage entscheiden"); expect(alles(antwort("Welche Belege sind noch nicht in Lexoffice?", "kraftstoff"))).toContain("zweimal versucht");
  expect(alles(antwort("Wer hat noch was, obwohl er nicht mehr da ist?", "material"))).toMatch(/1 Person ist nicht mehr aktiv.*Ada Fort/); expect(alles(antwort("Wer hat die meisten Sachen?", "material"))).toContain("Am meisten hat Erika Beispiel: 4 Stück"); expect(alles(antwort("Welche Rückgaben muss ich noch prüfen?", "material"))).toMatch(/1 Rückgabe wartet.*Erika Beispiel: 2 Stück Warnleuchte/);
});
it("Lexoffice : l'état de chaque Beleg geprüft vient de notre table de suivi ; sans droit, jamais « keiner »", () => {
  const a = (id, name, status = "geprueft") => ({ id, status: "abgeschlossen", maId: id, name, createdAt: "2027-01-02T08:00:00Z", schichtInfo: { datum: "2027-01-02" }, beleg: { id: `k${id}`, status } }); const anfragen = [a("1", "Max Muster"), a("2", "Erika Beispiel"), a("3", "Stefan Probe"), a("4", "Stefan Muster", "eingereicht")];
  const frag = (lexoffice) => { const f = frage("Welche Belege sind noch nicht in Lexoffice?", "kraftstoff"); return alles(LESER[f.id].leser({ f, q: { kraftstoff: { anfragen, rueckzahlungen: [], belegdifferenzen: [], durchfuehrung: {}, lexoffice } }, weeks: [], sd: { mitarbeiter: MA }, leute: MA, jetzt: JETZT, heute: "2027-01-06" })); };
  const t = frag({ recht: true, zeilen: [{ belegId: "k1", drin: true, text: "an Lexoffice gesendet" }, { belegId: "k2", drin: false, text: "Wartet auf Freigabe" }] }); expect(t).toContain("2 geprüfte Tankbelege sind noch nicht in Lexoffice."); expect(t).toContain("Schon in Lexoffice: 1"); expect(t).toMatch(/Erika Beispiel.*Wartet auf Freigabe/); expect(t).toMatch(/Stefan Probe.*noch nicht freigegeben/); expect(t).not.toMatch(/Max Muster|Stefan Muster/);
  expect(frag({ recht: false })).toContain("nicht zu deinem Bereich"); expect(frag(null)).toContain("zweimal versucht"); expect(frag({ recht: true, zeilen: ["k1", "k2", "k3"].map((belegId) => ({ belegId, drin: true })) })).toContain("Alle 3 geprüften Tankbelege sind in Lexoffice");
});
