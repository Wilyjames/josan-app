//  S187-7 (MEDIUM) — « demain » se demandait a l'horloge du telephone.
//
//  L'ecran du dossier fabriquait la date proposee pour un report avec
//  `new Date().getDate() + 1` : le jour LOCAL de l'appareil. Sur un poste hors
//  d'Allemagne, « demain » n'etait pas le lendemain de Berlin, et le dossier
//  revenait un jour trop tot ou trop tard. Etalon n°252 : la maison decide en
//  Europe/Berlin, et le code le NOMME.
import { describe, it, expect, afterEach } from "vitest";
import process from "node:process";
import { dossierMorgen } from "../../../lib/smart/dossierBestand.js";

const altesTZ = process.env.TZ;
afterEach(() => { process.env.TZ = altesTZ; });

//  22:30 UTC le 16.10 == 00:30 a Berlin le 17.10 : demain est le 18.
const NACHTS = "2026-10-16T22:30:00.000Z";
//  09:00 UTC le 16.10 == 11:00 a Berlin : demain est le 17.
const TAGS = "2026-10-16T09:00:00.000Z";

describe("S187-7 — demain est le lendemain du jour de BERLIN", () => {
  it("00:30 a Berlin : demain est le surlendemain du jour UTC", () => {
    expect(dossierMorgen(NACHTS)).toBe("2026-10-18");
  });

  it("en pleine journee, demain est demain", () => {
    expect(dossierMorgen(TAGS)).toBe("2026-10-17");
  });

  it("…et le fuseau du poste n'y change rien", () => {
    for (const tz of ["Australia/Sydney", "America/New_York", "Pacific/Kiritimati", "Etc/GMT+12"]) {
      process.env.TZ = tz;
      expect(dossierMorgen(NACHTS), `demain a ${tz}`).toBe("2026-10-18");
      expect(dossierMorgen(TAGS), `demain a ${tz}`).toBe("2026-10-17");
    }
  });

  it("un instant illisible ne fait pas un jour", () => {
    expect(dossierMorgen("kein datum")).toBe("");
  });
});
