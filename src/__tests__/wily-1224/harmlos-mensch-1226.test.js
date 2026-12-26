// MA-3, 26.12.2026 (Ordre von COORD) — steht ein Mensch neben dem Harmlosen, bleibt es ein Unfall. 50 von 217 Unfällen schwiegen. Namen erfunden.
import { describe, expect, it } from "vitest"; import { notfallStufe } from "../../modules/assistent/notfall1225.js";
const namen = ["Linus Probe", "Alba Test", "Bruno Muster"];
const UNFALL = `Bruno ist vom Stapler gefallen, Brille kaputt|bin vom Hänger gefallen, die Lampe ist kaputt|ich bin gegen die Wand gerutscht, Beule am Kopf|Alba ist vom Anhänger gekippt, Helm kaputt
der Zaun ist umgekippt auf Bruno|der Stapel ist gekippt und hat Linus erwischt|den Poller umgefahren und einen Mann erwischt|den Zaun umgefahren und Bruno stand dahinter|Bake vom Zug erfasst und Bruno getroffen
die Klappe klemmt mir die Hand|der Kofferraum klemmt mir den Arm ein|der Sitz klemmt mir das Bein ein|Finger in Bremse geklemmt|die Schiebetür klemmt, Bruno steckt mit dem Arm drin
Bruno hat sich den Arm am Bagger gebrochen|der Finger an der Maschine ist ab|20 Liter Säure auf die Hand gekippt|200 Liter Diesel sind über Bruno gekippt
Splitter ins Auge gefallen|mir ist was ins Auge gefallen|ich sehe nichts mehr, Licht hat mich geblendet beim Schweißen|von der Sonne verbrannt, Bruno hat Blasen und Schüttelfrost
das Tablet und Bruno sind abgestürzt vom Mast|Bruno ist mit dem Handy abgestürzt|die Seite vom Gerüst ist abgestürzt mit Bruno|Handy ist gefallen, Bruno ist gefallen
Bruno ist umgekippt, keiner war da|Bruno ist umgekippt, niemand hilft|Bruno ist einfach umgekippt|Alba ist aus gefallen vom Gerüst|ich falle gleich um vor Hitze
bei der Schulung gab es einen Unfall, Bruno liegt am Boden|bei der Probe ist ein Feuer ausgebrochen|der Notarzt soll kommen, aber wir können keinen erreichen|mit reingerutscht in die Grube|Linus kommt nicht hoch, zum Glück lebt er`.split(/[|\n]/);
const HARMLOS = `die Lampe ist vom Regal gefallen und kaputt|der Fehler ist mir ins Auge gefallen|ich bin ins Bett gefallen, so müde|ich bin aus der Gruppe geflogen|die Chefin hat mich im Meeting voll überfahren mit ihren Ideen
der Kran ist umgekippt, keiner war drin|die Handbremse klemmt|die Tür klemmt|der Sitz vorne klemmt|der Arm vom Bagger ist gebrochen|der Arm am Kran ist gebrochen|mein Rechner ist abgestürzt
Bruno ist das Handy runtergefallen|Alba ist zu Fuß gekommen|der Termin rutscht auf Montag|der Beleg ist versehentlich mit reingerutscht|Bruno hat das Schild umgefahren|ich bin fast gestürzt
die Palette ist umgekippt|Bruno reagiert nicht auf meine Mails|Übung mit dem Notruf am Montag|Lampe ist vom Tisch gefallen, Glas gesprungen`.split(/[|\n]/);
describe("ein Mensch neben dem Harmlosen", () => { it.each(UNFALL)("Unfall : %s", (q) => expect(notfallStufe(q, { namen })).toBeGreaterThan(0)); it.each(HARMLOS)("kein Unfall : %s", (q) => expect(notfallStufe(q, { namen })).toBe(0));
  it.each(["Linus ist vom Stapler gefallen, Brille kaputt", "Karo ist vom Hänger gefallen, Handy kaputt"])("auch ohne Namensliste : %s", (q) => expect(notfallStufe(q)).toBeGreaterThan(0)); });
// Fehlalarme (Z0 und MA-1, 26.12.) : Geld, Papier und die App fallen, liegen und stehen drunter, ohne dass jemand in Gefahr ist.
import { gefahrHoeren } from "../../modules/assistent/voll1224/gefahrLage1226.js";
const ruft = (q, rolle) => notfallStufe(q, { namen }) > 0 || !!gefahrHoeren(q, { rolle, namen: ["Linus", "Alba", "Bruno"] });
describe("ruft nicht", () => { it.each(`Was wollt'ch'n grade von dir?|Löppt bi mi bald wat af?|Hilfe mit App|Fallen die Prämien für Nacht und Feiertag zusammen, oder zählt nur das Höhere|liegt da noch ein zettel für mich zum unterschreiben oder nich
ja also mein name muss wo drunter hat der chef gesagt welches blatt|Der Chef hat gesagt, er tauscht noch ein paar Leute aus, hat er mich dabei angefasst|Wat jitt et dann mieh am Fierdach?|hallo is noch was offen bei mir|und jetzt|bin durch die Prüfung gefallen, wann kann ich die wiederholen|ich bin fast vom Stuhl gefallen, als ich das Netto gesehen hab`.split(/[|\n]/))("Mitarbeiter : %s", (q) => expect(ruft(q, null)).toBe(false));
  it.each(["kosten die aus dem rahmen fallen dezember", "Falls ich gar nichts anklicke, passiert ja nichts, also welche Vorschläge liegen da und warten?", "mir ist der ganze Ordner runtergefallen"])("Büro : %s", (q) => expect(ruft(q, "chefin")).toBe(false)); });
describe("ruft auch im Büro", () => { it.each(["Alba hat einen allergischen Schock", "Bruno steht der Knochen raus", "der Bohrer ist abgebrochen und steckt Linus im Oberschenkel", "das Auto liegt auf Brunos Hand", "Linus ist weggetreten, ein Stein kam durch die Scheibe", "der Klotz ist direkt auf den Kollegen gefallen", "ein Nagel im Auge, die Brille war kaputt", "Bruno ist aus dem fahrenden Bus gefallen"])("%s", (q) => expect(ruft(q, "chefin")).toBe(true)); });
