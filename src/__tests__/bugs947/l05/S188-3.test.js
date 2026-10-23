//  S188-3 (MEDIUM) — « six heures du matin » se fabriquait avec l'horloge du
//  telephone.
//
//  `tagAlsIso("2026-10-10")` faisait `new Date(2026, 9, 10, 6).toISOString()` :
//  six heures du matin LA OU EST LE POSTE. Mesure a l'audit : 10:00Z avec
//  TZ=New_York, et 2026-10-09T19:00Z avec TZ=Sydney — LA VEILLE. Le Kompass
//  compare cette borne a l'instant present (`letzte.bis <= now`,
//  lib/kompass.js l.306) : le dossier revenait donc le mauvais jour.
//
//  Six heures du matin a Berlin vaut 04:00Z l'ete (CEST) et 05:00Z l'hiver
//  (CET) ; le code ne l'ecrit pas en dur, il le demande a Intl.
import { describe, it, expect, afterEach } from "vitest";
import process from "node:process";
import { dossierAufschubBis } from "../../../lib/smart/dossierBestand.js";

const altesTZ = process.env.TZ;
afterEach(() => { process.env.TZ = altesTZ; });

const BERLIN = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hour12: false,
});

describe("S188-3 — la borne du report est six heures a Berlin", () => {
  it("l'ete (CEST) : 04:00 UTC", () => {
    expect(dossierAufschubBis("2026-10-10")).toBe("2026-10-10T04:00:00.000Z");
  });

  it("l'hiver (CET) : 05:00 UTC", () => {
    expect(dossierAufschubBis("2026-01-17")).toBe("2026-01-17T05:00:00.000Z");
  });

  it("et de part et d'autre de la bascule d'heure d'ete", () => {
    //  2026 : heure d'ete du 29.03 au 25.10.
    expect(dossierAufschubBis("2026-03-28")).toBe("2026-03-28T05:00:00.000Z");
    expect(dossierAufschubBis("2026-03-30")).toBe("2026-03-30T04:00:00.000Z");
    expect(dossierAufschubBis("2026-10-24")).toBe("2026-10-24T04:00:00.000Z");
    expect(dossierAufschubBis("2026-10-26")).toBe("2026-10-26T05:00:00.000Z");
  });

  it("l'horloge MURALE de Berlin lit bien six heures, quel que soit le poste", () => {
    for (const tz of ["Australia/Sydney", "America/New_York", "Pacific/Kiritimati", "Etc/GMT+12", "UTC"]) {
      process.env.TZ = tz;
      for (const tag of ["2026-10-10", "2026-01-17", "2026-03-30"]) {
        const iso = dossierAufschubBis(tag);
        const teile = {};
        for (const t of BERLIN.formatToParts(new Date(iso))) if (t.type !== "literal") teile[t.type] = t.value;
        expect(`${teile.year}-${teile.month}-${teile.day}`, `${tag} a ${tz}`).toBe(tag);
        expect(`${teile.hour}:${teile.minute}`, `${tag} a ${tz}`).toBe("06:00");
      }
    }
  });

  it("un jour illisible ne fait pas une borne", () => {
    expect(dossierAufschubBis("")).toBe("");
    expect(dossierAufschubBis("10.10.2026")).toBe("");
    expect(dossierAufschubBis(null)).toBe("");
  });
});
