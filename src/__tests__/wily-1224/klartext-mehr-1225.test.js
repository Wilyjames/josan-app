// S5 25.12.2026 (dritte Prüfung von Z0, 47 Aufträge) — schwäbisch, berlinisch, sächsisch, halb gesagt : der Satz wird zu dem Auftrag, den eine Karte liest. Erfundene Welt.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { klartext, frageText } = await import("../../modules/assistent/voll1224/klartext1225.js"); const { mundart } = await import("../../modules/assistent/voll1224/klartextWorte.js");
const jetzt = new Date("2026-12-24T10:00:00Z"), welt = { data: { stammdaten: { mitarbeiter: ["Enno Sandmark", "Elif Übungsberg", "Joris Fernbach", "Arvid Brachfeld", "Piet Entwurf", "Dario Beispiel", "Cleo Musterfeld"].map((name, i) => ({ id: `m${i}`, name })) }, weeks: [{ tag: "x", monday: "2026-12-20T23:00:00Z", blocks: [{ titles: ["Modellingen Hbf", "Testdorf BÜ", "Probeheim Strecke", "Beispielhausen Bf"] }] }] } };
const k = (s, drole = "material", ordre = null) => klartext(s, { welt, jetzt, kontext: { drole }, ordre });
it("Material", () => {
  const l = [
    ["bschtell mr zwanzg warnleuchta, noi, mach dreißg", "Bestell 30 Warnleuchten nach"], ["Trag amol ei, dass dr Joris fünf Absperrgitter mitgnomma hot.", "Gib Joris Fernbach 5 Absperrgitter"], ["d baka send do, vierzg stück, kosch eibucha", "Die Lieferung mit den Absperrbaken ist da, 40 Stück"],
    ["setz da mindeschtbestand bei gitter uff fuffzg nuff", "Setz den Mindestbestand von Absperrgitter auf 50"], ["bestand warnleuchta isch 47 han grad zählt", "Setz den Bestand von Warnleuchten auf 47"], ["dr arvid hot älles zrückgäba, hak des ab", "Nimm die Rückgabe von Arvid Brachfeld an"],
    ["S fehlet drei Warnleuchta en Beispielhausa, mach a Verluschtmeldung.", "3 Warnleuchten sind in Beispielhausen Bf verloren gegangen"], ["schtornier die bschtellung mit de handlampa, mir hend no gnuag", "Storniere die Bestellung der Handlampen"], ["oi handlampe isch he, schreib se ab", "Eine Handlampe ist kaputt"],
    ["zehn gitter von probeheim nach testdorf, dät i saga am dienstag", "Lager 10 Absperrgitter von Probeheim Strecke nach Testdorf BÜ um"], ["mei des mit de fünf gitter war falsch, s waret bloß vier", "Korrigiere die Ausgabe der Absperrgitter: 4 statt 5"], ["erinner me am achtazwanzigschta an d inventur", "Erinner mich am 28.12.2026 an: Inventur"],
    ["schreib älle vo modellinga se sollet d baka net em rega liega lassa", "Sag allen in Modellingen Hbf Bescheid: Bitte die baken nicht im regen liegen lassen"]]; expect(l.map(([s]) => [s, k(s)])).toEqual(l);
});
it("andere Profile", () => {
  const l = [
    ["chefin", "setz mä ne uffgabe für montach, steuerberater anrufen", "Erinner mich am 28.12.2026 an: Steuerberater anrufen"], ["teamleiter", "ruf ne erinnerung rein, morgen um fünfe, funkgeräte laden", "Erinner mich am 25.12.2026 um 5 Uhr an: Funkgeräte laden"], ["chefin", "schließ A-9004 ab, da kommt nix mehr", "Setz das Projekt A-9004 auf abgeschlossen"],
    ["chefin", "lad den Piet zum gespräch, montach 9 uhr, geht um seine fehlzeiten", "Schick Piet Entwurf eine Nachricht: Bitte komm am 28.12.2026 um 9 Uhr zum Gespräch. Es geht um: Fehlzeiten"],
    ["einsatzleiter", "Es wäre mir lieb, wenn der Plan der Vorwoche einfach in die KW 53 übernommen würde.", "Kopier den Plan der KW 52 in die KW 53"], ["einsatzleiter", "Ach bitte, nehmen Sie Frau Übungsberg aus Mittwoch heraus, nein, Verzeihung, aus Donnerstag", "Nimm Elif Übungsberg am Donnerstag aus dem Plan"],
    ["einsatzleiter", "Teilen Sie Herrn Beispiel bitte mit, dass sich sein Treffpunkt geändert hat, es ist jetzt der Parkplatz am Bahnhof", "Schick Dario Beispiel eine Nachricht: Dein Treffpunkt hat sich geändert, es ist jetzt der Parkplatz am Bahnhof"], ["einsatzleiter", "Ich darf Sie bitten, den fertigen Wochenplan jetzt an alle Mitarbeiter zu verschicken.", "Sende den Plan der KW 53"],
    ["fuhrpark", "frach den joris ma ob der verbandskasten im kombi noch gut is, also im 4er", "Schick Joris Fernbach eine Nachricht: Ist der Verbandskasten im Kombi 4 noch gut?"], ["lnb", "jib den von joris frei, passt alles", "Gib den Leistungsnachweis von Joris Fernbach frei"],
    ["verwaltung", "arvid kann ooch bahnüberjang jetz, schein is da, trag die 325 bei ihm ein", "Trag bei Arvid Brachfeld die Funktion BÜP ein"], ["lohn", "raise für elif, 1 euro mehr ab januar", "Erhöhe den Stundensatz von Elif Übungsberg ab 01.01.2027 um 1 Euro"], ["projektmanager", "second reminder kunde zwei, die offene vom oktober", "Schreib eine Mahnung an Kunde Zwei"]]; expect(l.map(([d, s]) => [d, s, k(s, d)])).toEqual(l);
});
it("eine Frage, ein halber Satz und ein Auftrag in Schriftdeutsch bleiben, wie sie sind", () => {
  for (const s of ["Wer hat die Handlampe kaputt gemacht?", "die gitter sind nicht da", "die kaputte handlampe wegschmeißen", "joris hat nicht alles zurückgegeben", "bestellung stornieren"]) expect([s, k(s)]).toEqual([s, null]);
  expect(k("Bestell zehn Warnwesten nach", "material", () => true)).toBe(null); expect(mundart("Geschichte, gewünscht, gelöscht")).toBe("Geschichte, gewünscht, gelöscht"); expect(mundart("Wie viel kostet das Zelt je Tag, jeden Tag, jetzt")).toBe("Wie viel kostet das Zelt je Tag, jeden Tag, jetzt");
});
it("Fragen um die Sache herum", () => {
  const f = (s, drole = "chefin", kennt = null) => frageText(s, { welt, jetzt, kontext: { drole }, kennt }), l = [
    ["warte ich überlege... darf Teamleiter die Löhne sehen? hoffentlich nicht", "Darf der Teamleiter die Löhne sehen?"], ["wat muss ick alles freijebn, zeig ma schnell", "Was wartet auf meine Freigabe?"], ["gibbet n wagen der doppelt vergeben is nächste woche", "Welche Fahrzeuge sind nächste Woche doppelt vergeben?"],
    ["kannst du sagen welche Aufgaben von mir sind schon zu spät", "Welche meiner Aufgaben sind überfällig?"], ["Was bedeutet diese 325 bei Joris, ich vergesse immer", "Was bedeutet die Funktion 325?"], ["November gegen Oktober, wo sin mä besser gewesen", "Vergleiche November mit Oktober"], ["Die Werkstatt ruft gleich an, wat war beim Bus 5 nochma kaputt?", "Was ist am Bus 5 kaputt?"],
    ["Wenn ich kurz fragen darf wie viele Leute fehlen uns denn am Mittwoch in Testdorf", "Welche Posten sind am Mittwoch in Testdorf BÜ offen?"], ["Kosch mr saga, wo mir em Dezember am meischta Gitter naduan hend?", "Auf welcher Baustelle sind die meisten Absperrgitter?"], ["wie viel leute arbeiten montag, wie viel dienstag, vergleich mit letzte jahr gleiche woche", "Wie viele Leute arbeiten am Montag?"]];
  expect(l.map(([s]) => [s, f(s)])).toEqual(l);
  for (const s of ["Wer arbeitet morgen?", "Was kostet der Bus 5?", "Welche Aufgaben hat Enno?", "Vergleiche November mit Oktober"]) expect([s, f(s)]).toEqual([s, null]);
  expect(f("Wer schloft grad em Haus Muster?", "unterkunft", (s) => /schläft/u.test(s))).toBe("Wer schläft gerade im Haus Muster?");
});
