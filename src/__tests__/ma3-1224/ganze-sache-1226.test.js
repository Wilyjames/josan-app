// MA-3, 26.12.2026 : was gesagt ist, steht ganz auf der Karte (voll1224/ganzeSache1226.js). Nach Ursache ; die Sätze sind frei erfunden.
import { describe, it, expect } from "vitest"; import { ganzeSache } from "../../modules/assistent/voll1224/ganzeSache1226.js"; import { maFrageNeu } from "../../lib/assistent/maFrageNeu1226.js"; import { tlAuftrag } from "../../modules/assistent/voll1224/tlAuftrag1225.js"; import { gefahrHoeren } from "../../modules/assistent/voll1224/gefahrLage1226.js"; import { maErinnern } from "../../modules/assistent/voll1224/maErinnern1226.js"; import { feierabendWann } from "../../modules/assistent/voll1224/maFrage1225.js"; import { gehoertRichten } from "../../lib/assistent/gehoert1225.js"; import { teileOrdre } from "../../modules/assistent/korrektur1224.js";
const namen = ["Bruno Probst-Probe", "Enno Sandmark", "Cleo Musterfeld", "Linus Tannreich"], jetzt = new Date("2026-12-24T08:00:00Z"), ma = (s) => ganzeSache(s, { namen, jetzt }), tl = (s) => ganzeSache(s, { drole: "teamleiter", namen, jetzt });
describe("die ganze Sache", () => {
  it.each([
    ["sag dem Bruno bitte mal dass ich seinen Schlüssel eingesteckt habe", "Schreib Bruno: Ich habe deinen Schlüssel eingesteckt"], ["sag bruno dass ich gleich komme", "Schreib Bruno: Ich komme gleich"], ["Sag Enno Bescheid, dass die Gitter da sind", "Schreib Enno: Die Gitter sind da"],
    ["trag ins tagebuch ein dass wir wegen sturm um vierzehn uhr aufgehört haben", "Schreib ins Bautagebuch: Wir haben wegen sturm um vierzehn uhr aufgehört"], ["notier im Tagebuch dass wir ab zehn Uhr nicht arbeiten konnten bis halb zwei", "Schreib ins Bautagebuch: Wir konnten ab zehn Uhr nicht arbeiten bis halb zwei"], ["dreißig Meter Kabel verlegt ins Bautagebuch bitte", "Schreib ins Bautagebuch: Dreißig Meter Kabel verlegt"],
    ["Akkus leer, Schrauben alle, was machen", "Mein Anliegen: Akkus leer, Schrauben alle"], ["schick allen in meiner Gruppe dass das Tor kaputt ist", "Schreib meinem Team: Das Tor ist kaputt"],
  ])("Mitarbeiter : %s", (s, soll) => expect(ma(s)).toBe(soll));
  it.each([
    ["Cleo soll bis Montag das Lager aufräumen, sag ihr das bitte", "Schick Cleo Musterfeld eine Nachricht: Deine Aufgabe bis 28.12.2026: Das Lager aufräumen"], ["ist der Urlaub von Enno durch oder liegt der noch bei mir", "Ist der Urlaub von Enno Sandmark genehmigt?"],
    ["Sprinter streikt, wir brauchen für morgen einen Leihwagen", "Weise dem Fuhrpark eine Aufgabe zu: Sprinter streikt, wir brauchen für morgen einen Leihwagen, bis 24.12.2026"], ["zwei von meinen Leuten schlafen im Bus, die brauchen ein Bett", "Weise der Unterkunft eine Aufgabe zu: Zwei von meinen Leuten schlafen im Bus, die brauchen ein Bett, bis 24.12.2026"],
    ["Sag meinen Leuten: Morgen eine Stunde früher", "Schreib meinem Team: Morgen eine Stunde früher"], ["Schreib dem Linus mal bitte dass seine Bescheinigung bei mir liegt", "Schreib dem Linus, dass seine Bescheinigung bei mir liegt"],
  ])("Teamleiter : %s", (s, soll) => expect(tl(s)).toBe(soll));
  it("jedem seine Aufgabe : zwei Nachrichten, der Schirm teilt sie", () => {
    const s = tl("Linus kümmert sich um den Müll, Bruno nimmt die Werkzeuge, beides bis morgen"); expect(teileOrdre(s, () => true, { stamm: [], ma: {}, data: {} })).toEqual(["Schick Linus Tannreich eine Nachricht: Deine Aufgabe bis 25.12.2026: Um den Müll kümmern", "schick Bruno Probst-Probe eine Nachricht: Deine Aufgabe bis 25.12.2026: Die Werkzeuge"]);
  });
  it("die Zeit der anderen meldet Wily nicht ; ein Eintrag im Bautagebuch wird nicht geändert", () => {
    const z = ma("trag für mich und Bruno von acht bis siebzehn uhr ein, pause eine stunde"); expect(z.chips.map((c) => c.frage)).toEqual(["Melde meine Ist-Zeiten heute von 8 bis 17 Uhr mit 60 Minuten Pause", "Schreib meinem Team: Bitte meldet eure Ist-Zeiten für heute"]);
    expect(ma("lösch den letzten eintrag im bautagebuch").kopf).toBe("Einen Eintrag im Bautagebuch ändere ich nicht.");
  });
  it.each(["Schreib der Dispo, dass der Zaun fehlt, und trag es ins Bautagebuch ein", "Schreib Bruno, dass der Hof geräumt wird, und dass niemand davor parkt", "Mach einen Eintrag zu vorhin ins Tagebuch", "schick meinem Team eine Nachricht", "Sag Bescheid, dass die Lohnabrechnung da ist", "Ich habe Hunger und gehe heim"])("bleibt, wie es ist : %s", (s) => expect(ma(s)).toBeNull());
  it.each(["Wegen der Fahrt muss keiner mehr was tun, Ersatzwagen steht da", "Genehmige den Urlaub von Enno", "Wo schläft Bruno, im Auto oder im Zimmer?"])("Teamleiter, bleibt : %s", (s) => expect(tl(s)).toBeNull());
  it("Tankbeleg, Aufsicht, jede Woche", () => {
    expect(ma("getankt für 61,90 Euro, was mach ich mit dem Bon")).toBe("Lade meinen Tankbeleg hoch: 61,90 Euro"); expect(ma("grad vollgetankt siebenundvierzig euro zehn, wohin mit der Quittung")).toBe("Lade meinen Tankbeleg hoch: 47,10 Euro"); expect(ma("hab nicht getankt, Beleg verloren")).toBeNull();
    expect(ma("wer macht morgen die Aufsicht")).toBe("Bin ich am 25.12.2026 Sakra?"); expect(ma("erinner mich jeden Montag um 6 Uhr an die Weste").chips[0].frage).toBe("Erinnere mich am 28.12.2026 um 06:00 Uhr: Weste"); expect(ma("erinner mich jeden abend an die schicht vom nächsten tag")).toBeNull();
  });
  it.each([["hat der Kollege eigentlich einen gültigen Führerschein", "fremdnachweis"], ["bis wann ist die Strecke gesperrt", "sperrzeit"], ["krieg ich Kilometergeld wenn ich mit dem eigenen Auto komme", "fahrtkosten"], ["habe ich einen gültigen Schein", null], ["Tankgeld bitte, ich hab getankt", null]])("was die App nicht führt : %s", (s, k) => expect(maFrageNeu(s)).toBe(k));
  it.each([["der Fuhrpark soll mir mal sagen wo der Kombi steht", "Frag den Fuhrpark: Wo steht der Kombi?"], ["kann mir einer vom Lager verraten wie viele Lampen noch da sind", "Frag die Materialwirtschaft: Wie viele Lampen sind noch da?"], ["Das Personalbüro soll mir sagen wann der Vertrag kommt", "Frag die Verwaltung: Wann kommt der Vertrag?"]])("Frag die Stelle : %s", (s, soll) => expect(tlAuftrag(s, { jetzt, namen, orte: ["Musterstadt"], kunden: [] })).toBe(soll));
  it("das Büro erzählt, was war : kein Alarm ; wer draußen ist, bekommt ihn", () => { const s = "In Musterstadt stand heute einer ohne Weste im Gleis"; expect(gefahrHoeren(s, { rolle: "qm" })).toBeNull(); expect(gefahrHoeren(s, { rolle: null })).toBeTruthy(); });
  it.each([
    ["Auf der Liste von gestern steht Bruno drauf, der war aber nicht da", "Schreib der Disposition: Auf der Liste von gestern steht Bruno drauf, der war aber nicht da"], ["Linus ist nicht gekommen, Telefon aus, wir warten seit sechs", "Schreib der Disposition: Linus ist nicht gekommen, Telefon aus, wir warten seit sechs"],
    ["im zimmer klo verstopft und licht geht nicht, wer macht das", "In der Unterkunft gibt es ein Problem: Klo verstopft und licht geht nicht"], ["mein Bruder hat am dritten Mai Hochzeit, da brauch ich den Tag frei", "Ich möchte Urlaub am 03.05.2027"],
    ["wann muss ich nach den Feiertagen wieder ran", "Wo arbeite ich nächste Woche?"], ["hab ich im März mal ein Wochenende frei", "Wann habe ich im März frei?"],
  ])("Mitarbeiter, ganz : %s", (s, soll) => expect(ma(s)).toBe(soll));
  it("wer krank klingt, wird gefragt ; wer eine Mitfahrt sucht oder tauschen will, bekommt Knöpfe", () => {
    expect(ma("mich hats voll erwischt, morgen wird das nichts").chips[0].frage).toBe("Ich bin ab 25.12.2026 krank"); expect(ma("mein Wagen ist kaputt, kann mich am Montag jemand mitnehmen").chips[0].frage).toMatch(/^Schreib der Disposition: Ich brauche am 28\.12\.2026 eine Mitfahrt/u);
    expect(ma("hat Enno am Samstag Schicht oder kann der für mich").chips[0].frage).toBe("Schreib Enno Sandmark: Kannst du am 26.12.2026 meine Schicht übernehmen?"); expect(ma("der Polier muss los und der Zettel ist noch nicht unterschrieben").chips[0].frage).toBe("Öffne meinen Leistungsnachweis");
  });
  it.each([
    ["mach mir bitte den Wochenbericht fertig", "Schreib den Wochenbericht"], ["die Aufgabe mit dem Zaun ist erledigt", "Markier die Aufgabe „Zaun“ als erledigt"], ["wen hab ich am achtundzwanzigsten noch frei", "Wer ist am 28.12.2026 frei?"],
    ["In Testdorf fehlen mir am Neujahr zwei Posten und ein Sakra", "Lege den Bedarf für Testdorf an: 2 Posten am 01.01.2027. Dann lege den Bedarf für Testdorf an: 1 Sakra am 01.01.2027"], ["Arvid braucht das Zimmer erst ab Neujahr", "Arvid braucht das Zimmer erst ab 01.01.2027"],
  ])("Teamleiter, ganz : %s", (s, soll) => expect(tl(s)).toBe(soll));
  it.each(["Die Aufgabe „Schlüssel zählen“ ist erledigt", "Der Bericht ist da und sagt mir nichts"])("Teamleiter, unverändert : %s", (s) => expect(tl(s)).toBeNull());
  it("zwei Leute wollen zugleich frei : eine Frage, nie ein Storno", () => { const r = tl("Bruno Urlaub wollen aber gleiche Woche Enno auch weg geht das"); expect(r.kopf).toBe("Zwei Leute möchten zur gleichen Zeit frei haben."); expect(JSON.stringify(r)).not.toMatch(/storn/iu); });
  it("« wenn Feierabend ist » : das Ende der Schicht aus dem Plan ; die zweite Uhrzeit gilt", () => {
    expect(maErinnern("erinner mich wenn Feierabend ist an die Fotos", { jetzt, ende: "heute um 15:00 Uhr" })).toBe("Erinnere mich am 24.12.2026 um 15:00 Uhr: Fotos"); expect(maErinnern("erinner mich wenn Feierabend ist an die Fotos", { jetzt })).toBeNull();
    expect(maErinnern("kannst du mich um fünf wecken, nein, halb sechs reicht", { jetzt })).toBe("Erinnere mich am 25.12.2026 um 05:30 Uhr: Aufstehen");
    expect(feierabendWann({ ma: { name: "Enno Sandmark", maId: "m1", weeks: [] } }, jetzt)).toBeNull();
  });
  it.each([["Muss ich das Bautagebuch auch schreiben wenn nichts war", "buchpflicht"], ["hat die Cleo überhaupt den Lehrgang", "fremdnachweis"]])("ehrliche Antwort : %s", (s, k) => expect(maFrageNeu(s)).toBe(k));
  it.each([
    ["ich war am Montag bis 17 Uhr da und nicht bis 15 Uhr", "Melde meine Ist-Zeiten am 21.12.2026 bis 17:00 Uhr"], ["gestern bis halb sechs gearbeitet nicht bis vier, das stimmt nicht", "Melde meine Ist-Zeiten gestern bis 17:30 Uhr"], ["Trag bitte nach dass wir heute drei Stunden gewartet haben", "Schreib ins Bautagebuch: Wir haben heute drei Stunden gewartet"],
    ["Cleo ist noch nicht erschienen und ans Telefon geht keiner", "Schreib der Disposition: Cleo ist noch nicht erschienen und ans Telefon geht keiner"], ["der Kunde will jetzt den Leistungsnachweis unterschreiben", "Öffne meinen Leistungsnachweis"], ["Jacke zu eng, brauch XXL", "Ich brauche eine Jacke in Größe XXL"],
    ["hab einen neuen Schein gemacht, wohin damit", "Lade meinen Nachweis hoch"], ["gibt es morgen Frost in Testdorf", "Wie wird das Wetter morgen in Testdorf?"], ["sag dem Bruno dass seine Lampe im Bus liegt", "Schreib Bruno Probst-Probe: Deine Lampe liegt im Bus"],
  ])("Mitarbeiter, die Sache stimmt : %s", (s, soll) => expect(ma(s)).toBe(soll));
  it.each(["Setz den Bestand von Stiefel Größe 44 auf 12", "Cleo braucht eine Hose und Handschuhe", "Schreib der Disposition: Bruno ist nicht da, Handy aus", "ich lieg flach"])("Mitarbeiter, bleibt : %s", (s) => expect(ma(s)).toBeNull());
  it("eine Frage zum Kunden ist keine Arbeitszeit ; ein Tausch nennt beide Tage", () => { expect(ma("der Bauleiter möchte dass wir bis fünf bleiben, darf ich da zusagen").chips[0].frage).toMatch(/^Schreib der Disposition: /u); expect(ma("kann Enno Samstag für mich, ich mach dafür seinen Sonntag").chips[0].frage).toBe("Schreib Enno Sandmark: Kannst du am 26.12.2026 meine Schicht übernehmen? Dafür arbeite ich am 27.12.2026 für dich."); });
  it.each([
    ["wir brauchen für Testdorf am 5. Januar drei Posten", "Lege den Bedarf für Testdorf an: 3 Posten am 05.01.2027"], ["mach mir einen Bericht über die Woche", "Schreib den Wochenbericht"], ["schreib allen die morgen arbeiten Helm nicht vergessen", "Schreib allen, die morgen arbeiten: Helm nicht vergessen"], ["fehlen noch Leistungsnachweise vom November", "Welche Leistungsnachweise fehlen im November?"],
    ["Hab ich die Stunden schon alle freigegeben", "Welche Stunden sind noch nicht freigegeben?"], ["Bruno und Linus bitte nicht mehr zusammen einteilen", "Weise der Einsatzleitung eine Aufgabe zu: Bruno und Linus bitte nicht mehr zusammen einteilen, bis 24.12.2026"], ["wer hat am Montag noch nichts zu tun", "Wer ist am 28.12.2026 frei?"],
  ])("Teamleiter, die Sache stimmt : %s", (s, soll) => expect(tl(s)).toBe(soll));
  it("ohne Namen fragt Wily, wen", () => expect(tl("nimm den Neuen am Montag aus der Schicht raus").kopf).toBe("Wen meinst du?"));
  it("Tankstelle : steht nicht in der App", () => expect(maFrageNeu("wo gibt es hier eine Tankstelle für die Tankkarte")).toBe("tankstelle"));
  it.each([["erinner mi morgen um achte", /erinner mich morgen um acht/u], ["der Linus is net uffgedaucht", /aufgetaucht/u], ["de lampn san hi", /kaputt/u]])("Dialekt : %s", (s, r) => expect(gehoertRichten(s, { namen: [], draussen: true })).toMatch(r));
});
