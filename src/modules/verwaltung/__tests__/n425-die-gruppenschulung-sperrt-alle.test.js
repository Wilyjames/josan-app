// ------------------------------------------------------------
//  DÉFAUT n°425 (K-0263/K-0265, 29.08) — UNE GRUPPENSCHULUNG « ALLE » NE
//  VERROUILLAIT PERSONNE À LA PLANIFICATION.
//
//  MESURÉ EN PRODUCTION (r07-a5-schulung-bords-probe.mjs) : le formulaire
//  offre « Mitarbeiter (leer = alle) / — alle / Gruppenschulung — » et dit
//  « während der Schulung (von–bis) ist der Mitarbeiter NICHT planbar » ;
//  une Gruppenschulung créée sans Mitarbeiter, le jour réel d'un Kasten,
//  puis la Zuweisung d'un Mitarbeiter sur ce Kasten ce jour-là : ACCEPTÉE
//  sans un mot. schulungsSperren sautait toute Schulung sans mitarbeiterId.
//
//  DÉCISION DE LE PROPRIÉTAIRE (02.09) : « alle » veut dire tout le monde.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { schulungsSperren, inSchulung, ALLE } from "../logic.js";

describe("n°425 — la Gruppenschulung vaut pour chacun", () => {
  const gruppe = { id: "s-g", thema: "Erste Hilfe", mitarbeiterId: null, datum: "2026-08-29", bisDatum: "2026-08-30" };
  const einzel = { id: "s-e", thema: "Kranschein", mitarbeiterId: "ma-1", datum: "2026-09-03" };

  it("① sans Mitarbeiter nommé, la période verrouille TOUS les Mitarbeiter, avec le thème", () => {
    const sp = schulungsSperren([gruppe]);
    expect(inSchulung(sp, "ma-1", "2026-08-29"), "K-0263 : P-R01-GERING36 a été accepté ce jour-là").toBe("Erste Hilfe");
    expect(inSchulung(sp, "ma-99", "2026-08-30")).toBe("Erste Hilfe");
    expect(inSchulung(sp, "ma-1", "2026-08-31"), "hors période : libre").toBeNull();
    expect(sp.get(`${ALLE}|2026-08-29`)).toBe("Erste Hilfe");
  });

  it("② une Schulung nominative ne verrouille que son Mitarbeiter, comme avant", () => {
    const sp = schulungsSperren([einzel]);
    expect(inSchulung(sp, "ma-1", "2026-09-03")).toBe("Kranschein");
    expect(inSchulung(sp, "ma-2", "2026-09-03")).toBeNull();
  });

  it("③ la sienne passe avant la Gruppenschulung, et sans thème le motif se nomme quand même", () => {
    const sp = schulungsSperren([{ ...gruppe, thema: "" }, { ...einzel, datum: "2026-08-29" }]);
    expect(inSchulung(sp, "ma-1", "2026-08-29")).toBe("Kranschein");
    expect(inSchulung(sp, "ma-2", "2026-08-29")).toBe("Gruppenschulung");
  });

  it("④ une Schulung sans date reste ignorée, une période inversée aussi", () => {
    const sp = schulungsSperren([{ id: "x", thema: "?", mitarbeiterId: null, datum: null }, { ...gruppe, bisDatum: "2026-08-20" }]);
    expect(sp.size).toBe(0);
  });
});
