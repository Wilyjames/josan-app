// BUGS-947 / L03 — S068-1, S068-2 et S068-3 (konsequenzen.js)
//
// S068-1 et S068-3 : `verlaufSuchen` comparait les bornes d une periode avec
//   `String(e.ts).slice(0, 10)`, donc la date UTC. Une entree de 01:30 a
//   Berlin le 05.10 s ecrit « 2026-10-04T23:30… » : une recherche « du 05 au
//   05 » ne la trouvait pas, et une recherche qui ne trouve pas fait conclure
//   que le fait n existe pas.
// S068-2 : la garde du point « h im Lohn » testait la valeur EXACTE, le texte
//   l arrondissait a deux decimales. 0,004 h passait la garde et s imprimait
//   « 0 h im Lohn » — un point de consequence qui annonce qu il n y en a pas.
//
// Horodatages ecrits en UTC explicite : le resultat est le meme sous tout
// fuseau de machine.
import { describe, it, expect } from "vitest";
import { verlaufSuchen, konsequenzen } from "../../../lib/konsequenzen.js";

const eintrag = (ts) => ({ aktion: "test", akteur: "P-Dispo", ts, ref: "r-1" });

describe("S068-1 / S068-3 — la periode d une recherche se compte en jours de Berlin", () => {
  it("01:30 a Berlin le 05.10 se trouve en cherchant le 05.10", () => {
    const e = eintrag("2026-10-04T23:30:00.000Z");   // 05.10 01:30 a Berlin
    expect(verlaufSuchen([e], { von: "2026-10-05", bis: "2026-10-05" })).toHaveLength(1);
  });

  it("et elle ne se trouve PLUS en cherchant le 04.10", () => {
    const e = eintrag("2026-10-04T23:30:00.000Z");
    expect(verlaufSuchen([e], { von: "2026-10-04", bis: "2026-10-04" })).toEqual([]);
  });

  it("en heure d hiver la bascule tombe une heure plus tard", () => {
    // 04.01 22:30 UTC = 23:30 a Berlin, donc encore le 04.
    expect(verlaufSuchen([eintrag("2026-01-04T22:30:00.000Z")], { von: "2026-01-04", bis: "2026-01-04" }))
      .toHaveLength(1);
    // 04.01 23:30 UTC = 00:30 le 05 a Berlin.
    expect(verlaufSuchen([eintrag("2026-01-04T23:30:00.000Z")], { von: "2026-01-05", bis: "2026-01-05" }))
      .toHaveLength(1);
  });

  it("une entree en plein jour se trouve comme avant", () => {
    const e = eintrag("2026-10-05T09:00:00.000Z");
    expect(verlaufSuchen([e], { von: "2026-10-05", bis: "2026-10-05" })).toHaveLength(1);
    expect(verlaufSuchen([e], { von: "2026-10-06", bis: "2026-10-06" })).toEqual([]);
  });

  it("une borne ecrite en clair reste lue en clair", () => {
    const e = eintrag("2026-10-05T09:00:00.000Z");
    expect(verlaufSuchen([e], { von: "2026-10-01" })).toHaveLength(1);
    expect(verlaufSuchen([e], { bis: "2026-10-01" })).toEqual([]);
  });

  it("les autres criteres ne bougent pas", () => {
    const e = { ...eintrag("2026-10-05T09:00:00.000Z"), akteur: "P-Anna Muster", bereich: "lohn" };
    expect(verlaufSuchen([e], { akteur: "anna" })).toHaveLength(1);
    expect(verlaufSuchen([e], { bereich: "lohn" })).toHaveLength(1);
    expect(verlaufSuchen([e], { bereich: "material" })).toEqual([]);
  });
});

describe("S068-2 — un point de consequence qui dit zero n est pas un point", () => {
  it("0,004 h ne fabrique plus « 0 h im Lohn »", () => {
    const k = konsequenzen({ lohnStunden: 0.004 });
    expect(k.punkte.some((p) => p.bereich === "lohn")).toBe(false);
    expect(k.text).toBe("keine weiteren Auswirkungen");
  });

  it("0,005 h arrondit a 0,01 h et se dit", () => {
    const k = konsequenzen({ lohnStunden: 0.005 });
    expect(k.punkte.find((p) => p.bereich === "lohn").text).toBe("+0,01 h im Lohn");   // audit 11.11 (mod-lib K3) : virgule allemande, même nombre
  });

  it("un vrai nombre d heures se dit comme avant", () => {
    expect(konsequenzen({ lohnStunden: 3.5 }).punkte.find((p) => p.bereich === "lohn").text)
      .toBe("+3,5 h im Lohn");   // audit 11.11 (mod-lib K3) : virgule allemande, même nombre
    expect(konsequenzen({ lohnStunden: -2 }).punkte.find((p) => p.bereich === "lohn").text)
      .toBe("-2 h im Lohn");
  });
});
