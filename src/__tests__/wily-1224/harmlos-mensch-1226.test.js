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
