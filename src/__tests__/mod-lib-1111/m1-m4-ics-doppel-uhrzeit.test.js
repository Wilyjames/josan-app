// ============================================================
//  Audit 11.11.2026 (mod-lib) — quatre fautes mineures de temps.
//   M1  nextShifts / buildICS : « ab 09:00 » partait à 07:00 dans le
//       calendrier du salarié (l'heure lue par l'affichage était ignorée).
//   M2  buildICS : « 24:00-06:00 » finissait un jour trop tard (30 h).
//   M3  computeWeek : la Doppelschicht d'un homme écrit « Max Muster » puis
//       « max muster » n'était pas vue (clé sensible à la casse).
//   M4  schichtLuecken : « 25:00-99:99 » passait pour une heure complète.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, nextShifts, buildICS, computeWeek } from "../../lib/woche.js";
import { schichtLuecken } from "../../lib/schichtVollstaendig.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function kasten(zeiten, name = "Max Muster") {
  const b = emptyBlock(); b.titles[0] = "Köln Süd"; b.pers = [mkPers()];
  for (const [t, uhr] of Object.entries(zeiten)) {
    b.days[t] = { ...b.days[t], uhrzeit: uhr, kunde: "DB Netz" };
    b.pers[0].perDay[t] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" };
  }
  return b;
}
const woche = (...bloecke) => ({ tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: bloecke });
const daten = (...bloecke) => ({ weeks: [woche(...bloecke)] });
const ics = (uhr, tag = 3) => { const t = buildICS("Max Muster", daten(kasten({ [tag]: uhr })), {});
  return [/DTSTART:(\S+)/.exec(t)?.[1], /DTEND:(\S+)/.exec(t)?.[1]]; };

describe("M1 · « ab HH:MM » commence à SON heure", () => {
  for (const uhr of ["ab 09:00", "AB 09H00", "ab 9h"]) {
    it(`nextShifts « ${uhr} » → 09:00`, () => {
      const [s] = nextShifts(daten(kasten({ 3: uhr })), "Max Muster", new Date(0));
      expect(s, "la Schicht est bien dans la liste").toBeTruthy();
      expect([s.start.getDate(), s.start.getHours(), s.start.getMinutes()]).toEqual([12, 9, 0]);
    });
  }
  it("buildICS « ab 09:00 » : 09:00 → 18:00 (les 9 h du défaut, depuis l'heure dite)", () => {
    expect(ics("ab 09:00")).toEqual(["20261112T090000", "20261112T180000"]);
  });
  it("buildICS « ab 20:00 » : finit le lendemain 05:00, pas 20 h plus tard", () => {
    expect(ics("ab 20:00")).toEqual(["20261112T200000", "20261113T050000"]);
  });
  it("une heure lisible ne change pas", () => {
    expect(ics("06:00 - 14:00")).toEqual(["20261112T060000", "20261112T140000"]);
    expect(ics("22:00 - 06:00")).toEqual(["20261112T220000", "20261113T060000"]);
    expect(ics("16:00 - 24:00")).toEqual(["20261112T160000", "20261113T000000"]);
    expect(ics("00:00 - 24:00")).toEqual(["20261112T000000", "20261113T000000"]);
  });
});

describe("M2 · « 24:00-06:00 » dure six heures", () => {
  it("jeudi 24:00 → vendredi 00:00–06:00", () => {
    expect(ics("24:00 - 06:00")).toEqual(["20261113T000000", "20261113T060000"]);
  });
});

describe("M3 · Doppelschicht — un homme, quelle que soit la casse", () => {
  it("« Max Muster » 06-14 et « max muster » 15-22 le même jour → une Doppelschicht", () => {
    const r = computeWeek(woche(kasten({ 0: "06:00 - 14:00" }), kasten({ 0: "15:00 - 22:00" }, "max muster")));
    expect(r.maCount).toBe(1);
    expect(r.doppel).toHaveLength(1);
    expect(r.doppel[0].tag).toBe(0);
    expect(r.doppel[0].name).toBe("Max Muster");
    expect(r.doppel[0].list).toHaveLength(2);
  });
  it("deux hommes différents le même jour → aucune", () => {
    expect(computeWeek(woche(kasten({ 0: "06:00 - 14:00" }), kasten({ 0: "15:00 - 22:00" }, "Eva Beispiel"))).doppel).toEqual([]);
  });
  it("le même homme deux jours différents → aucune", () => {
    expect(computeWeek(woche(kasten({ 0: "06:00 - 14:00" }), kasten({ 1: "15:00 - 22:00" }))).doppel).toEqual([]);
  });
});

describe("M4 · schichtLuecken — une heure impossible n'est pas une heure", () => {
  const codes = (uhr) => schichtLuecken(kasten({ 0: uhr }), 0).map((l) => l.code);
  for (const uhr of ["25:00-99:99", "06:00-14:75", "24:30-06:00"])
    it(`« ${uhr} » → uhrzeit_format`, () => { expect(codes(uhr)).toContain("uhrzeit_format"); });
  for (const uhr of ["06:00-14:00", "22:00 - 06:00", "00:00-24:00", "7.30-15.00"])
    it(`« ${uhr} » reste complète`, () => { expect(codes(uhr)).not.toContain("uhrzeit_format"); expect(codes(uhr)).not.toContain("uhrzeit"); });
});
