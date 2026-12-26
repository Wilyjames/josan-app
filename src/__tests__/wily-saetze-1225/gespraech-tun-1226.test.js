// S1 26.12.2026 : dem Satz fehlt die Hälfte (Person, Tag, Ort, Auto standen davor). Erfundene Namen. gespraechTun1226.js
import { describe, expect, it } from "vitest"; import { gespraech } from "../../modules/assistent/gespraech1226.js";
const P=["Arvid Brachfeld","Alba Testmann","Gesa Platzhalter","Kira Vorlage","Enno Sandmark","Oda Skizze","Joris Fernbach","Linus Tannreich","Bruno Probst-Probe","Falk Demowski","Hanno Scheinbar","Lasse Attrappe","Ida Fantasius","Jaro Erfunden","Dario Beispiel","Sverre Morgental"],woerter={personen:P,baustellen:["Musterstadt Gbf","Testdorf BÜ","Beispielhausen Bf","Probeheim Strecke","Übungstal Tunnel"],haeuser:["Haus Übungsblick","Pension Probe","Wohnung Modell"],projekte:[]},stamm=P.map(name=>({name})),welt={ma:{stamm,weeks:[]},data:{stammdaten:{mitarbeiter:stamm},weeks:[]}};
const A=(text,kopf,z=[],id="x-f1",f={},st={})=>({id:"a",text,e:{frageStand:{id,...st}},f:{art:"antwort",saetze:[{text:kopf,kopf:true},...z.map(t=>({text:t}))],gesten:[],...f}}),K=(t,b,st="offen",mehr={})=>({id:"k",text:t,stand:st,befehl:{auftrag:{id:"x"},buero:{id:"x",satz:b||t},...mehr},...(st==="lauf"?{lauf:{ok:true}}:{})}),N=(t)=>A(t,"Das habe ich als Auftrag verstanden.",["Es ist noch nichts geändert."],"");
const FREI=A("Wer hat am Mittwoch frei?","Am Mittwoch, 30. Dezember sind 13 Personen eingeplant und 10 frei.",["Ida Fantasius","Jaro Erfunden","Kira Vorlage","Lasse Attrappe"],"plan-f50");
const C=[
["einsatzleiter",[FREI],"schick die drei ersten nach Testdorf"],["einsatzleiter",[FREI],"frag den ersten"],["einsatzleiter",[FREI],"nimm Kira für Probeheim"],["einsatzleiter",[FREI],"frag alle ob sie können"],
["einsatzleiter",[A("Wo arbeitet Falk am Montag?","Montag, 28.12.2026: Falk Demowski, Probeheim Strecke, 22:00–06:00, als 100 SI.",[],"plan-f1",{},{person:"Falk Demowski",baustelle:"Probeheim Strecke"})],"tausch ihn gegen Oda"],
["einsatzleiter",[A("Was ist in Beispielhausen am Dienstag geplant?","Dienstag, 29.12.2026 auf Beispielhausen Bf 2 Schichten mit 2 Personen",["Sverre Morgental, 08:00–16:00, 150 SA","Hanno Scheinbar, 08:00–16:00, 200 HELFER"])],"von wann bis wann?"],
["einsatzleiter",[A("Kann Kira am Montag arbeiten?","Ja, Kira Vorlage ist am Montag, 28.12.2026 frei: keine Schicht, keine Abwesenheit.")],"auch nachts?"],["einsatzleiter",[A("Kann Kira am Montag arbeiten?","Ja, Kira Vorlage ist am Montag, 28.12.2026 frei: keine Schicht, keine Abwesenheit.")],"dann nimm sie für Probeheim"],
["einsatzleiter",[A("Wie sind die Zusagen?","KW 52: 4 Schichten sind noch nicht bestätigt"),A("wer hat abgesagt?","Montag, 21.12.2026: Niemand hat eine Schicht abgesagt.")],"ruf den an"],
["einsatzleiter",[K("Schick den Plan raus","Schick den Plan an alle")],"nur für Musterstadt"],["einsatzleiter",[K("nur für Musterstadt","Schick den Plan für Musterstadt")],"stopp, doch für alle"],
["einsatzleiter",[K("Lösch die Schicht in Probeheim am Mittwoch","Sag die Schicht in Probeheim Strecke am 30.12.2026 ab","offen",{entwurf:{zeilen:[["Leute","Arvid Brachfeld und Falk Demowski"]]}})],"wer ist davon betroffen?"],["einsatzleiter",[K("Lösch die Schicht in Probeheim am Mittwoch","Sag die Schicht in Probeheim Strecke am 30.12.2026 ab","offen",{entwurf:{zeilen:[["Leute","Arvid Brachfeld und Falk Demowski"]]}})],"sag denen ab"],
["verwaltung",[K("Ändere die Nummer von Lasse auf 0170 5556677")],"ne, am Ende 78"],["verwaltung",[N("Leg Gesa einen neuen Schein ab")],"Erste Hilfe"],["verwaltung",[N("Leg Gesa einen neuen Schein ab"),A("Erste Hilfe","0 Personen haben einen gültigen Nachweis",[])],"gültig bis Dezember 2028"],
["fuhrpark",[A("Wie viele Kilometer hat Kombi 4?","XX-UE 103 (Kombi 4 (Übung)): Es ist kein Kilometerstand eingetragen.")],"trag 45000 ein"],["fuhrpark",[A("Welche Autos müssen zum TÜV?","XX-UE 101 (Kastenwagen 2 (Übung)): bis 20.12.2026 (seit 6 Tagen abgelaufen)",["XX-UE 102 (Kombi 3 (Übung)): bis 02.01.2027"])],"mach für das einen Termin am 7. Januar"],
["fuhrpark",[A("Wer hat den Schlüssel von Bus 6?","KW 52: XX-UE 105 (Bus 6 (Übung)) fährt mit Sverre Morgental.")],"er soll ihn heute abgeben"],
["unterkunft",[A("Ist in der Wohnung Modell noch was frei?","Samstag, 26.12.2026: In Wohnung Modell ist kein Bett frei.")],"wer wohnt da?"],["unterkunft",[A("Ist in der Wohnung Modell noch was frei?","Samstag, 26.12.2026: In Wohnung Modell ist kein Bett frei.")],"setz Hanno mit rein"],["unterkunft",[K("Die Heizung in der Pension Probe geht nicht")],"seit gestern"],
["lohn",[A("Zeig mir die Abrechnung von Linus","Linus Tannreich, November 2026 2.896,25 €",["Grundlohn: 2.756,25 €","Aufstockung auf Mindeststunden: 140,00 €"],"lohn-f1",{},{person:"Linus Tannreich"})],"was ist da abgezogen?"],["lohn",[A("Zeig mir die Abrechnung von Linus","Linus Tannreich, November 2026 2.896,25 €",["Grundlohn: 2.756,25 €","Aufstockung auf Mindeststunden: 140,00 €"],"lohn-f1",{},{person:"Linus Tannreich"})],"stimmt das?"],
["lnb",[A("Welche Nachweise hat Linus noch nicht abgegeben?","Von Linus Tannreich fehlen 4 Leistungsnachweise.",["Beispielhausen Bf, Dienstag, 15.12.2026"])],"gib ihm bis Montag Zeit"],["lnb",[A("Ist der Nachweis von Musterstadt vom Montag da?","Musterstadt Gbf, Montag, 21.12.2026: Der Leistungsnachweis ist angenommen (1 Tag).")],"dann nimm ihn an"],
["statistiker",[A("Welcher Monat war am stärksten?","Am meisten: Dezember 2026.",["Dezember 2026: 275 Schichten","Oktober 2026: 261 Schichten","Juli 2026: 176 Schichten"])],"und der schwächste?"],["statistiker",[A("x","Am meisten: Dezember 2026.",["Dezember 2026: 275 Schichten"])],"woran lag das?"],
["teamleiter",[A("Ida ist heute nicht gekommen","Ida Fantasius ist heute noch nicht als abwesend eingetragen."),K("sie geht auch nicht ans Telefon","","offen")],"gib das weiter"],["teamleiter",[A("Melde die Baustelle fertig","Das ist ein Auftrag für die Einsatzleitung.")],"Übungstal"],["teamleiter",[A("Melde die Baustelle fertig","Das ist ein Auftrag für die Einsatzleitung."),A("Übungstal","Das habe ich nicht sicher verstanden.")],"ohne Mängel"],
["chefin",[A("Wie viele Leute waren letzte Woche draußen?","KW 51 (14.12.2026 bis 20.12.2026) 15 Personen",["Montag, 14.12.2026: Enno Sandmark, Musterstadt Gbf","Montag, 14.12.2026: Falk Demowski, Probeheim Strecke"])],"wo überall?"],["chefin",[A("Wie viele Leute waren letzte Woche draußen?","KW 51 (14.12.2026 bis 20.12.2026) 15 Personen",["Montag, 14.12.2026: Enno Sandmark, Musterstadt Gbf"])],"wer war am meisten im Einsatz?"],
["chefin",[A("Lohnt sich Musterstadt?","Musterstadt Gbf: Die Marge lässt sich noch nicht sagen, es fehlen Angaben.",["Bisher bekannte Kosten: 1.108,69 €, ohne die Arbeitskosten"])],"warum weißt du das nicht?"],["chefin",[K("Genehmige den Urlaub von Ida","","offen",{blockiert:true,pruefungen:[{text:"Es wartet kein Urlaubsantrag"}]})],"welchen Zeitraum?"],["chefin",[N("Stell zwei neue Leute ein")],"ab März"],["chefin",[N("Stell zwei neue Leute ein"),N("ab März")],"einer mit SAS"],
["material",[K("Linus hat seine Warnweste verloren","","offen",{blockiert:true})],"gib ihm eine neue"],["lohn",[A("Wer bekommt Zuschläge?","1 Person")],"zahl ihr die nach"]];
const ERWARTET = [
  "Plane Ida Fantasius, Jaro Erfunden und Kira Vorlage am 30.12.2026 in Testdorf BÜ ein",
  "Schick Ida Fantasius eine Nachricht: Kannst du am 30.12.2026 arbeiten?",
  "Plane Kira Vorlage am 30.12.2026 in Probeheim Strecke ein",
  "Schick Ida Fantasius, Jaro Erfunden, Kira Vorlage und Lasse Attrappe eine Nachricht: Kannst du am 30.12.2026 arbeiten?",
  "Tausche Falk Demowski gegen Oda Skizze am 28.12.2026",
  "[[\"Von 08:00 bis 16:00 Uhr.\",\"Sverre Morgental, 08:00–16:00, 150 SA\",\"Hanno Scheinbar, 08:00–16:00, 200 HELFER\"],[]]",
  "[[\"Ja: Kira Vorlage ist am Montag, 28.12.2026 frei: keine Schicht, keine Abwesenheit. Das gilt für den ganzen Tag, auch nachts.\"],[]]",
  "Plane Kira Vorlage am 28.12.2026 in Probeheim Strecke ein",
  "[[\"Dazu ist nichts da: Montag, 21.12.2026: Niemand hat eine Schicht abgesagt.\"],[]]",
  "Schick den Plan für Musterstadt",
  "Schick den Plan an alle",
  "[[\"Arvid Brachfeld und Falk Demowski.\"],[]]",
  "Schick Arvid Brachfeld und Falk Demowski eine Nachricht: Die Schicht in Probeheim Strecke fällt aus.",
  "Ändere die Nummer von Lasse auf 0170 5556678",
  "Trag bei Gesa Platzhalter den Nachweis Erste Hilfe ein",
  "Trag bei Gesa Platzhalter den Nachweis Erste Hilfe ein, gültig bis 31.12.2028",
  "Trag für den Kombi 4 den Kilometerstand 45000 ein",
  "Leg für Kastenwagen 2 am 7. Januar einen TÜV-Termin an",
  "Schick Sverre Morgental eine Nachricht: Bitte gib den Schlüssel vom Bus 6 heute ab.",
  "Wer wohnt in Wohnung Modell?",
  "Buche Hanno Scheinbar in Wohnung Modell",
  "Die Heizung in der Pension Probe geht nicht, seit gestern",
  "[[\"Bei Linus Tannreich ist nichts abgezogen.\",\"Linus Tannreich, November 2026 2.896,25 €\",\"Grundlohn: 2.756,25 €\",\"Aufstockung auf Mindeststunden: 140,00 €\"],[]]",
  "[[\"Ja, die Summe stimmt: 2.896,25 €.\",\"Grundlohn: 2.756,25 €\",\"Aufstockung auf Mindeststunden: 140,00 €\"],[]]",
  "Schick Linus Tannreich eine Nachricht: Bitte gib die fehlenden Leistungsnachweise bis Montag ab.",
  "[[\"Das ist schon erledigt.\",\"Musterstadt Gbf, Montag, 21.12.2026: Der Leistungsnachweis ist angenommen (1 Tag).\"],[]]",
  "[[\"Juli 2026: 176 Schichten\",\"Oktober 2026: 261 Schichten\",\"Dezember 2026: 275 Schichten\"],[]]",
  "[[\"Einen Grund hat niemand eingetragen. Das steht da:\",\"Am meisten: Dezember 2026.\",\"Dezember 2026: 275 Schichten\"],[]]",
  "Weise der Einsatzleitung eine Aufgabe zu: Ida ist heute nicht gekommen. Sie geht auch nicht ans Telefon",
  "Melde die Baustelle fertig, Übungstal Tunnel",
  "Melde die Baustelle fertig, Übungstal Tunnel, ohne Mängel",
  "[[\"Auf 2 Baustellen: Musterstadt Gbf und Probeheim Strecke.\",\"Musterstadt Gbf: 1 Person\",\"Probeheim Strecke: 1 Person\"],[]]",
  "Wer hat in KW 51 die meisten Stunden gearbeitet?",
  "[[\"Es fehlen: Arbeitskosten. Sind sie eingetragen, kann ich es ausrechnen.\",\"Musterstadt Gbf: Die Marge lässt sich noch nicht sagen, es fehlen Angaben.\",\"Bisher bekannte Kosten: 1.108,69 €, ohne die Arbeitskosten\"],[]]",
  "[[\"Es liegt kein Antrag vor, deshalb gibt es keinen Zeitraum.\"],[]]",
  "Stell zwei neue Leute ein ab März",
  "Stell zwei neue Leute ein, ab März, einer mit SAS",
  "Gib Linus Tannreich 1 Warnweste",
  "null"
];
describe("Wily im Gespräch : das Tun steht da, der Rest stand davor", () => {
  C.forEach(([d, f, q], i) => it(`${d}: ${f.at(-1).text} >> ${q}`, () => {
    let r = gespraech(q, { faden: f, welt, kontext: { drole: d }, jetzt: new Date("2026-12-26T09:00:00Z"), woerter, ordre: () => false, kennt: () => true }); r = r && (r.satz || (r.f && JSON.stringify([r.f.saetze.map((s) => s.text), (r.f.vorschlaege || []).map((v) => v.frage)])) || r);
    expect(typeof r === "string" ? r : JSON.stringify(r)).toBe(ERWARTET[i]);
  }));
});
