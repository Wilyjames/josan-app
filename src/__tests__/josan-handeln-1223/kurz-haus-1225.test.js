// WILY (A5, 25.12.2026) : die kurzen Sätze von Unterkunft, Fahrgemeinschaft, Kraftstoff, Lohn und den übrigen Abteilungen (kurzHaus1225.js, kurzBuero1225.js, freieSaetzeHaus1225.js). Links, wie man es sagt ; rechts der Satz für die Karte oder die Frage. Erfundene Namen.
import { it, expect, vi, beforeEach } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "smart.staffelstab_lage": "ein" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" })); beforeEach(() => schalterLeserSetzen(() => KARTE));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { teileOrdre } = await import("../../modules/assistent/korrektur1224.js"), { istAenderungsauftrag } = await import("../../lib/assistent/auftragOffen1224.js");
const NAMEN = ["Sverre Morgental", "Joris Fernbach", "Bruno Probst-Probe", "Dario Beispiel", "Enno Sandmark", "Alba Testmann", "Arvid Brachfeld", "Cleo Musterfeld", "Linus Tannreich", "Elif Übungsberg"], MA = NAMEN.map((name, i) => ({ id: `m${i}`, name })), t7 = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const ORTE = ["Testdorf BÜ", "Musterstadt Gbf", "Beispielhausen Bf", "Probeheim Strecke", "Übungstal Tunnel"], U = ["Haus Übungsblick", "Pension Probe", "Wohnung Modell"].map((name, i) => ({ id: `u${i}`, name }));
const WOCHE = { tag: "28.12-03.01.27", monday: "2026-12-28", blocks: ORTE.map((o, i) => ({ titles: t7(() => o), days: t7(() => ({ uhrzeit: "06:00-14:00" })), pers: i ? [] : [{ perDay: t7((d) => (d ? {} : { gemeldet: "Cleo Musterfeld", maId: "m7", funktion: "SI" })) }] })) };
const WELT = { wissen: { r_unterkuenfte: U }, file: { unterkuenfte: U }, unterkuenfte: U, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [WOCHE], unterkuenfte: U } }, JETZT = new Date("2026-12-25T09:00:00Z");
const ordre = (drole) => (s) => !!bueroBefehl(s, { welt: WELT, kontext: { drole, person: { name: "Vera Büro" } }, jetzt: JETZT });
const satz = (drole, q) => { const u = unterwegs(q, { welt: WELT, kontext: { drole, person: { name: "Vera Büro" } }, faden: [], jetzt: JETZT, ordre: ordre(drole) }); return (u && u.satz) || null; };

it.each([
  ["fahrgemeinschaft", "mach ma ne neue truppe für mittwoch: sverre fährt, dario und cleo mit, geht nach probeheim", "Lege für Mittwoch eine Fahrt nach Probeheim Strecke an, Fahrer Sverre Morgental, mit Dario Beispiel und Cleo Musterfeld"],
  ["fahrgemeinschaft", "kombi 3 springt nich an!! setz die leude in den kastenwagen 2", "Kastenwagen 2 statt Kombi 3"],
  ["fahrgemeinschaft", "für den tunnel brauch ich noch'n fahrer nachts, frag ma alba und arvid ob einer kann", "Wir brauchen noch einen Fahrer für Übungstal Tunnel in der Nacht. Kann einer von euch fahren?"],
  ["unterkunft", "mach vertrag wohnung modell länger bis ende märz", "Verlängere den Vertrag von Wohnung Modell bis 31.03.2027"],
  ["unterkunft", "cleo kommt nicht, bett weg machen", "Storniere die Unterkunft von Cleo Musterfeld"],
  ["unterkunft", "Setz Alba von der Wohnung Modell ins Haus Übungsblick um.", "Zieh Alba Testmann heute in das Haus Übungsblick um"],
  ["unterkunft", "neue haus: Gästehaus Muster, 6 bett, 28 euro", "Lege die Unterkunft Gästehaus Muster an: 28 Euro je Nacht, 6 Betten"],
  ["unterkunft", "schlüssel zwei hat jetzt bruno", "Bruno Probst-Probe hat den Schlüssel 2 der Unterkunft bekommen"],
  ["kraftstoff", "der enno hat bar bezahlt, 50 euro, das müssten wir ihm, wie heißt das, erstatten", "Enno Sandmark 50 Euro erstatten"],
  ["kraftstoff", "schreib doch dem bruno, oder besser gleich allen, dass die belege bis zum 30. da sein müssen", "Schick allen eine Nachricht: Die Belege müssen bis zum 30.12.2026 da sein"],
  ["kraftstoff", "alles was geprüft ist, also von dezember, kannst du ans büro, nein, an die buchhaltung geben", "Geprüfte Tankbelege Dezember übernehmen, bis 01.01.2027"],
  ["lohn", "azk von bruno korrigieren minus 4,5 std, die waren doppelt gebucht im november", "Korrigiere das Zeitkonto von Bruno Probst-Probe um -4,5 Stunden im November: doppelt gebucht"],
  ["lohn", "nimm die dezemberabrechnung von enno wieder zurück, da fehlt der feiertagszuschlag", "Nimm die Freigabe von Enno Sandmark zurück: Feiertagszuschlag fehlt"],
  ["einsatzleiter", "Cleo kommt Montag eine Stunde später.", "Cleo Musterfeld kommt am Montag erst um 7:00 Uhr"],
  ["einsatzleiter", "Nimm Dario aus der Schicht am Freitag raus und such mir Ersatz.", "Such Ersatz für Dario Beispiel am Freitag"],
  ["fuhrpark", "windschutzscheibe vom kombi 3 is gerissen, muss repariert werden", "Panne am Kombi 3: Windschutzscheibe gerissen"],
  ["fuhrpark", "bus 5 braucht neue reifen mach nen termin am 7. januar", "Leg für Bus 5 eine Wartung am 07.01. an: Neue Reifen"],
  ["material", "elif bringt morgen 2 warngeräte zurück, trag ein", "Nimm 2 Warngeräte von Elif Übungsberg zurück"],
  ["material", "zähl die handlampen neu, es sind 17", "Setze den Bestand von Handlampen auf 17"],
  ["projektmanager", "leg ein neues projekt an für kunde zwei, bahnsteig sanierung, start 1. februar", "Lege ein neues Projekt an: Bahnsteig Sanierung, Kunde Zwei"],
  ["projektmanager", "Schreib der Einsatzleitung, dass Projekt Übung Drei eine Woche früher startet.", "Frag die Einsatzleitung: Bitte beachtet, dass Projekt Übung Drei eine Woche früher startet"],
  ["verwaltung", "Schick Enno eine Erinnerung, dass sein Ausweis fehlt.", "Schick Enno Sandmark eine Nachricht: Dein Ausweis fehlt. Kümmere dich bitte darum."],
  ["verwaltung", "Stell Arvid vom 4. bis 8. Januar Urlaub ein.", "Trag Urlaub für Arvid Brachfeld vom 04.01. bis 08.01. ein"],
  ["master", "gib alba den zugang zum fuhrpark", "Gib Alba Testmann die Rolle Fuhrpark"],
])("Auftrag, %s : %s", (drole, q, soll) => expect(satz(drole, q)).toContain(soll));
it("zwei Aufträge in einem Satz bleiben zwei Karten in einer", () => { const s = satz("fahrgemeinschaft", "jetzt um halb sieben: elif is nich am treffpunkt, streich die für heut und sach dem büro bescheid"); expect(teileOrdre(s, ordre("fahrgemeinschaft"), WELT)).toEqual(["Nimm Elif Übungsberg heute aus der Fahrgemeinschaft", "frag die Einsatzleitung: Elif Übungsberg war heute nicht am Treffpunkt. Bitte kümmert euch."]); });
it("« dienstach » ist ein Tag : die Karte nimmt nie heute dafür", () => expect(satz("fahrgemeinschaft", "nimm den bruno da raus der fährt selber am dienstach")).toMatch(/Bruno Probst-Probe.*dienstag/iu));
it.each([
  ["unterkunft", "silvester, wer bleibt hier schlafen", "unt-f12"], ["unterkunft", "Ich zahle Miete für leere Betten, wie viele waren das letzte Woche?", "unt-f21"],
  ["fahrgemeinschaft", "der bruno meint er fährt montag bei arvid mit, stimmt dat", "fg-f1"], ["fahrgemeinschaft", "fährt silvester überhaupt einer nach testdorf raus", "fg-f1"], ["fahrgemeinschaft", "kombi 4 tüv, läuft der bald ab? will den für januar einteilen", "fz-f20"], ["fahrgemeinschaft", "Wie oft ist Joris diesen Monat selbst gefahren und wie oft nur mitgefahren?", "fg-f8"],
  ["kraftstoff", "ich such den ältesten offenen, also den beleg der am längsten liegt", "fuel-f7"], ["kraftstoff", "Kommt der Monat Dezember teurer raus als der Oktober, ich mein November?", "fuel-f20"], ["kraftstoff", "wer hat denn da, also bei den belegen mein ich, noch keinen abgegeben diesen monat", "fuel-f2"],
  ["lohn", "azk stand linus, bitte mit letztem monat zum vergleich", "lohn-f8"], ["lohn", "Fehlt für die Dezemberabrechnung noch etwas?", "lohn-f2"], ["lohn", "sverre, waren das am montag 10 oder 12 stunden, die pause irritiert mich", "plan-f40"],
  ["statistiker", "warum sin die kosten so hoch", "wi-f9"], ["statistiker", "Welche Baustelle ist am unrentabelsten?", "wi-f32"], ["lnb", "Wie viele Stunden sind noch nicht nachgewiesen?", "ln-f1"], ["master", "Gibt es gerade technische Probleme?", "sys-f1"],
])("Frage, %s : %s", (drole, q, id) => { const s = satz(drole, q); expect(s).toContain(`⇢${id} `); expect(istAenderungsauftrag(s)).toBe(false); });
it("« hat schon jemand gemeldet » fragt nach den gemeldeten Problemen dieses Hauses", () => { const s = satz("unterkunft", "heizung kaputt in haus übungsblick, hat schon jemand gemeldet"); expect(s).toMatch(/Welche Probleme sind in Haus Übungsblick gemeldet/u); expect(istAenderungsauftrag(s)).toBe(false); });
it("wer sich verbessert : das Fahrzeug, der Tag und der Monat danach zählen", () => { expect(satz("kraftstoff", "Könntest du mir sagen, wie viel Liter der Kastenwagen 1, oder nein, warte, der Kastenwagen 2 letzte Woche geschluckt hat?")).not.toContain("Kastenwagen 1"); expect(satz("kraftstoff", "Kommt der Monat Dezember teurer raus als der Oktober, ich mein November?")).toMatch(/Dezember.*November/u); });
