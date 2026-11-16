// rev-dokumentation 2 (11.11.2026) — « 2027-W53 » : 2027 n'a que 52 semaines ISO.
// La clé passait la garde 1..53 de mod-dokumentation 12 et rendait la KW 1/2028
// (03.01–09.01.2028) sous le nom d'une demande de 2027. Elle retombe sur la
// semaine d'aujourd'hui, comme toute clé de semaine fausse.
import { describe, it, expect } from "vitest";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";

const JETZT = new Date(2026, 10, 11, 12);   // KW 46/2026

describe("periodeSpanne — la semaine 53 n'existe que dans les années qui l'ont", () => {
  it("2026-W53 et 2020-W53 existent", () => {
    expect(periodeSpanne({ art: "woche", datum: "2026-W53" }, JETZT)).toMatchObject({ von: "2026-12-28", schluessel: "2026-W53" });
    expect(periodeSpanne({ art: "woche", datum: "2020-W53" }, JETZT)).toMatchObject({ von: "2020-12-28", schluessel: "2020-W53" });
  });
  it("2027-W53 et 2025-W53 : la semaine d'aujourd'hui, jamais une autre année", () => {
    for (const k of ["2027-W53", "2025-W53"])
      expect(periodeSpanne({ art: "woche", datum: k }, JETZT), k).toMatchObject({ von: "2026-11-09", bis: "2026-11-15", schluessel: "2026-W46" });
  });
});
