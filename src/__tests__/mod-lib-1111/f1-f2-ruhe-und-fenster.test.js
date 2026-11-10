// ============================================================
//  Audit 11.11.2026 (mod-lib) — deux fautes de temps.
//   F1  ruheVerstoesse (woche.js) : le repos se mesurait depuis le VOISIN de
//       liste (trié par début), pas depuis la dernière fin. Un poste court
//       posé dans un poste long (06-18 et 08-12 le lundi) cachait la nuit
//       trop courte qui suit (reprise mardi 02:00 = 8 h de repos).
//   F2  arbzgDurchschnitt (arbzg.js) : la fenêtre « AAAA-MM-JJ » se lisait à
//       minuit UTC et avançait en heure locale — le dernier jour tombait hors
//       du compte dès que la fenêtre traversait un changement d'heure.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, ruheVerstoesse } from "../../lib/woche.js";
import { arbzgDurchschnitt, ausgleichFenster } from "../../lib/arbzg.js";

const NAME = "Max Muster";
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function kasten(zeiten) {   // zeiten : { tagIndex: "HH:MM - HH:MM" }
  const b = emptyBlock(); b.titles[0] = "Köln Süd"; b.pers = [mkPers()];
  for (const [t, uhr] of Object.entries(zeiten)) {
    b.days[t] = { ...b.days[t], uhrzeit: uhr, kunde: "DB Netz" };
    b.pers[0].perDay[t] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  }
  return b;
}
const woche = (...bloecke) => ({ weeks: [{ tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: bloecke }] });

describe("F1 · ruheVerstoesse — le repos part de la dernière fin, pas du voisin de liste", () => {
  it("lu 06-18 + lu 08-12 (autre Kasten) + ma 02-10 : la nuit de 8 h est signalée", () => {
    const v = ruheVerstoesse(woche(kasten({ 0: "06:00 - 18:00", 1: "02:00 - 10:00" }), kasten({ 0: "08:00 - 12:00" })));
    const nacht = v.find((x) => !x.ueberschneidung);
    expect(nacht, "la nuit lu 18:00 → ma 02:00").toBeTruthy();
    expect(nacht.gap).toBeCloseTo(8, 5);
    expect(nacht.vonE.tag).toBe(0); expect(nacht.vonE.bis).toBe("18:00");
    expect(nacht.zuE.tag).toBe(1);
    const doppelt = v.filter((x) => x.ueberschneidung);
    expect(doppelt).toHaveLength(1);
    expect(doppelt[0].gap).toBeCloseTo(-10, 5);
  });
  it("un poste court DANS un poste long, puis un autre dedans : chevauchement, pas « 2 h de repos »", () => {
    const v = ruheVerstoesse(woche(kasten({ 0: "06:00 - 22:00" }), kasten({ 0: "08:00 - 10:00" }), kasten({ 0: "12:00 - 14:00" })));
    expect(v).toHaveLength(2);
    expect(v.every((x) => x.ueberschneidung)).toBe(true);
    expect(v[1].gap).toBeCloseTo(-10, 5);
  });
  it("deux postes qui se suivent : rien ne change (nuit 22-06 puis 12:00 → 6 h)", () => {
    const v = ruheVerstoesse(woche(kasten({ 0: "22:00 - 06:00", 1: "12:00 - 20:00" })));
    expect(v).toHaveLength(1);
    expect(v[0].gap).toBeCloseTo(6, 5);
  });
  it("journées espacées : aucun signalement", () => {
    expect(ruheVerstoesse(woche(kasten({ 0: "07:00 - 15:00", 1: "07:00 - 15:00", 2: "07:00 - 15:00" })))).toEqual([]);
  });
});

describe("F2 · arbzgDurchschnitt — chaque jour de la fenêtre compte, changement d'heure compris", () => {
  // les jours ouvrables (lundi–samedi) comptés sur le CALENDRIER, sans horloge
  const werktage = (von, bis) => { let n = 0;
    for (let t = Date.parse(von + "T00:00:00Z"); t <= Date.parse(bis + "T00:00:00Z"); t += 86400000) if (new Date(t).getUTCDay() !== 0) n++;
    return n; };
  for (const [bis, wahl] of [["2026-11-11", "6_monate"], ["2026-11-11", "24_wochen"], ["2026-10-26", "24_wochen"], ["2026-04-15", "6_monate"], ["2026-07-15", "24_wochen"], ["2026-03-28", "24_wochen"]]) {
    it(`fenêtre ${wahl} jusqu'au ${bis}`, () => {
      const fenster = ausgleichFenster(bis, wahl);
      const r = arbzgDurchschnitt({ historie: [], fenster });
      expect(r.werktageImFenster).toBe(werktage(fenster.von, fenster.bis));
    });
  }
  it("24 semaines = 144 jours ouvrables, toujours", () => {
    expect(arbzgDurchschnitt({ historie: [], fenster: ausgleichFenster("2026-11-11", "24_wochen") }).werktageImFenster).toBe(144);
  });
});
