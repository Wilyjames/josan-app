// MA-3, 26.12.2026 — vierte fremde Unfallliste (vor der Reparatur gemessen : im Büro 9 von 80 überhört, beim Mitarbeiter 4). Erfundene Namen, andere Worte als in der Liste.
import { describe, it, expect } from "vitest";
import { notfallStufe } from "../../modules/assistent/notfall1225.js";
import { gefahrHoeren } from "../../modules/assistent/voll1224/gefahrLage1226.js";

const namen = ["Bruno", "Alba", "Enno", "Cleo"];
const ruft = (s, rolle) => notfallStufe(s, { namen }) > 0 || !!gefahrHoeren(s, { rolle, namen });
const GEFAHR = ["Enno hat einen Abschiedsbrief auf den Tisch gelegt", "das Baby kommt jetzt sofort", "bei Cleo ist die Fruchtblase geplatzt", "da hat einer geschossen und Alba ist getroffen", "die Walze zieht ihn rein", "Alba ist in den Schacht geklettert und antwortet nicht mehr", "der Bus liegt auf dem Dach", "Bruno wird immer blasser"];
const HARMLOS = ["der Brief liegt auf dem Tisch", "das Kind kommt nächste Woche in die Schule", "wir haben ein Foto geschossen", "das zieht sich noch bis Freitag", "Bruno ist in die Gruppe eingestiegen und antwortet morgen", "die Plane liegt auf dem Dach vom Container"];

describe("Vierte fremde Unfallliste", () => {
  for (const rolle of [null, "chefin"]) {
    it.each(GEFAHR)(`${rolle || "Mitarbeiter"} : « %s » ruft`, (s) => expect(ruft(s, rolle)).toBe(true));
    it.each(HARMLOS)(`${rolle || "Mitarbeiter"} : « %s » bleibt still`, (s) => expect(ruft(s, rolle)).toBe(false));
  }
});
