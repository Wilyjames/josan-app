//  S082-2 (MEDIUM) — deux lectures du meme instant, et les bords de la periode
//  tombaient a cote.
//
//  `montagVon` et `wocheVon` prenaient le jour avec les accesseurs LOCAUX de
//  l'appareil ; `bilanzZeitraeume` le prenait en tranchant la chaine ISO, donc
//  en UTC. Les deux ne nomment pas le meme jour entre minuit et deux heures du
//  matin a Berlin : la photo etait rangee sous une semaine et la periode
//  affichee commencait la veille — une semaine plus tot la nuit du dimanche au
//  lundi. Et sur un poste hors d'Allemagne, l'ecart devenait permanent.
import { describe, it, expect, afterEach } from "vitest";
import process from "node:process";
import { montagVon, wocheVon, bilanzZeitraeume } from "../../../lib/smart/bilanzWoche.js";

//  22:30 UTC le 18.10.2026 (un dimanche) == 00:30 a Berlin le LUNDI 19.10.
const SONNTAG_NACHT = "2026-10-18T22:30:00.000Z";

const altesTZ = process.env.TZ;
afterEach(() => { process.env.TZ = altesTZ; });

describe("S082-2 — la semaine et ses bords se lisent du meme cote : a Berlin", () => {
  it("00:30 a Berlin le lundi : le lundi est CE jour, pas celui d'avant", () => {
    expect(montagVon(SONNTAG_NACHT)).toBe("2026-10-19");
    expect(wocheVon(SONNTAG_NACHT).woche).toBe("2026-W43");
    expect(wocheVon(SONNTAG_NACHT).montag).toBe("2026-10-19");
  });

  it("…et la periode affichee le dit pareil (c'etait la moitie qui divergeait)", () => {
    const z = bilanzZeitraeume([
      { woche: "2026-W42", montag: "2026-10-12", kw: 42, zeit: SONNTAG_NACHT, file: [] },
    ], { jetzt: SONNTAG_NACHT });
    expect(z).toHaveLength(1);
    expect(z[0].von, "le debut de la periode est le jour de Berlin de la photo").toBe("2026-10-19");
    expect(z[0].bis, "et « aujourd'hui » aussi").toBe("2026-10-19");
  });

  it("un poste a Sydney range la semaine comme un poste a Berlin", () => {
    process.env.TZ = "Australia/Sydney";
    expect(montagVon(SONNTAG_NACHT)).toBe("2026-10-19");
    expect(wocheVon(SONNTAG_NACHT).woche).toBe("2026-W43");
    expect(bilanzZeitraeume([{ woche: "2026-W43", montag: "2026-10-19", kw: 43, zeit: SONNTAG_NACHT, file: [] }],
      { jetzt: SONNTAG_NACHT })[0].von).toBe("2026-10-19");
  });

  it("un poste a New York aussi", () => {
    process.env.TZ = "America/New_York";
    expect(montagVon(SONNTAG_NACHT)).toBe("2026-10-19");
    expect(wocheVon(SONNTAG_NACHT).woche).toBe("2026-W43");
  });

  it("l'annee de la semaine reste celle de son jeudi (regle ISO)", () => {
    //  Le 31.12.2026 est un jeudi : sa semaine est la KW 53 DE 2026.
    expect(wocheVon("2026-12-31T12:00:00.000Z").woche).toBe("2026-W53");
    //  Le 01.01.2027 est un vendredi, meme semaine.
    expect(wocheVon("2027-01-01T12:00:00.000Z").woche).toBe("2026-W53");
    //  Et le 04.01.2027, un lundi : la KW 1 de 2027.
    expect(wocheVon("2027-01-04T12:00:00.000Z").woche).toBe("2027-W01");
  });

  it("un instant illisible ne fait pas une semaine", () => {
    expect(montagVon("kein datum")).toBe(null);
    expect(wocheVon("kein datum")).toBe(null);
  });
});
