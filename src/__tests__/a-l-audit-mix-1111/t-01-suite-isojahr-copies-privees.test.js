// T-01 (suite) — LES DEUX AUTRES COPIES PRIVÉES D'isoJahr.
//
// BUGS-947 (16.10.2026) avait nommé six écritures de la même règle, toutes sur
// les champs LOCAUX, alors qu'`isoWeek` lit le calendrier de Berlin. T-01 a
// retiré celle de `navigation/adresse.js` ; ce banc couvre les deux que
// A.chef-lib m'a ajoutées : `lib/lnw.js` et `lib/bedarfsprognose.js`.
//
// Bâti sur le modèle du banc T-01 : le fuseau de l'essai est à l'ouest de UTC,
// là où un jour nu et son calendrier de Berlin ne tombent pas le même jour.
// Cas inventés.
import { describe, it, expect, beforeAll, afterAll } from "vitest";

const avant = process.env.TZ;
let lnwPerioden, bedarfsprognose, emptyBlock;
beforeAll(async () => {
  process.env.TZ = "America/Los_Angeles";
  ({ lnwPerioden } = await import("../../lib/lnw.js"));
  ({ bedarfsprognose } = await import("../../lib/bedarfsprognose.js"));
  ({ emptyBlock } = await import("../../lib/woche.js"));
});
afterAll(() => { process.env.TZ = avant; });

const prognose = () => {
  const b = emptyBlock();
  b.titles[0] = "BAU"; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00" };
  b.pers = [{ perDay: Array(7).fill(0).map((_, i) => (i === 0 ? { funktion: "150 SA", gemeldet: "X", maId: "m1" } : {})) }];
  return bedarfsprognose({
    weeks: [{ tag: "KW1", monday: "2025-12-29T00:00:00.000Z", blocks: [b] }],
    sd: { mitarbeiter: [{ name: "X", id: "m1" }] }, verf: {}, antraege: [], schulungen: [],
    maDokumente: [], dokumentTypen: [], qualis: [], dokumente: [], jetzt: "2025-12-29",
  });
};

describe("T-01 (suite) · bedarfsprognose : l'année ISO ne contredit plus son propre numéro", () => {
  it("le fuseau de l'essai est bien à l'ouest de UTC", () => {
    expect(new Date("2025-12-29T00:00:00Z").getTimezoneOffset()).toBeGreaterThan(0);
  });

  it("la semaine du 29.12.2025 est la KW 1 de 2026, pas de 2025", () => {
    const z = prognose().zeilen[0];
    expect({ kw: z.kw, isoJahr: z.isoJahr }).toEqual({ kw: 1, isoJahr: 2026 });   // prod : kw 1, isoJahr 2025
  });

  it("… et la clé de rangement suit la même année que le numéro", () => {
    const z = prognose().zeilen[0];
    // Deux semaines distinctes ne doivent pas se ranger sous la même clé :
    // le numéro et l'année viennent maintenant de la même autorité.
    expect(`${z.isoJahr}-${String(z.kw).padStart(2, "0")}`).toBe("2026-01");
  });
});

describe("T-01 (suite) · lnw : la copie privée part sans rien changer", () => {
  // Ici `lnwPerioden` normalise sa date avant de la lire (tagePlus), si bien
  // que les deux écritures de la règle ne se contredisaient pas à travers
  // cette porte. La copie part quand même — une règle, un fabricant — et ce
  // banc fixe le comportement pour que le retrait ne le déplace pas.
  const attendu = [
    ["2025-12-29", 52, 2025],
    ["2025-12-29T23:30:00.000Z", 1, 2026],
    ["2025-12-28T23:00:00.000Z", 52, 2025],
  ];
  for (const [von, kw, jahr] of attendu) {
    it(`${von} → KW ${kw} / ${jahr}`, () => {
      const p = lnwPerioden({ von, bis: von })[0];
      expect({ kw: p.kw, isoJahr: p.isoJahr }).toEqual({ kw, isoJahr: jahr });
    });
  }
});
