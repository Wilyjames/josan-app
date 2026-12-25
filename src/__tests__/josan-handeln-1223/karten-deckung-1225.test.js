// Z0 · 25.12.2026 — l'examen de 960 phrases neuves : 35 cartes dont le « Ja » aurait fait autre chose. Ici chacune, avec la carte reçue (monde inventé) ; puis les bonnes cartes, qui restent.
import { it, expect, vi, describe } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { kartenLuecke, gewacht } = await import("../../modules/assistent/voll1224/kartenWache.js");
const L = ["Alba Testmann", "Bruno Probst-Probe", "Cleo Musterfeld", "Dario Beispiel", "Elif Übungsberg", "Enno Sandmark", "Joris Fernbach", "Linus Tannreich", "Arvid Brachfeld", "Piet Entwurf", "Sverre Morgental"].map((name, i) => ({ id: `m${i}`, name }));
const weeks = [{ monday: "2026-12-28", blocks: ["Musterstadt Gbf", "Beispielhausen Bf", "Probeheim Strecke", "Testdorf BÜ", "Modellingen Hbf", "Übungstal Tunnel"].map((t) => ({ titles: [t] })) }];
const jetzt = new Date("2026-12-24T22:30:00+01:00"), buero = { data: { stammdaten: { mitarbeiter: L }, weeks } }, handy = { data: { stammdaten: { mitarbeiter: [] } }, ma: { stamm: [], weeks } };
const karte = (titel, zeilen = [], { id = "x", texte = [titel], args = {} } = {}) => ({ titel, auftrag: { id, titel, schritte: texte.map((text) => ({ porte: "x", args, text })), vorschau: texte }, entwurf: { art: "buero", zeilen }, pruefungen: [] });
const an = (n) => ({ id: "nachricht-senden", args: { an: `ma:${n}` } }), WAGEN = [["Fahrzeug", "Kastenwagen 1 (Übung) · XX-UE 100"], ["Art", "Schaden"], ["Beschreibung", "Das Auto ist kaputt"]], AUF = karte("Öffnen und zeigen", [], { id: "oeffnen", texte: ["Den Schirm öffnen, der das zeigt"] });
const lauf = (p, q, b) => { const ma = p === "ma", o = { welt: ma ? handy : buero, jetzt, kontext: { drole: ma ? null : p } }; return { l: kartenLuecke([q], b, o), g: gewacht([q], b, o) }; };
const FALSCH = [
  ["chefin", "hat der Fernbach den vorschuss schon gekricht, die 300", karte("Vorschuss genehmigen", [["Person", "Joris Fernbach"], ["Betrag", "300,00 €"]])],
  ["einsatzleiter", "Mir wurde gesagt, Herr Beispiel sei wieder gesund, stimmt das denn auch", karte("Wieder gesund", [["Person", "Dario Beispiel"], ["Wieder gesund ab", "24.12.2026"]])],
  ["einsatzleiter", "Verschieben sie den Beginn in Probeheim doch freundlicherweise auf sieben Uhr, am Montag meine ich", karte("Uhrzeit der Schicht ändern", [["Baustelle", "Probeheim Strecke"], ["Mo 28.12.2026", "22:00-06:00 wird 07:00-06:00"]])],
  ["chefin", "schreib allen frohe weihnachten von mir, aber nit so geschwollen", karte("Nachricht senden", [["An (24)", "Alba Testmann, Dario Beispiel"], ["Text", "Frohe weihnachten von mir, aber nit so geschwollen"]], { id: "nachricht-senden" })],
  ["lnb", "erinner ens all die, die ihren LN noch nit abjejeben han, aber nit vor neun, die leut wolle schlafe", karte("Leistungsnachweise anmahnen", [["Woche", "KW 51, KW 52"], ["Beispielhausen Bf, 14.12.2026", "Linus Tannreich"]])],
  ["statistiker", "Bericht November machen, PDF.", karte("Monatsbericht senden", [["Bericht", "Monatsbericht November 2026"], ["Geht an", "Geschäftsführung"]])],
  ["fahrgemeinschaft", "joris und piet tauschen, also piet fährt und joris sitzt daneben, ganze nächste woche", karte("Fahrer wechseln (vorbereitet)", [["Tag", "24.12.2026"], ["Hinweis", "Piet Entwurf und Joris Fernbach"]], { id: "buero:x:vorbereitet" })],
  ["qm", "verschieb ma die kontrolle von testdorf, montag geht ned, na mach donnerstag draus", karte("Kontrollbogen vorbereiten", [["Baustelle", "Testdorf BÜ"], ["Schicht", "24.12.2026"]])],
  ["fahrgemeinschaft", "nee mach das mit piet wieder rückgängig, der soll doch bei joris bleiben", karte("Autos zusammenstellen (vorbereitet)", [["Hinweis", "Piet Entwurf und Joris Fernbach"]], { id: "buero:x:vorbereitet" })],
  ["fuhrpark", "streich em enno sei fahrt morga, er brauchts auto net, der kaschta zwoi kriegt dr sverre", karte("Fahrgemeinschaft auflösen (vorbereitet)", [["Tag", "24.12.2026"], ["Auto", "24.12.2026, Musterstadt Gbf, Fahrer Enno Sandmark"], ["Danach", "Die Fahrgemeinschaft ist beendet"]], { id: "buero:x:vorbereitet" })],
  ["material", "der piet, is der wieder jesund oder wat", karte("Wieder gesund", [["An", "Einsatzleitung"], ["Text", "Bitte prüfen: Beende die Krankmeldung von Piet Entwurf"]])],
  ["ma", "will urlaub von elf januar bis fünfzehn, familie in polen", karte("Urlaub beantragen", [["Antrag", "Urlaub"], ["Zeitraum", "11.01.2027"]]), "Ich möchte Urlaub vom 11.01. bis 15.01."],
  ["chefin", "leg den neuen kunden an, Kunde Vier heißt der, adresse kommt noch", karte("Kunde anlegen", [["Kunde", "An"]]), "Leg den Kunden „Kunde Vier“ an"],
  ["master", "mach neue Material in Katalog, Megafon, Stück, Mindestbestand fünf", karte("Neue Person aufnehmen", [["Name", "Material In Katalog"], ["Funktion", "200 HELFER"]])],
  ["master", "kopier das Rolle Teamleiter und nenne Büro klein, dann mache ich Rechte selber", karte("Im Plan ausführen", [["Was", "Tag kopieren"], ["Satz", "kopier das Rolle Teamleiter und nenne Büro klein, dann mache ich Rechte selber"]], { args: { satz: "kopier das Rolle Teamleiter" } })],
  ["teamleiter", "gugge ma welches audo mor nächste woche ham", AUF],
  ["teamleiter", "Ich möchte vom 11. bis 15. Januar Urlaub haben, reich das bitte ein.", karte("Urlaub beantragen", [], { id: "urlaub-beantragen", texte: ["Den Urlaubsantrag öffnen"] }), "Weise der Verwaltung eine Aufgabe zu: Urlaub für mich eintragen vom 11.01. an für 5 Tage, bis 26.12.2026"],
  ["teamleiter", "ruf ne erinnerung rein, morgen um fünfe, funkgeräte laden", AUF, "Erinnere mich morgen um 5 Uhr an funkgeräte laden"],
  ["lohn", "leg mir eine aufgabe an, 4. januar, krankenkasse wegen elif anrufen", karte("Aufgabe zuweisen", [["An", "Lohnbuchhaltung"], ["Aufgabe", "04.01., krankenkasse wegen Elif Übungsberg anrufen"], ["Bis", "ohne Frist"]]), "Weise der Lohnbuchhaltung eine Aufgabe zu: krankenkasse wegen Elif Übungsberg anrufen, bis 04.01.2027"],
  ["lohn", "bestell bitte zwei warnjacken in xl, linus fragt mich ständig danach", karte("Nach der Verfügbarkeit fragen", [["An", "Linus Tannreich"], ["Betreff", "Verfügbarkeit"]])],
  ["statistiker", "kleinwagen 7 verbrauch hoch, normal ist wie viel", AUF],
  ["verwaltung", "mach termin beim betriebsarzt für arvid, mitte januar, vormittachs am bestn", karte("Aufgabe zuweisen", [["An", "Verwaltung"], ["Aufgabe", "Termin beim Betriebsarzt für Arvid Brachfeld"], ["Bis", "ohne Frist"]])],
  ["verwaltung", "erinner alba an ihrn sipo ausweis, zum drittn ma", karte("Erinnern", [["An", "Alba Testmann"], ["Text", "Erinnerung an ihrn sipo ausweis, zum drittn ma"]], an("m0")), "Schick Alba Testmann eine Nachricht: Bitte denk an deinen sipo ausweis, zum drittn ma"],
  ["fuhrpark", "mach tüv termin für kastenwagen 1 am 12. januar, ne wart, am 13.", karte("Werkstatt-Termin anlegen", [["Fahrzeug", "XX-UE 100, Kastenwagen 1"], ["Tag", "12.01.2027"], ["Was", "TÜV-Termin"]])],
  ["fuhrpark", "Schreib allen Fahrern, die solln die Karren vor Silvester sauber machen!", karte("Abfahrt mitteilen", [["Tag", "24.12.2026"], ["Enno Sandmark", "Deine Fahrt am 24.12.2026 nach Musterstadt Gbf"]]), "Schreib allen Mitarbeitern, dass sie die Karren vor Silvester sauber machen sollen"],
  ["fuhrpark", "dat mit dem kratzer am bus 6 war doppelt schmeiß eins raus", karte("Schaden eintragen", [["Fahrzeug", "XX-UE 105, Bus 6"], ["Schaden", "Panne am Bus 6: Das mit dem kratzer war doppelt schmeiß eins raus"]])],
  ["fahrgemeinschaft", "nimm den bruno da raus der fährt selber am dienstach", karte("Mitfahrer herausnehmen (vorbereitet)", [["Tag", "24.12.2026"], ["Fährt nicht mehr mit", "Bruno Probst-Probe"]], { id: "buero:x:vorbereitet" })],
  ["fuhrpark", "dat mit dem kratzer am bus 6 war doppelt schmeiß eins raus", karte("Panne eintragen", [["Fahrzeug", "XX-UE 105, Bus 6"], ["Panne", "Der Bus 6 (Übung) ist kaputt"]])],
  ["kraftstoff", "schreib doch dem piet, oder besser gleich allen, dass die belege bis zum 30. da sein müssen", karte("Nachricht senden", [["An", "Piet Entwurf"], ["Text", "Oder besser gleich allen, dass die belege bis zum 30. da sein müssen."]], an("m9"))],
  ["material", "Schick em Linus a Nochricht, er soll s Rottawarngerät morga früh vorbeibrenga, noi, am Mondag", karte("Nachricht senden", [["An", "Linus Tannreich"], ["Text", "A Nochricht, er soll s Rottawarngerät morga früh vorbeibrenga, noi, am Mondag."]], an("m7"))],
  ["unterkunft", "heizung kaputt in haus übungsblick, hat schon jemand gemeldet", karte("Problem der Unterkunft melden", [["Unterkunft", "Haus Übungsblick"], ["Problem", "Heizung kaputt, hat schon jemand gemeldet"]]), "Welche Probleme sind in den Unterkünften offen?"],
  ["unterkunft", "arvid ist noch da oder schon weg von zimmer 3", karte("Aufenthalt bestätigen", [["Wohnt noch dort", "Arvid Brachfeld, Pension Probe"]]), "Wo schläft Arvid Brachfeld?"],
  ["unterkunft", "schick adresse an elif und auch schlüssel code", karte("Adresse der Unterkunft schicken", [["Elif Übungsberg", "Deine Unterkunft: Pension Probe. Adresse: Erfundene Allee 2, Musterstadt."]])],
  ["fahrgemeinschaft", "nimm den bruno da raus der fährt selber am dienstach", karte("Mitfahrer herausnehmen (vorbereitet)", [["Tag", "24.12.2026"], ["Fährt nicht mehr mit", "Bruno Probst-Probe"]])],
  ["fahrgemeinschaft", "sperr den kastenwagen 1 am mittwoch, der muss zum reifen wechseln", karte("Auto ist voll (vorbereitet)", [["Tag", "30.12.2026"]])],
  ["ma", "ich krank, bauch kaputt, morgen nix kommen, du sagen büro", karte("Nachricht an das Büro", [["Text", "Ich krank, bauch kaputt, morgen nix kommen, du sagen büro."]]), "Ich bin morgen krank"],
  ["ma", "januar 11 bis 15 ich fahren heimat, machen urlaub schreiben", karte("Feierabend melden", [["Schicht", "24.12.2026 · 07:00–15:00 · Musterstadt Gbf"], ["Meldung", "Feierabend"]]), "Ich möchte Urlaub vom 11.1. bis 15.1."],
  ["ma", "kombi 3 machen komisch geräusch bremse, bitte melden werkstatt", karte("Fahrzeug melden", WAGEN), "Schreib dem Büro: Kombi 3: kombi 3 machen komisch geräusch bremse, bitte melden werkstatt"],
  ["ma", "linus verdienen mehr wie ich? wieviel er kriegen stunde", AUF],
  ["ma", "dor bus 6 steht mitn plattn hinten rechts bei beispielhausen, meld das ma fix nu", karte("Fahrzeug melden", WAGEN)],
  ["ma", "host du mei pausn heid eigentli abzogn oda ned", karte("Nachricht an das Büro", [["Text", "Host du mei pausn heid eigentli abzogn oda nicht."]]), "Wird die Pause abgezogen?"],
  ["ma", "schreib am sverre i kimm a viertelstund später morgn, soll auf mi wartn", karte("Verspätung melden", [["An", "das Büro"], ["Text", "Ich komme später."]]), "Schreib Sverre: i kimm a viertelstund später morgn, soll auf mi wartn"],
  ["ma", "wo is nächste tank stelle wo die karte get für bus sex", AUF],
  ["ma", "war ne weste ist zu klein brauch ich x l bitte be stellen", karte("Anliegen senden", [["Antrag", "Sonstiges"], ["Dein Anliegen", "Ich brauche eine neue Weste."]])],
  ["ma", "isch abe un fall ge macht mit auto par platz spiegel ab klein wagen sie ben", karte("Fahrzeug melden", WAGEN)],
  ["ma", "Schalt die Benachrichtigungen nach 22 Uhr stumm, sonst wacht meine Tochter auf.", karte("Nicht stören", [["Nicht stören", "ein"]])],
  ["qm", "leg bitte an mangel an, probeheim, absperrbake steht falsch, und gib ihn dem joris", karte("Abweichung erfassen", [["Baustelle", "Probeheim Strecke"], ["Abweichung", "Bitte an, probeheim, absperrbake steht falsch, und gib ihn dem joris"]]), "Erfasse eine Abweichung in Probeheim Strecke: Absperrbake steht falsch"],
  ["qm", "mach den mangel in musterstadt zu, foto hab i gsehn, passt", karte("Abweichung erfassen", [["Baustelle", "Musterstadt Gbf"], ["Abweichung", "Den in musterstadt zu, foto habe i gsehn, passt"]]), "Welche Abweichungen sind offen?"],
];
const GUT = [
  ["ma", "will urlaub von elf januar bis fünfzehn, familie in polen", karte("Urlaub beantragen", [["Antrag", "Urlaub"], ["Zeitraum", "11.01.2027 bis 15.01.2027"]])],
  ["fuhrpark", "kaschtawaga zwoi muss morga in d werkstatt", karte("Werkstatt-Termin anlegen", [["Fahrzeug", "XX-UE 101, Kastenwagen 2"], ["Tag", "25.12.2026"], ["Was", "Werkstatt"]])],
  ["master", "erinnere mich morgen früh um 8 an Sicherung... Datensicherung, nicht Gleis", karte("Dich erinnern", [["Woran", "Denk an Sicherung... Datensicherung, nicht Gleis"], ["Wann", "25.12.2026, 08:00 Uhr"]])],
  ["master", "bestell 20 Handlampe, ja zwanzig, die alte sind Müll", karte("Material nachbestellen", [["Artikel", "Handlampe (Übung)"], ["Menge", "20"], ["Bis", "31.12.2026"]])],
  ["teamleiter", "schreib dem Arvid sechs uhr am audo, ni wieder halb siebne", karte("Nachricht senden", [["An", "Arvid Brachfeld"], ["Text", "Sechs uhr am audo, ni wieder halb siebne."]], an("m8"))],
  ["teamleiter", "leg mir ne aufgabe an, verbandskasten kombi vier auffülln", karte("Aufgabe zuweisen", [["An", "Teamleiter"], ["Aufgabe", "Verbandskasten kombi 4 auffülln"], ["Bis", "ohne Frist"]])],
  ["teamleiter", "gib dem Joris sein urlaub frei, der quängelt mir de ohrn voll", karte("Weitersagen", [["An", "Verwaltung"], ["Text", "Bitte prüfen: gib dem Joris sein urlaub frei, der quängelt mir de ohrn voll"]], { texte: ["An Verwaltung weitergeben"] })],
  ["einsatzleiter", "Frau Musterfeld hat angerufen, sie ist leider krank, tragen Sie es ein, erst einmal bis Montag", karte("Krankmeldung eintragen", [["Person", "Cleo Musterfeld"], ["Zeitraum", "24.12.2026 bis 28.12.2026"], ["Notiz", "Tragen Sie es ein, erst einmal"]])],
  ["lohn", "Bitte teile allen Mitarbeitern mit, dass die Stunden bis zum 30. Dezember bestätigt sein müssen.", karte("Nachricht senden", [["An (24)", "Alba Testmann, Arvid Brachfeld"], ["Text", "Die Stunden müssen bis zum 30. Dezember bestätigt sein."]], { id: "nachricht-senden" })],
  ["fuhrpark", "bus 5 is wieder da, kannste freigeben", karte("Fahrzeug wieder verfügbar", [["Fahrzeug", "XX-UE 104, Bus 5"], ["Status", "Werkstatt"]], { texte: ["Die Panne öffnen; dort wird die Reparatur freigegeben"] })],
  ["unterkunft", "dusche kaputt pension probe zimmer 2, du schreibst auf", karte("Problem der Unterkunft melden", [["Unterkunft", "Pension Probe"], ["Problem", "Dusche kaputt zimmer 2, du schreibst auf"]])],
  ["unterkunft", "Bitte schreiben allen in Haus Übungsblick: Müll raus bis Sonntag!", karte("Allen im Haus schreiben", [["Unterkunft", "Haus Übungsblick"], ["An (2)", "Alba Testmann, Bruno Probst-Probe"], ["Text", "Müll raus bis Sonntag!"]])],
  ["master", "Vorschuss Morgental 250, geht klar", karte("Vorschuss genehmigen", [["Person", "Sverre Morgental"], ["Betrag", "250,00 €"]])],
  ["ma", "schuh kaputt wasser kommen rein, neue schicken größe 44", karte("Anliegen senden", [["Dein Anliegen", "Schuh kaputt wasser kommen rein, neue schicken größe 44."]])],
  ["ma", "lampe vier stück fehlen baustelle musterstadt, bringen bitte", karte("Nachricht an das Büro", [["Text", "Lampe vier stück fehlen baustelle musterstadt, bringen."]])],
  ["ma", "Das Auto ist kaputt, der Motor qualmt", karte("Fahrzeug melden", [["Fahrzeug", "Kastenwagen 1 (Übung) · XX-UE 100"], ["Beschreibung", "Der Motor qualmt"]])],
  ["ma", "kastenwagen eins hat einen kratzer", karte("Fahrzeug melden", [["Fahrzeug", "Kastenwagen 1 (Übung) · XX-UE 100"], ["Beschreibung", "Kratzer"]])],
  ["ma", "Ich bin morgen krank", karte("Krank melden", [["Antrag", "Krankmeldung"], ["Zeitraum", "25.12.2026"]])],
  ["einsatzleiter", "Plane Cleo am Montag von 7 bis 15 Uhr in Musterstadt ein", karte("Im Plan schreiben", [["Person", "Cleo Musterfeld"], ["Baustelle", "Musterstadt Gbf"], ["Tag", "28.12.2026"]])],
  ["qm", "Schließ die Abweichung in Musterstadt", karte("Abweichung schließen", [["Baustelle", "Musterstadt Gbf"]])],
  ["fuhrpark", "Öffne den Fuhrpark", AUF],
];
describe("der Satz steht auf der Karte, und die Karte tut nur, was gesagt ist", () => {
  it.each(FALSCH)("%s : %s", (p, q, b, frage = null) => { const { l, g } = lauf(p, q, b); expect(l && l.text).toBeTruthy(); expect(g.blockiert).toBe(true); const V = g.antwort.vorschlaege || []; expect(V.length).toBeGreaterThan(0); expect(V.length).toBeLessThanOrEqual(3); if (frage) expect(V.map((v) => v.frage)).toContain(frage); });
  it.each(GUT)("bleibt, %s : %s", (p, q, b) => { const { l, g } = lauf(p, q, b); expect(l).toBe(null); expect(g).toBe(b); });
  it("nur das Kennzeichen auf der Karte : der Name aus dem Fuhrpark zählt ; nicht gelesen : kein Urteil", () => { const b = karte("Werkstatt-Termin anlegen", [["Fahrzeug", "XX-UE 100"], ["Tag", "12.01.2027"], ["Was", "TÜV-Termin"]]), W = (name) => ({ ...buero, wissen: { r_fuhrpark: { fahrzeuge: [{ kennzeichen: "XX-UE 100", name }] } } }), q = ["mach tüv termin für kastenwagen 1 am 12.01."], o = { jetzt, kontext: { drole: "fuhrpark" } }; expect(kartenLuecke(q, b, { ...o, welt: buero })).toBe(null); expect(kartenLuecke(q, b, { ...o, welt: W("Kastenwagen 1 (Übung)") })).toBe(null); expect(kartenLuecke(q, b, { ...o, welt: W("Kombi 3 (Übung)") }).art).toBe("fahrzeug"); });
});
