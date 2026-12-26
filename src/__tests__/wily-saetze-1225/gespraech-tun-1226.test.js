// S1 26.12.2026 : dem Satz fehlt die Hälfte (Person, Tag, Ort, Auto, Thema standen davor). Erfundene Namen. gespraechTun1226.js, gespraechStueck1226.js
import { describe, expect, it } from "vitest"; import { gespraech } from "../../modules/assistent/gespraech1226.js";
describe("dem Satz fehlt die Hälfte, Reihe eins", () => {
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
 "Schick Ida Fantasius, Jaro Erfunden, Kira Vorlage und Lasse Attrappe eine Nachricht: Könnt ihr am 30.12.2026 arbeiten?",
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
  C.forEach(([d, f, q], i) => it(`${d}: ${f.at(-1).text} >> ${q}`, () => {
    let r = gespraech(q, { faden: f, welt, kontext: { drole: d }, jetzt: new Date("2026-12-26T09:00:00Z"), woerter, ordre: () => false, kennt: () => true }); r = r && (r.satz || (r.f && JSON.stringify([r.f.saetze.map((s) => s.text), (r.f.vorschlaege || []).map((v) => v.frage)])) || r);
    expect(typeof r === "string" ? r : JSON.stringify(r)).toBe(ERWARTET[i]);
  }));
});
describe("dem Satz fehlt die Hälfte, Reihe zwei", () => {
const P=["Arvid Brachfeld","Alba Testmann","Gesa Platzhalter","Kira Vorlage","Enno Sandmark","Oda Skizze","Joris Fernbach","Linus Tannreich","Bruno Probst-Probe","Falk Demowski","Hanno Scheinbar","Lasse Attrappe","Ida Fantasius","Jaro Erfunden","Dario Beispiel","Sverre Morgental"],woerter={personen:P,baustellen:["Musterstadt Gbf","Testdorf BÜ","Beispielhausen Bf","Probeheim Strecke","Übungstal Tunnel"],haeuser:["Haus Übungsblick","Pension Probe","Wohnung Modell"],projekte:[]},stamm=P.map(name=>({name})),welt={ma:{stamm,weeks:[]},data:{stammdaten:{mitarbeiter:stamm},weeks:[]}};
const A=(text,kopf,z=[],id="x-f1",f={},st={})=>({id:"a",text,e:{frageStand:{id,...st}},f:{art:"antwort",saetze:[{text:kopf,kopf:true},...z.map(t=>({text:t}))],gesten:[],...f}}),K=(t,b,st="offen",mehr={})=>({id:"k",text:t,stand:st,befehl:{auftrag:{id:"x"},buero:{id:"x",satz:b||t},...mehr},...(st==="lauf"?{lauf:{ok:true}}:{})}),N=(t)=>A(t,"Das habe ich als Auftrag verstanden.",["Es ist noch nichts geändert."],"");
const FREI=A("Wer hat am Mittwoch frei?","Am Mittwoch, 30. Dezember sind 13 Personen eingeplant und 10 frei.",["Ida Fantasius","Jaro Erfunden","Kira Vorlage","Lasse Attrappe"],"plan-f50");
const C=[
["einsatzleiter",[A("Joris fällt morgen aus","Joris Fernbach ist morgen noch nicht als abwesend eingetragen.",["Im Wochenplan steht Joris Fernbach morgen nicht."])],"wer hat Zeit?"],["einsatzleiter",[FREI],"schreib den beiden ersten ob sie einspringen"],
["einsatzleiter",[A("Hat Cleo zu viele Stunden?","Cleo Musterfeld, Dezember 2026 172,5 Stunden in 23 Schichten",["16.12.2026: Beispielhausen Bf, 07:00–15:00"])],"wie viele denn?"],["einsatzleiter",[K("Plane Gesa für Mittwoch in Musterstadt","Plane Gesa Platzhalter am 30.12.2026 in Musterstadt Gbf ein")],"und Kira auch"],
["verwaltung",[K("Neuer Mitarbeiter Bernd Neuling"),A("geboren am 12.03.1990","Das habe ich nicht verstanden.")],"fängt am 1. Februar an"],["fuhrpark",[N("hol den zurück")],"Kombi 4 hat einen Platten"],["fuhrpark",[K("Kombi 4 hat einen Platten")],"hinten links"],
["fuhrpark",[A("Ist Kombi 3 frei?","XX-UE 102 (Kombi 3 (Übung)) ist nicht frei (bei Arvid Brachfeld)."),A("wer hat ihn?","XX-UE 102 (Kombi 3 (Übung)) fährt mit Arvid Brachfeld.")],"hol den zurück"],["unterkunft",[A("Wann zieht Falk aus?","Falk Demowski wohnt bis 31.12.2026 in Pension Probe, noch 5 Tage.")],"verlänger bis Ende Januar"],["unterkunft",[A("Was kostet die Pension Probe?","Pension Probe kostet im Dezember 2026 240,00 €.")],"gibt es was Billigeres?"],
["kraftstoff",[A("Welche Belege fehlen?","2 Tankbelege fehlen"),A("von wem?","Arvid Brachfeld und Joris Fernbach.",["Arvid Brachfeld: 20.12.2026"],"",{folge:true})],"fordere die an"],["lnb",[A("Der Nachweis von Testdorf ist unleserlich","Diese Frage kenne ich nicht."),A("vom Montag","Das habe ich nicht verstanden.")],"schick ihn zurück"],
["lohn",[A("Welche Stunden sind noch nicht bestätigt?","12 Ist-Zeiten fehlen",["Falk Demowski: 16.12.2026"],"lohn-f9")],"bestätige alle"],["lohn",[A("Wie viel Urlaub hat Falk noch?","Falk Demowski: Der Urlaubsanspruch ist nicht eingetragen.",[],"pers-f5",{},{person:"Falk Demowski"})],"wer hat am meisten übrig?"],
["chefin",[A("Wer arbeitet am längsten bei uns?","Es ist kein Eintritt eingetragen.")],"wie alt ist er?"],["chefin",[A("Welche Verträge laufen aus?","In der Verwaltung liegt noch kein Arbeitsvertrag, deshalb kenne ich kein Vertragsende.")],"bei wem zuerst?"],["chefin",[A("Haben alle ihren Lohn bekommen?","November 2026: Bei 15 von 15 Personen ist der Lohn noch nicht freigegeben.")],"kümmer dich drum"],
["chefin",[A("Wie viel Umsatz hatten wir im November?","November 2026: noch kein Umsatz."),A("und im Oktober?","Oktober 2026: noch kein Umsatz.")],"woher kommt der Unterschied?"],["chefin",[A("Welches Auto kostet am meisten?","Im Dezember 2026 sind für kein Fahrzeug Kosten gebucht.")],"wer fährt das?"],["master",[A("Wer war zuletzt online?","Samstag, 26.12.2026: Niemand hat sich neu angemeldet.")],"welche Rolle hat der?"],["verwaltung",[A("Hat Mila Urlaub beantragt?","Kein Urlaubsantrag wartet auf eine Entscheidung.")],"von wann bis wann?"],["chefin",[A("Wer hat Geburtstag?","Niemand hat Geburtstag.")],"wer ist krank?"],
["einsatzleiter",[A("Fehlt am Montag noch jemand?","Montag, 28.12.2026: Es fehlt niemand.",[],"plan-f45",{},{zeit:{genannt:"tag",tag:"2026-12-28"}})],"und in der Woche drauf?"],["chefin",[A("Was haben wir vor?","Dezember 2026: 275 Schichten"),A("und im Januar?","Januar 2027: 72 Schichten mit 15 Personen, Freitag, 01.01.2027 bis Sonntag, 10.01.2027.")],"schaffen wir das mit den Leuten?"],
["material",[K("Schick 10 Absperrbaken nach Testdorf")],"5 reichen auch"],["verwaltung",[K("Trag bei Gesa Platzhalter den Nachweis Erste Hilfe ein")],"gültig bis Dezember 2028"]];
const ERWARTET = [
 "Wer hat Zeit am 27.12.2026?",
 "Schick Ida Fantasius und Jaro Erfunden eine Nachricht: Könnt ihr am 30.12.2026 arbeiten?",
 "[[\"Cleo Musterfeld, Dezember 2026 172,5 Stunden in 23 Schichten\",\"16.12.2026: Beispielhausen Bf, 07:00–15:00\"],[]]",
 "Plane Gesa Platzhalter und Kira Vorlage am 30.12.2026 in Musterstadt Gbf ein",
 "Neuer Mitarbeiter Bernd Neuling, Eintritt 01.02.2027",
 "null",
 "Kombi 4 hat einen Platten, hinten links",
 "Nimm Arvid Brachfeld den Kombi 3 weg",
 "Verlängere die Unterkunft von Falk Demowski bis Ende Januar",
 "Welche Unterkunft ist am billigsten?",
 "Schick Arvid Brachfeld und Joris Fernbach eine Nachricht: Bitte reicht den fehlenden Tankbeleg nach.",
 "Lehn den Leistungsnachweis von Testdorf BÜ vom Montag ab, unleserlich",
 "Bestätige alle Ist-Zeiten",
 "Wer hat am meisten Urlaub übrig?",
 "[[\"Dazu gibt es nichts: Es ist kein Eintritt eingetragen.\"],[]]",
 "[[\"Dazu gibt es nichts: In der Verwaltung liegt noch kein Arbeitsvertrag, deshalb kenne ich kein Vertragsende.\"],[]]",
 "Leg mir eine Aufgabe an: November 2026, Bei 15 von 15 Personen ist der Lohn noch nicht freigegeben",
 "[[\"Es gibt keinen Unterschied: Bei beiden ist nichts eingetragen.\",\"November 2026: noch kein Umsatz.\",\"Oktober 2026: noch kein Umsatz.\"],[]]",
 "[[\"Dazu gibt es nichts: Im Dezember 2026 sind für kein Fahrzeug Kosten gebucht.\"],[]]",
 "[[\"Dazu gibt es nichts: Samstag, 26.12.2026: Niemand hat sich neu angemeldet.\"],[]]",
 "[[\"Dazu gibt es nichts: Kein Urlaubsantrag wartet auf eine Entscheidung.\"],[]]",
 "null",
 "Fehlt in KW 1 noch jemand?",
 "Fehlt uns im Januar 2027 jemand?",
 "Schick 5 Absperrbaken nach Testdorf",
 "Trag bei Gesa Platzhalter den Nachweis Erste Hilfe ein, gültig bis 31.12.2028"
];
  C.forEach(([d, f, q], i) => it(`${d}: ${f.at(-1).text} >> ${q}`, () => {
    let r = gespraech(q, { faden: f, welt, kontext: { drole: d }, jetzt: new Date("2026-12-26T09:00:00Z"), woerter, ordre: () => false, kennt: (s) => (/Zeit|Urlaub/u.test(s) ? (/Zeit/u.test(s) ? "plan-f50" : "pers-f5") : null) }); r = r && (r.satz || (r.f && JSON.stringify([r.f.saetze.map((s) => s.text), (r.f.vorschlaege || []).map((v) => v.frage)])) || r);
    expect(typeof r === "string" ? r : JSON.stringify(r)).toBe(ERWARTET[i]);
  }));
});
describe("dem Satz fehlt die Hälfte, Reihe drei", () => {
const P=["Arvid Brachfeld","Alba Testmann","Gesa Platzhalter","Kira Vorlage","Enno Sandmark","Oda Skizze","Joris Fernbach","Linus Tannreich","Bruno Probst-Probe","Falk Demowski","Hanno Scheinbar","Lasse Attrappe","Ida Fantasius","Jaro Erfunden","Dario Beispiel","Sverre Morgental"],woerter={personen:P,baustellen:["Musterstadt Gbf","Testdorf BÜ","Beispielhausen Bf","Probeheim Strecke","Übungstal Tunnel"],haeuser:["Haus Übungsblick","Pension Probe","Wohnung Modell"],projekte:[]},stamm=P.map(name=>({name})),welt={ma:{stamm,weeks:[]},data:{stammdaten:{mitarbeiter:stamm},weeks:[]}};
const A=(text,kopf,z=[],id="x-f1",f={},st={})=>({id:"a",text,e:{frageStand:{id,...st}},f:{art:"antwort",saetze:[{text:kopf,kopf:true},...z.map(t=>({text:t}))],gesten:[],...f}}),K=(t,b,st="offen",mehr={})=>({id:"k",text:t,stand:st,befehl:{auftrag:{id:"x"},buero:{id:"x",satz:b||t},...mehr},...(st==="lauf"?{lauf:{ok:true}}:{})}),N=(t)=>A(t,"Das habe ich als Auftrag verstanden.",["Es ist noch nichts geändert."],"");
const FREI=A("Wer hat am Mittwoch frei?","Am Mittwoch, 30. Dezember sind 13 Personen eingeplant und 10 frei.",["Ida Fantasius","Jaro Erfunden","Kira Vorlage","Lasse Attrappe"],"plan-f50");
const G1=A("Wer hat heute Geburtstag?","Samstag, 26.12.2026 1 Person hat Geburtstag",["Samstag, 26.12.2026: Enno Sandmark"]),BS=A("Welche Baustellen laufen nächste Woche?","KW 53 (28.12.2026 bis 03.01.2027): 6 Baustellen",["Musterstadt Gbf"],"plan-f1",{},{zeit:{genannt:"woche",kw:53,woche:{montag:"2026-12-28",kw:53}}});const C=[
["lohn",[A("Wie viele Überstunden hat Joris?","Joris Fernbach hat keine bezahlten Überstunden. Auf dem Stundenkonto stehen 4 Std.")],"zahl sie aus"],["lohn",[K("Zahl die Überstunden von Joris Fernbach aus")],"nein, nur die Hälfte"],["lohn",[K("Zieh Bruno 50 Euro ab")],"für den Schlüssel"],
["teamleiter",[G1],"schreib ihm was Nettes"],["einsatzleiter",[BS],"welche braucht die meisten Leute?"],["einsatzleiter",[K("Nimm Falk Demowski am 29.12.2026 aus dem Plan")],"stopp, nicht Falk, Gesa"],["einsatzleiter",[K("Nimm Falk Demowski am 29.12.2026 aus dem Plan","","lauf")],"und jetzt wieder rein"],
["statistiker",[A("Wie viele waren da?","01.12.2026 bis heute: im Schnitt 8,7 Personen am Tag"),A("und im November?","November 2026: im Schnitt 8,4 Personen am Tag")],"ist das besser geworden?"],["kraftstoff",[A("wie viel Liter?","Dezember 2026: 40 Liter")],"ist das normal?"],["qm",[A("x","Eine neue Abweichung ist erfasst",["Absperrung unvollständig: Probeheim Strecke"])],"ist das schlimm?"],
["chefin",[A("Welche Baustelle macht am meisten Probleme?","Modellingen Hbf und Probeheim Strecke haben die meisten Probleme",["Probeheim Strecke: 11 Schichten mit fehlenden Angaben","Musterstadt Gbf: 1 Schicht"])],"was ist da los?"],["chefin",[A("Welche Baustelle macht am meisten Probleme?","Probeheim Strecke hat die meisten Probleme",["Probeheim Strecke: 11 Schichten mit fehlenden Angaben"])],"wer kann das klären?"],["chefin",[A("Wie viele Leute sind im Urlaub?","Samstag, 26.12.2026 3 Personen sind abwesend",["Falk Demowski: 23.12.2026 bis 27.12.2026","Dario Beispiel: 25.12.2026 bis 29.12.2026"])],"wann kommen die wieder?"],
["qm",[A("Was wurde gemeldet?","Eine neue Abweichung ist erfasst: Absperrung")],"gib das an Enno"],["material",[K("Bestell Handlampen")],"zehn"],["verwaltung",[K("Kündige Oda zum Monatsende")],"warte, erst Ende Januar"],["unterkunft",[A("Welche Betten sind nächste Woche frei?","KW 53 2 Betten sind frei",["Haus Übungsblick (Musterstadt Gbf): 2 von 4 frei"]),A("wo ist es am günstigsten?","Am günstigsten ist Pension Probe.",["Pension Probe: 240,00 €","Haus Übungsblick: 480,00 €"])],"reservier zwei für Kira und Oda"]];
const ERWARTET = [
 "Zahl die Überstunden von Joris Fernbach aus",
 "Zahl die Hälfte der Überstunden von Joris Fernbach aus",
 "Zieh Bruno 50 Euro ab, für den Schlüssel",
 "Schick Enno Sandmark eine Nachricht: Alles Gute zum Geburtstag!",
 "Welche Baustelle braucht die meisten Leute in KW 53?",
 "Nimm Gesa Platzhalter am 29.12.2026 aus dem Plan",
 "Mach das rückgängig",
 "[[\"Weniger: zuletzt genannt 8,4 Personen, davor 8,7 Personen.\",\"01.12.2026 bis heute: im Schnitt 8,7 Personen am Tag\",\"November 2026: im Schnitt 8,4 Personen am Tag\"],[]]",
 "[[\"Einen Richtwert dafür hat niemand eingetragen. Das steht da:\",\"Dezember 2026: 40 Liter\"],[]]",
 "[[\"Einen Richtwert dafür hat niemand eingetragen. Das steht da:\",\"Eine neue Abweichung ist erfasst\"],[]]",
 "[[\"Modellingen Hbf und Probeheim Strecke haben die meisten Probleme\",\"Probeheim Strecke: 11 Schichten mit fehlenden Angaben\",\"Musterstadt Gbf: 1 Schicht\"],[]]",
 "Wer kümmert sich darum?",
 "[[\"2 Einträge, jeder mit seinem letzten Tag:\",\"Falk Demowski: 23.12.2026 bis 27.12.2026\",\"Dario Beispiel: 25.12.2026 bis 29.12.2026\"],[]]",
 "Weise Enno Sandmark eine Aufgabe zu: Eine neue Abweichung ist erfasst, Absperrung",
 "Bestell 10 Handlampen",
 "Kündige Oda zum 31.01.2027",
 "Buche Kira Vorlage und Oda Skizze in Pension Probe"
];
  C.forEach(([d, f, q], i) => it(`${d}: ${f.at(-1).text} >> ${q}`, () => {
    let r = gespraech(q, { faden: f, welt, kontext: { drole: d }, jetzt: new Date("2026-12-26T09:00:00Z"), woerter, ordre: () => false, kennt: () => true }); r = r && (r.satz || (r.f && JSON.stringify([r.f.saetze.map((s) => s.text), (r.f.vorschlaege || []).map((v) => v.frage)])) || r);
    expect(typeof r === "string" ? r : JSON.stringify(r)).toBe(ERWARTET[i]);
  }));
});
describe("dem Satz fehlt die Hälfte, Reihe vier", () => {
const P=["Arvid Brachfeld","Alba Testmann","Gesa Platzhalter","Kira Vorlage","Enno Sandmark","Oda Skizze","Joris Fernbach","Linus Tannreich","Bruno Probst-Probe","Falk Demowski","Hanno Scheinbar","Lasse Attrappe","Ida Fantasius","Jaro Erfunden","Dario Beispiel","Sverre Morgental"],woerter={personen:P,baustellen:["Musterstadt Gbf","Testdorf BÜ","Beispielhausen Bf","Probeheim Strecke","Übungstal Tunnel"],haeuser:["Haus Übungsblick","Pension Probe","Wohnung Modell"],projekte:[]},stamm=P.map(name=>({name})),welt={ma:{stamm,weeks:[]},data:{stammdaten:{mitarbeiter:stamm},weeks:[]}};
const A=(text,kopf,z=[],id="x-f1",f={},st={})=>({id:"a",text,e:{frageStand:{id,...st}},f:{art:"antwort",saetze:[{text:kopf,kopf:true},...z.map(t=>({text:t}))],gesten:[],...f}}),K=(t,b,st="offen",mehr={})=>({id:"k",text:t,stand:st,befehl:{auftrag:{id:"x"},buero:{id:"x",satz:b||t},...mehr},...(st==="lauf"?{lauf:{ok:true}}:{})}),N=(t)=>A(t,"Das habe ich als Auftrag verstanden.",["Es ist noch nichts geändert."],"");
const FREI=A("Wer hat am Mittwoch frei?","Am Mittwoch, 30. Dezember sind 13 Personen eingeplant und 10 frei.",["Ida Fantasius","Jaro Erfunden","Kira Vorlage","Lasse Attrappe"],"plan-f50");
const AL=A("Wie viele Stunden hat Alba diese Woche?","KW 52 (21.12.2026 bis 27.12.2026): Alba Testmann 37,5 Stunden.",["Montag, 21.12.2026: Musterstadt Gbf, 07:00–15:00"],"plan-f12",{},{person:"Alba Testmann",zeit:{genannt:"woche",kw:52,woche:{montag:"2026-12-21",kw:52}}});const C=[
["einsatzleiter",[AL],"und nächste?"],["chefin",[A("Wie viele Schichten laufen heute?","Samstag, 26.12.2026 2 Schichten",["Ida Fantasius, Übungstal Tunnel, 06:00–14:00"],"plan-f1")],"und wie viele letzten Samstag?"],["einsatzleiter",[FREI],"wer war gestern nicht da?"],
["verwaltung",[N("Lasse zieht um")],"neue Adresse ist Musterweg 12 in Frankfurt"],["verwaltung",[A("wie lange schon?","Falk Demowski: SiPo-Schein, bis 21.12.2026 (seit 5 Tagen abgelaufen)")],"plan den nicht mehr ein"],["material",[A("Wie viele Absperrgitter haben wir?","Absperrgitter (Übung) 30 Stück im Bestand",[],"mat-f1")],"bestell sonst nach"],
["projektmanager",[K("Übung Fünf","Lege ein Projekt an: Übung Fünf")],"Kunde Zwei"],["einsatzleiter",[K("Schreib Alba …","Schick Alba Testmann eine Nachricht: Bitte bring deinen Ausweis mit.")],"und die Warnweste"],["teamleiter",[K("Mein Bus springt nicht an","Weise dem Fuhrpark eine Aufgabe zu: Mein Bus springt nicht an, bis 26.12.2026")],"die Batterie glaube ich"]];
const ERWARTET = [
 "Wie viele Stunden hat Alba nächste Woche?",
 "Wie viele Schichten laufen letzten Samstag?",
 "null",
 "Ändere die Adresse von Lasse Attrappe auf Musterweg 12 in Frankfurt",
 "Weise der Einsatzleitung eine Aufgabe zu: Falk Demowski nicht mehr einplanen, ein Nachweis ist abgelaufen",
 "Bestell Absperrgitter nach",
 "Lege ein Projekt an: Übung Fünf, Kunde Zwei",
 "Schick Alba Testmann eine Nachricht: Bitte bring deinen Ausweis mit und die Warnweste",
 "Weise dem Fuhrpark eine Aufgabe zu: Mein Bus springt nicht an, die Batterie glaube ich, bis 26.12.2026"
];
  C.forEach(([d, f, q], i) => it(`${d}: ${f.at(-1).text} >> ${q}`, () => {
    let r = gespraech(q, { faden: f, welt, kontext: { drole: d }, jetzt: new Date("2026-12-26T09:00:00Z"), woerter, ordre: () => false, kennt: () => true }); r = r && (r.satz || (r.f && JSON.stringify([r.f.saetze.map((s) => s.text), (r.f.vorschlaege || []).map((v) => v.frage)])) || r);
    expect(typeof r === "string" ? r : JSON.stringify(r)).toBe(ERWARTET[i]);
  }));
});
