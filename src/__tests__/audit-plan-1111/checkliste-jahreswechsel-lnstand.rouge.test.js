// AUDIT PLAN 11.11 — F-PLAN-04 et F-PLAN-05 (rouges sur la prod 32i @c15b37dde7).
// F-PLAN-04 · checkliste.js:1267 — l'année de l'annexe Personal ne lit que
//   `von` : une semaine 28.12.2026 travaillée mer → sam (30.12 → 02.01) sort
//   « jahr 2026 » et l'en-tête « Einsatzdatum 2026 » pour le 02.01.2027.
// F-PLAN-05 · checkliste.js:1048 — `lnStand` dit « vollständig » quand tous
//   les jours sont storniert (0 jour travaillé, ln.komplett === false).
import { describe, it, expect } from "vitest";
import * as L from "../../lib/checkliste.js";
import { emptyBlock } from "../../lib/woche.js";

function woche(tag, monday, tage) {
  const b = emptyBlock();
  const pers = [{ perDay: Array(7).fill(null).map(() => ({})) }];
  for (const d of tage) {
    b.titles[d] = "Strecke Fiktiv";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "K", anr: "A1", z: { eigentum: { massnahme: "josan" } } };
    pers[0].perDay[d] = { gemeldet: "Anna Muster", funktion: "150 SA" };
  }
  b.pers = pers;
  return { tag, monday, blocks: [b] };
}

describe("F-PLAN-04 Checkliste : année de l'annexe Personal au passage d'année", () => {
  it("30.12.2026 → 02.01.2027 : l'année n'est pas une seule (jahr null)", () => {
    const weeks = [woche("28.12-03.01.27", new Date(2026, 11, 28).toISOString(), [2, 3, 4, 5])];
    const g = L.checklisteGrappen({ weeks })[0];
    const e = L.checklisteEntwurf(L.postfachDerGruppe(weeks, g));
    expect(e.jahr).not.toBe(2026);   // prod : 2026 — le 02.01. se lit 02.01.2026
  });
});

describe("F-PLAN-05 Checkliste : LN « vollständig » sans aucun jour travaillé", () => {
  it("tous les jours storniert → A.3.3 n'est pas « vollständig »", () => {
    const bund = { namen: ["X"], anrs: ["A1"], kunde: "K", eigentum: { massnahme: "josan", firmen: [] }, einsaetze: [], material: [],
      ln: { tage: [{ d: 0, storniert: true }, { d: 1, storniert: true }], ohneLn: 0, ohneRe: 0, komplett: false }, kaesten: [], wochen: [] };
    const e = L.checklisteEntwurf(bund);
    expect(e.tabellen.a3[2].angabe).not.toBe("vollständig");
  });
});
