// COORD 25.12.2026 : « Was hat sich heute geändert? » nannte einen internen Schlüssel (gesehen in der Produktion von COORD2).
import { readFileSync } from "node:fs"; import { describe, it, expect } from "vitest";
const q = readFileSync(new URL("../leser/dokumente.js", import.meta.url), "utf8"), KENNUNG = eval(/const KENNUNG = (\/.*\/i);/.exec(q)[1]);
describe("ein interner Schlüssel steht nie im Satz", () => {
  it("Schlüssel", () => { for (const k of ["gx:schicht_entfernt:ma:m1:weekTag=21.12-27.12.26|block=4|tag=6", "a-12", "ma_7", "band|ln|3"]) expect([k, KENNUNG.test(k)]).toEqual([k, true]); });
  it("Texte bleiben", () => { for (const k of ["Max Muster", "Urlaub: 3 Tage", "Baustelle Testdorf", "KW 52"]) expect([k, KENNUNG.test(k)]).toEqual([k, false]); });
});
