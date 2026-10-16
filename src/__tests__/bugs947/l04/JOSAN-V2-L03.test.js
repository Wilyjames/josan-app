// ============================================================
//  BUGS-947 · L04 · JOSAN-V2-L03 (C-SUR, P1) — L'HEURE D'HIVER RENDAIT
//  LE MALADE PRESENT.
//
//  `buildAbsences` (src/lib/woche.js) lisait ses deux bornes avec
//  `new Date(a.von)`. Pour « 2026-10-27 » cela rend minuit UTC, soit 01:00 ou
//  02:00 heure de Berlin ; la boucle avance ensuite en heure LOCALE en gardant
//  cette heure-la. Au passage a l'heure d'hiver (nuit du 25.10.2026) l'horloge
//  recule d'une heure : la borne `bis`, figee a un instant UTC, recule avec
//  elle, mais le curseur local ne la rattrape plus. Le DERNIER JOUR de
//  l'absence tombait hors du `d <= e`.
//
//  CE QUE CA COUTE : la personne declaree malade jusqu'au 27.10 n'avait AUCUNE
//  absence le 27.10. `isAbsent` rendait `undefined`, donc le plan la comptait
//  presente, l'assistant la proposait, et le Sakra malade gardait son poste
//  (meme famille que le n°341).
//
//  Ce banc se joue en heure de Berlin — le defaut n'existe pas en UTC, qui n'a
//  pas d'heure d'ete ; la maison, elle, est a Berlin.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";

const TZ_VORHER = globalThis.process.env.TZ;
globalThis.process.env.TZ = "Europe/Berlin";

const { buildAbsences, isAbsent } = await import("../../../lib/woche.js");
const { isoDay } = await import("../../../lib/dates.js");

afterAll(() => {
  if (TZ_VORHER == null) delete globalThis.process.env.TZ; else globalThis.process.env.TZ = TZ_VORHER;
});

const krank = (von, bis) => [{ typ: "krank", status: "genehmigt", name: "Anna Weber", von, bis }];
const jour = (j) => new Date(2026, 9, j);   // octobre 2026, heure locale

describe("JOSAN-V2-L03 · une absence garde son dernier jour au changement d'heure", () => {
  it("① le banc tourne bien en heure de Berlin", () => {
    expect(new Date(2026, 9, 20).getTimezoneOffset()).toBe(-120);   // CEST
    expect(new Date(2026, 9, 27).getTimezoneOffset()).toBe(-60);    // CET
  });

  it("② malade du 24.10 au 27.10 : les QUATRE jours sont des absences", () => {
    const abs = buildAbsences(krank("2026-10-24", "2026-10-27"));
    expect([...abs.keys()].length).toBe(4);
    for (const j of [24, 25, 26, 27]) {
      expect(isAbsent(abs, "Anna Weber", jour(j))).toBe("Krank");
    }
  });

  it("③ et le 27.10 en particulier — le jour que le fuseau mangeait", () => {
    const abs = buildAbsences(krank("2026-10-24", "2026-10-27"));
    expect(isAbsent(abs, "Anna Weber", jour(27))).toBe("Krank");
    expect(abs.get(`Anna Weber|${isoDay(jour(27))}`)).toBe("Krank");
  });

  it("④ la borne reste une borne : le 28.10 n'est pas une absence", () => {
    const abs = buildAbsences(krank("2026-10-24", "2026-10-27"));
    expect(isAbsent(abs, "Anna Weber", jour(28))).toBeUndefined();
    expect(isAbsent(abs, "Anna Weber", jour(23))).toBeUndefined();
  });

  it("⑤ CE QUI NE CHANGE PAS : un seul jour, l'art de l'Urlaub, le statut", () => {
    const un = buildAbsences([{ typ: "krank", status: "genehmigt", name: "B", von: "2026-10-27" }]);
    expect([...un.keys()]).toEqual(["B|2026-10-27"]);
    const urlaub = buildAbsences([{ typ: "urlaub", status: "genehmigt", name: "C",
      von: "2026-10-26", bis: "2026-10-27", art: "Urlaub" }]);
    expect(isAbsent(urlaub, "C", jour(27))).toBe("Urlaub");
    // Non approuve, ou d'un autre type : aucune absence.
    expect(buildAbsences([{ typ: "krank", status: "offen", name: "D", von: "2026-10-27" }]).size).toBe(0);
    expect(buildAbsences([{ typ: "frei", status: "genehmigt", name: "E", von: "2026-10-27" }]).size).toBe(0);
    // Une demande sans `von` ne produit rien et ne jette pas.
    expect(buildAbsences([{ typ: "krank", status: "genehmigt", name: "F" }]).size).toBe(0);
    expect(buildAbsences([{ typ: "krank", status: "genehmigt", name: "G", von: "n'importe quoi" }]).size).toBe(0);
  });

  it("⑥ le passage a l'heure d'ETE ne fabrique pas de jour en trop", () => {
    // Nuit du 28 au 29.03.2027 : l'horloge avance. L'absence du 27 au 30 mars
    // fait quatre jours, pas cinq.
    const abs = buildAbsences([{ typ: "krank", status: "genehmigt", name: "H",
      von: "2027-03-27", bis: "2027-03-30" }]);
    expect([...abs.keys()].sort()).toEqual([
      "H|2027-03-27", "H|2027-03-28", "H|2027-03-29", "H|2027-03-30",
    ]);
  });
});
