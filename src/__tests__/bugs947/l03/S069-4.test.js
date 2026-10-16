// BUGS-947 / L03 — S069-4 : « JAMAIS UN DEFAUT » SUR LA PROPRIETE DE LA MESURE.
//
// `eindeutig` jette les valeurs VIDES, donc les jours sans Zusatz. Un seul
// jour marque « josan » parmi des jours muets laissait `eigentuemer` a
// `["josan"]`, et toute la visite passait JOSAN : la firme executante et la
// propriete de la mesure etaient AFFIRMEES sur des jours dont personne n a
// rien dit. La ligne juste au-dessus promet le contraire.
import { describe, it, expect } from "vitest";
import { kontrolleVorbereiten, UMFANG_BESUCH, UMFANG_SCHICHT } from "../../../lib/kontrolle.js";

const MONTAG = new Date(2026, 8, 28).toISOString();
const tag = (extra) => ({
  uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "",
  kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "", ...extra,
});
const leerePerson = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Lundi porte « josan » ; mardi a sa Schicht mais AUCUN Zusatz. */
function welt({ dienstagEigentum = null } = {}) {
  return {
    tag: "P-KW40", monday: MONTAG,
    blocks: [{
      addr: "", rechnr: "",
      titles: ["P-Baustelle Nordfeld", "P-Baustelle Nordfeld", "", "", "", "", ""],
      days: [
        tag({ uhrzeit: "07:00-15:30", kunde: "K", anr: "A-9001", sid: "s1-s0694-mo",
          z: { eigentum: { massnahme: "josan" } } }),
        tag({ uhrzeit: "07:00-15:30", kunde: "K", anr: "A-9001", sid: "s1-s0694-di",
          ...(dienstagEigentum ? { z: { eigentum: dienstagEigentum } } : {}) }),
        tag({}), tag({}), tag({}), tag({}), tag({}),
      ],
      pers: [leerePerson()],
      mat: [],
    }],
  };
}

const bereite = (welt0, tage, umfang) => kontrolleVorbereiten({
  week: welt0, bi: 0, tage, umfang, sd: { mitarbeiter: [] },
  akte: "AKTE-S069-4", vorbereitetVon: "P-Dispo Muster",
}).entwurf;

describe("S069-4 — un jour muet n est pas un jour josan", () => {
  it("un seul jour marque josan ne met plus toute la visite en JOSAN", () => {
    const e = bereite(welt(), [0, 1], UMFANG_BESUCH);
    expect(e.felder.massnahme_eigentum).toBeUndefined();
    expect(e.felder.ausfuehrende_firma).toBeUndefined();
    // Et le manque est NOMME, comme la maison le promet.
    expect(e.zuErgaenzen.some((m) => m.feld === "ausfuehrende_firma")).toBe(true);
  });

  it("quand TOUS les jours retenus portent josan, la marque tient", () => {
    const e = bereite(welt({ dienstagEigentum: { massnahme: "josan" } }), [0, 1], UMFANG_BESUCH);
    expect(e.felder.massnahme_eigentum.wert).toBe("JOSAN");
    expect(e.felder.ausfuehrende_firma.wert).toBe("Josan GmbH");
  });

  it("un seul jour, celui qui porte josan, reste JOSAN", () => {
    const e = bereite(welt(), [0], UMFANG_SCHICHT);
    expect(e.felder.massnahme_eigentum.wert).toBe("JOSAN");
  });

  it("un jour fremd parmi des jours josan reste Fremdfirma", () => {
    const e = bereite(welt({ dienstagEigentum: { massnahme: "fremd", firma: "P-Fremdbau Muster GmbH" } }),
      [0, 1], UMFANG_BESUCH);
    expect(e.felder.massnahme_eigentum.wert).toBe("Fremdfirma");
  });
});
