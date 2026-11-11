// revue 11.11 (audit durchfuehrung H2) : « 7:00-15:00 » se lit « 07:00 » / « 15:00 ».
import { describe, it, expect } from "vitest";
import { splitUhrzeit, parseHM } from "../../lib/format.js";

describe("splitUhrzeit complète l'heure à deux chiffres", () => {
  it("heure à un chiffre", () => {
    expect(splitUhrzeit("7:00-15:00")).toEqual(["07:00", "15:00"]);
    expect(splitUhrzeit("6.30 – 9.15")).toEqual(["06:30", "09:15"]);
  });
  it("les formes déjà justes ne changent pas, l'illisible reste [null, null]", () => {
    expect(splitUhrzeit("22:00-06:00")).toEqual(["22:00", "06:00"]);
    expect(splitUhrzeit("ab 9")).toEqual([null, null]);
    expect(splitUhrzeit("")).toEqual([null, null]);
  });
  it("une comparaison de texte suit l'ordre des heures", () => {
    const [v, b] = splitUhrzeit("7:00-15:00");
    expect(v < b).toBe(true);
    expect(parseHM(v)).toBe(420);
  });
});
