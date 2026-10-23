//  JOSAN-V2-F06 — « la derniere des deux decisions decide » n'etait pas tenu.
//
//  Le commentaire de `dokumentDimensionen` le dit : une acceptation suivie
//  d'une demande de correction rouvre le controle, et L'INVERSE LE REFERME. Le
//  code testait pourtant les demandes ouvertes AVANT l'acceptation, donc une
//  demande de correction du matin bloquait pour toujours l'acceptation du soir :
//  le document restait « Korrektur angefordert » alors que le manager avait
//  tranche apres.
import { describe, it, expect } from "vitest";
import { dokumentDimensionen, KORREKTUR_ANFRAGE_ART } from "../../../lib/dokument/vertrauen.js";
import { D_ANGENOMMEN, D_KORREKTUR } from "../../../lib/dokument/objekt.js";

const GABARIT = { id: "g1", version: 1, zonen: [], seiten: 1 };

const dok = (entscheidungen) => ({
  id: "dok-1", wurzel: "dok-1", version: 1, vorlage: "ln", vorlageVersion: "1",
  zustand: "zurueck", entscheidungen,
});

const anfrage = (am) => ({
  art: D_KORREKTUR, am, von: "m-chef", version: 1,
  anfrageArt: KORREKTUR_ANFRAGE_ART.MANAGER, grund: "Stunden falsch",
});
const annahme = (am) => ({ art: D_ANGENOMMEN, am, von: "m-chef", version: 1 });

describe("JOSAN-V2-F06 — la derniere decision decide vraiment", () => {
  it("une acceptation APRES la demande referme le controle", () => {
    const d = dokumentDimensionen(dok([anfrage("2026-10-07T08:00:00Z"), annahme("2026-10-07T17:00:00Z")]), GABARIT);
    expect(d.kontrolle.lage).toBe("angenommen");
    expect(d.kontrolle.nachweis.von).toBe("m-chef");
  });

  it("une demande APRES l'acceptation rouvre le controle", () => {
    const d = dokumentDimensionen(dok([annahme("2026-10-07T08:00:00Z"), anfrage("2026-10-07T17:00:00Z")]), GABARIT);
    expect(d.kontrolle.lage).toBe("korrektur_angefordert");
    expect(d.kontrolle.nachweis.anfragen.length).toBe(1);
  });

  it("une demande seule ouvre le controle, et elle est nommee", () => {
    const d = dokumentDimensionen(dok([anfrage("2026-10-07T08:00:00Z")]), GABARIT);
    expect(d.kontrolle.lage).toBe("korrektur_angefordert");
    expect(d.kontrolle.nachweis.anfragen.map((a) => a.grund)).toEqual(["Stunden falsch"]);
  });

  it("seules les demandes POSTERIEURES a l'acceptation sont nommees", () => {
    const d = dokumentDimensionen(dok([
      anfrage("2026-10-05T08:00:00Z"),
      annahme("2026-10-06T08:00:00Z"),
      anfrage("2026-10-07T08:00:00Z"),
    ]), GABARIT);
    expect(d.kontrolle.lage).toBe("korrektur_angefordert");
    expect(d.kontrolle.nachweis.anfragen.map((a) => a.am)).toEqual(["2026-10-07T08:00:00Z"]);
  });
});
