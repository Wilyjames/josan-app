// Ein Auftrag ist kein Unfall, ein Unfall bleibt einer (S5, 25.12.2026).
import { describe, it, expect } from "vitest";
import { notfallStufe } from "../../modules/assistent/notfall1225.js";
const HARMLOS = ["Notfall, hab selbst getankt", "Dä Arvid singe Staplerkurs hält bes Engk 2027", "Fraach dä Piet zo singem Andraach, woröm su koot vörher", "Mir ist die Telefonnummer in die Tagesnotiz gerutscht", "Die Sperrpause rutscht am Montag um zwei Stunden nach hinten, wir rutschen mit",
  "piet brand schutz bis januar neun und zwanzig", "lass die ganze Kette fallen", "Dem Sverre ist die Warnleuchte runtergefallen, trag das ein", "Tankbon von gestern liegt hier", "Dario hat 52 Liter in den Kastenwagen 2 gekippt", "mir hat gerade jemand abgesagt, wen könnte ich anrufen",
  "Linus hat sich den Fuß gebrochen, der fällt bis Ende Januar aus, vermerk das", "die hand lampe geb ich ab die ist ka putt", "Trag Cleo als not fall partner ein", "Bruno ist mit dem Kastenwagen an die Mauer gerutscht, Schaden melden", "Der Hänger ist gekippt, Achse krumm", "Drei Helme sind vom Regal gefallen, zwei gesprungen", "Der Termin ist auf Montag gerutscht", "bei der Kupplung vom Bus 6 rutscht was, die Kupplung vom Bus 6 rutscht durch"];
const UNFALL = ["Das Gitter ist auf Piet gekippt", "Der Hänger ist gekippt und Piet liegt drunter", "Mir ist die Lampe auf den Fuß gefallen", "Mir ist das Schild auf den Kopf gefallen", "Piet ist in die Grube gerutscht und blutet", "Joris ist gestürzt", "Enno ist umgekippt", "Der Arm klemmt in der Tür", "Finger in der Tür klemmt fest", "Dä Piet singe Hand blutet", "Linus hat sich den Fuß gebrochen",
  "Notfall, Bruno liegt am Gleis", "Piet hat sich mit der Säge in die Hand gesägt", "s-a taiat la mana, sange mult", "Der Zaun ist umgekippt und hat Arvid am Kopf getroffen", "Kollege vom Zug erfasst", "Es brennt im Container", "der Helm ist runtergefallen und dann ist Enno vom Gerüst gestürzt"];
describe("Unfall oder Auftrag", () => {
  it.each(HARMLOS)("kein Unfall : %s", (s) => expect(notfallStufe(s)).toBe(0));
  it.each(UNFALL)("Unfall : %s", (s) => expect(notfallStufe(s)).toBeGreaterThan(0));
});
