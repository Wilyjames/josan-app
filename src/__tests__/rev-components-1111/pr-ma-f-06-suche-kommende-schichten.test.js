// PR-ma-f-06 (M2.p-ma-f, MAJEUR) — « Suchen » du Mitarbeiter : une Schicht à venir NON confirmée
// (`wirk.zaehlt` faux, label « Nicht bestätigt ») ne se trouvait pas ; le passé venait d'abord.
// Rouge avant la correction de src/components/MaSearch.jsx (l. 34 `!e.wirk.zaehlt`), vert après.
// Seule la Schicht « Storniert » reste muette (n°116). Ordre : à venir (date croissante), puis passé (décroissante).
import { describe, it, expect, afterEach } from "vitest";
import { emptyBlock, setBestaetigungsTor } from "../../lib/woche.js";
import { maSuchTreffer } from "../../components/MaSearch.jsx";

const NAME = "MA Test Eins";
function woche(tag, monday, status = "") {
  const b = emptyBlock();
  b.titles[0] = "BAU-KARLSRUHE";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde X", anr: "A-1", status };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  return { tag, monday: monday.toISOString(), blocks: [b] };
}
const WEEKS = [
  woche("13.07-19.07.26", new Date(2026, 6, 13)),
  woche("09.11-15.11.26", new Date(2026, 10, 9)),
  woche("16.11-22.11.26", new Date(2026, 10, 16)),
  woche("23.11-29.11.26", new Date(2026, 10, 23)),
  woche("30.11-06.12.26", new Date(2026, 10, 30), "Storniert"),
];
const HEUTE = new Date(2026, 10, 11, 10, 0);
const treffer = () => maSuchTreffer({ q: "karlsruhe", weeks: WEEKS, name: NAME, heute: HEUTE }).filter((t) => t.tab === "plan");

afterEach(() => setBestaetigungsTor(null));

describe("PR-ma-f-06 · Suchen · Schichten à venir non confirmées, à venir d'abord", () => {
  it("une Schicht à venir non confirmée se trouve, et vient en premier", () => {
    setBestaetigungsTor({ ab: "2026-01-01", conf: {}, conf2: {} });
    const wis = treffer().map((t) => t.ziel.wi);
    expect(wis).toContain(2);
    expect(wis).toContain(3);
    expect(wis).toEqual([2, 3, 1, 0]);   // 16.11, 23.11 (à venir, croissant) puis 09.11, 13.07 (passé, décroissant)
  });
  it("la Schicht stornierte reste invisible (n°116)", () => {
    expect(treffer().map((t) => t.ziel.wi)).not.toContain(4);
  });
  it("sans porte de confirmation : même ordre", () => {
    expect(treffer().map((t) => t.ziel.wi)).toEqual([2, 3, 1, 0]);
  });
});
