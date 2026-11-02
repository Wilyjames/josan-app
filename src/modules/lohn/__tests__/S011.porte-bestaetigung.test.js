// ============================================================
//  S011 (campagne 150, 08.08) — UNE VACATION NON CONFIRMÉE NE SE PAIE PAS.
//
//  Mesuré sur le staging : quatre personnes sur le MÊME Kasten, le même
//  jour. Trois avaient confirmé, Carla non — puis Carla a explicitement
//  REFUSÉ. Le Wochenplan l'excluait (51:45 h sur 60:00), le Cockpit la
//  comptait comme non confirmée — et la paie lui versait 115,50 €.
//
//  Ce banc reproduit exactement ce cas, sur les fonctions pures. S'il passe,
//  la logique est saine et le défaut est dans le câblage de l'écran ; s'il
//  échoue, il tient le coupable.
// ============================================================
import { wKey } from "../../bestaetigung/logic.js"; // n°345
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, statusMapAlle } from "../logic.js";
import { emptyBlock } from "../../../lib/woche.js";

const TAG = "03.08-09.08.26";
const MONTAG = new Date(2026, 7, 3).toISOString();
const TS = "2026-08-04T06:00:00.000Z";

/** Un Kasten avec quatre personnes le lundi, même horaire. */
function woche() {
  const b = emptyBlock();
  b.titles[0] = "Teststrecke Süd";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-15:00", kunde: "InfraGo", anr: "A-9001" };
  for (const [fn, nom] of [["100 SI", "Anna"], ["100 SI", "Bruno"], ["100 SI", "Carla"], ["150 SA", "Dora"]]) {
    const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    row.perDay[0] = { funktion: fn, gemeldet: nom, abgerechnet: nom, auto: "" };
    b.pers.push(row);
  }
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

const SD = {
  mitarbeiter: ["Anna", "Bruno", "Carla", "Dora"].map((n) => ({ id: n.toLowerCase(), name: n })),
  loehne: { anna: { std: 12 }, bruno: { std: 12 }, carla: { std: 12 }, dora: { std: 12 } },
  pausenregel: [{ h: 5, min: 30 }, { h: 9, min: 45 }, { h: 10, min: 60 }],
};

describe("S011 — la porte de confirmation commande la paie", () => {
  it("trois confirmés sur quatre : le quatrième n'est PAS payé", async () => {
    const { allEinsaetze } = await import("../../../lib/woche.js");
    const data = { weeks: [woche()], stammdaten: SD };
    const einsaetze = allEinsaetze(data).map((e) => ({ ...e, date: new Date(2026, 7, 3) }));
    const conf2 = {
      [wKey(TAG, "Anna")]: { schichten: { "b0:t0:p0": { st: "bestaetigt", ts: TS } } },
      [wKey(TAG, "Bruno")]: { schichten: { "b0:t0:p1": { st: "bestaetigt", ts: TS } } },
      // Carla : AUCUNE entrée
      [wKey(TAG, "Dora")]: { schichten: { "b0:t0:p3": { st: "bestaetigt", ts: TS } } },
    };
    const statusMap = statusMapAlle(data, {}, conf2);
    const res = berechneLohnMonat({ einsaetze, sd: SD, konfig: {}, ist: {}, monat: "2026-08", statusMap });
    const payes = (res.rows || []).map((r) => r.name);
    expect(payes, "Carla n'a pas confirmé — elle ne doit pas figurer").not.toContain("Carla");
    expect(payes).toEqual(expect.arrayContaining(["Anna", "Bruno", "Dora"]));
  });

  it("un REFUS explicite ne se paie pas davantage", async () => {
    const { allEinsaetze } = await import("../../../lib/woche.js");
    const data = { weeks: [woche()], stammdaten: SD };
    const einsaetze = allEinsaetze(data).map((e) => ({ ...e, date: new Date(2026, 7, 3) }));
    const conf2 = {
      [wKey(TAG, "Carla")]: { schichten: { "b0:t0:p2": { st: "abgelehnt", ts: TS, grund: "kann nicht" } } },
    };
    const statusMap = statusMapAlle(data, {}, conf2);
    const res = berechneLohnMonat({ einsaetze, sd: SD, konfig: {}, ist: {}, monat: "2026-08", statusMap });
    expect((res.rows || []).map((r) => r.name), "un refus est un refus").not.toContain("Carla");
  });

  it("sans carte de statuts, la porte se FERME — jamais l'inverse", () => {
    // Le défaut d'origine : `statusMap` null faisait tomber toute la
    // condition, et TOUT était payé. Un verrou sur de l'argent doit échouer
    // fermé — mieux vaut un instant à zéro qu'un euro versé sans preuve.
    const data = { weeks: [woche()], stammdaten: SD };
    const statusMap = statusMapAlle(data, {}, {});   // carte VIDE, pas absente
    const res = berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, ist: {}, monat: "2026-08", statusMap });
    expect(res.summe.brutto).toBe(0);
  });
});
