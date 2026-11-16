// ============================================================
//  l-woche 6 (11.11.2026) — revue : UID de `buildICS` = sid du jour. Un homme posé DEUX fois dans
//  le même Kasten le même jour (deux lignes, deux fonctions) recevait deux VEVENT au MÊME UID :
//  le téléphone n'en garde qu'un (RFC 5545 : un UID = un événement), l'autre Schicht disparaît de
//  son calendrier. Attendu : chaque Schicht du fichier a son UID, et la 1re garde l'UID d'avant
//  (un calendrier déjà importé ne se corrige que par le MÊME UID — n°270).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, buildICS } from "../../lib/woche.js";

const SD = { mitarbeiter: [{ id: "m1", name: "Ali Arbeiter" }] };
const pers = (funktion, uhr) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[0] = { funktion, gemeldet: "Ali Arbeiter", abgerechnet: "", auto: "" };
  return { perDay, uhr };
};
function woche(zweimal) {
  const b = emptyBlock();
  b.titles[0] = "P-BAU-UID";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", sid: "s1-abc123" };
  b.pers = zweimal ? [pers("100 SI"), pers("200 HELFER")] : [pers("100 SI")];
  return { weeks: [{ tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] }], stammdaten: SD };
}
const uids = (ics) => [...ics.matchAll(/\r\nUID:([^\r\n]+)/g)].map((m) => m[1]);

describe("buildICS — un UID par événement", () => {
  it("deux lignes du même homme, même Kasten, même jour : deux événements, deux UID", () => {
    const u = uids(buildICS("Ali Arbeiter", woche(true), {}));
    expect(u).toHaveLength(2);
    expect(new Set(u).size).toBe(2);
  });
  it("la 1re garde l'UID qu'elle avait seule (pas de doublon dans un calendrier déjà importé)", () => {
    const seul = uids(buildICS("Ali Arbeiter", woche(false), {}));
    const deux = uids(buildICS("Ali Arbeiter", woche(true), {}));
    expect(seul).toHaveLength(1);
    expect(deux).toContain(seul[0]);
  });
});
