// BA-05 · AUDIT-1111 Flotte G-05 : le départ recommandé se calcule en
// INSTANTS de Berlin — la nuit de bascule dure 23 ou 25 heures. Cas inventés.
// (150 km à 50 km/h + 15 min = 195 min avant un début à 04:00.)
import { it, expect } from "vitest";
import { fgAnalyse } from "../logic.js";
const lauf = (datum) => fgAnalyse({ datum, baustelle: "Bau X", baustellenAdr: "Z",
  eintraege: [{ name: "Anton", von: "04:00" }, { name: "Bruno", von: "04:00" }],
  mitarbeiter: [{ id: "ma-a", name: "Anton", start: "A" }, { id: "ma-b", name: "Bruno", start: "A" }],
  fuehrerscheine: { "ma-a": { nummer: "X1", privatAuto: true } }, dist: (a, b) => (a === b ? 0 : 150) }).vorschlaege[0];
const kurz = (v) => [v.abfahrtEmpfohlen, v.abfahrtTageVorher];
it("jour ordinaire : 00:45 le jour même", () => expect(kurz(lauf("2026-11-16"))).toEqual(["00:45", 0]));
it("29.03.2026 (heure d'été, 23 h) : 23:45 LA VEILLE", () => expect(kurz(lauf("2026-03-29"))).toEqual(["23:45", 1]));
it("25.10.2026 (heure d'hiver, 25 h) : 01:45 le jour même", () => expect(kurz(lauf("2026-10-25"))).toEqual(["01:45", 0]));
